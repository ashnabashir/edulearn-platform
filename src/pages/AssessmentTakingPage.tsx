import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft, 
  ArrowRight,
  Save,
  Send,
  FileText,
  Code,
  List,
  MessageSquare,
  Flag,
  Eye,
  EyeOff,
  Timer,
  Info,
  Upload,
  Download,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Assessment, Question, Answer, Submission } from '../types';
import { assessmentService } from '../services/assessment.service';
import { Button, Card, CardHeader, CardBody, Badge, Alert, Progress, Modal, Spinner } from '../components/ui';
import { useAuth } from '../hooks';
import { formatDuration, formatDate } from '../utils/format';
import { cn } from '../utils/helpers';

interface QuestionState {
  questionId: string;
  answer: Answer | null;
  flagged: boolean;
  visited: boolean;
  timeSpent: number;
}

interface AssessmentState {
  assessment: Assessment | null;
  submission: Submission | null;
  questions: Question[];
  currentQuestionIndex: number;
  questionStates: Map<string, QuestionState>;
  timeRemaining: number;
  isSubmitted: boolean;
  showResults: boolean;
  autoSaveEnabled: boolean;
  lastAutoSave: Date | null;
}

export const AssessmentTakingPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();
  const questionTimerRef = useRef<NodeJS.Timeout>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Assessment state
  const [state, setState] = useState<AssessmentState>({
    assessment: null,
    submission: null,
    questions: [],
    currentQuestionIndex: 0,
    questionStates: new Map(),
    timeRemaining: 0,
    isSubmitted: false,
    showResults: false,
    autoSaveEnabled: true,
    lastAutoSave: null,
  });

  // UI state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [codeEditorTheme, setCodeEditorTheme] = useState<'light' | 'dark'>('light');
  const [fontSize, setFontSize] = useState(14);
  const [showNavigationPanel, setShowNavigationPanel] = useState(true);

  // Load assessment and start
  useEffect(() => {
    if (!assessmentId) {
      navigate('/assessments');
      return;
    }

    loadAssessment();
  }, [assessmentId]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const assessment = await assessmentService.getAssessmentById(assessmentId!);
      const questions = await assessmentService.getAssessmentQuestions(assessmentId!);

      // Check for existing submission
      let submission: Submission | null = null;
      try {
        submission = await assessmentService.getStudentSubmission(assessmentId!, user!.id);
      } catch (error) {
        // No existing submission, create new one
        submission = await assessmentService.startAssessment(assessmentId!);
      }

      // Initialize question states
      const questionStates = new Map<string, QuestionState>();
      questions.forEach((question) => {
        const existingAnswer = submission?.answers.find(a => a.questionId === question.id);
        questionStates.set(question.id, {
          questionId: question.id,
          answer: existingAnswer || null,
          flagged: false,
          visited: false,
          timeSpent: 0,
        });
      });

      // Mark first question as visited
      if (questions.length > 0) {
        const firstState = questionStates.get(questions[0].id)!;
        firstState.visited = true;
      }

      // Calculate time remaining
      const timeRemaining = assessment.timeLimit 
        ? assessment.timeLimit * 60 - (submission?.timeSpent || 0)
        : 0;

      setState({
        assessment,
        submission,
        questions,
        currentQuestionIndex: 0,
        questionStates,
        timeRemaining,
        isSubmitted: submission?.status === 'submitted',
        showResults: submission?.status === 'graded',
        autoSaveEnabled: true,
        lastAutoSave: null,
      });

      setShowInstructions(!submission?.startedAt);
    } catch (error) {
      console.error('Failed to load assessment:', error);
      navigate('/assessments');
    } finally {
      setLoading(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (state.assessment?.timeLimit && state.timeRemaining > 0 && !state.isSubmitted) {
      const timer = setInterval(() => {
        setState(prev => {
          const newTimeRemaining = prev.timeRemaining - 1;
          if (newTimeRemaining <= 0) {
            handleAutoSubmit();
            return prev;
          }
          return { ...prev, timeRemaining: newTimeRemaining };
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state.assessment, state.timeRemaining, state.isSubmitted]);

  // Question timer (track time per question)
  useEffect(() => {
    if (!state.isSubmitted) {
      questionTimerRef.current = setInterval(() => {
        const currentQuestion = state.questions[state.currentQuestionIndex];
        if (currentQuestion) {
          setState(prev => {
            const newStates = new Map(prev.questionStates);
            const questionState = newStates.get(currentQuestion.id)!;
            questionState.timeSpent += 1;
            return { ...prev, questionStates: newStates };
          });
        }
      }, 1000);

      return () => {
        if (questionTimerRef.current) {
          clearInterval(questionTimerRef.current);
        }
      };
    }
  }, [state.currentQuestionIndex, state.isSubmitted, state.questions]);

  // Auto-save
  useEffect(() => {
    if (state.autoSaveEnabled && !state.isSubmitted) {
      autoSaveTimerRef.current = setInterval(() => {
        handleAutoSave();
      }, 30000); // Auto-save every 30 seconds

      return () => {
        if (autoSaveTimerRef.current) {
          clearInterval(autoSaveTimerRef.current);
        }
      };
    }
  }, [state.autoSaveEnabled, state.isSubmitted, state.questionStates]);

  const handleAutoSave = async () => {
    if (state.isSubmitted || saving) return;

    try {
      setSaving(true);
      const answers = Array.from(state.questionStates.values())
        .filter(qs => qs.answer !== null)
        .map(qs => qs.answer!);

      await assessmentService.saveProgress(assessmentId!, {
        answers,
        timeSpent: state.assessment!.timeLimit! * 60 - state.timeRemaining,
      });

      setState(prev => ({ ...prev, lastAutoSave: new Date() }));
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleAutoSubmit = async () => {
    // Time's up - auto submit
    await handleSubmit(true);
  };

  const handleAnswerChange = (questionId: string, answer: Answer) => {
    setState(prev => {
      const newStates = new Map(prev.questionStates);
      const questionState = newStates.get(questionId)!;
      questionState.answer = answer;
      return { ...prev, questionStates: newStates };
    });
  };

  const handleFlagQuestion = (questionId: string) => {
    setState(prev => {
      const newStates = new Map(prev.questionStates);
      const questionState = newStates.get(questionId)!;
      questionState.flagged = !questionState.flagged;
      return { ...prev, questionStates: newStates };
    });
  };

  const handleNavigateQuestion = (index: number) => {
    if (index < 0 || index >= state.questions.length) return;

    // Mark new question as visited
    const newQuestion = state.questions[index];
    setState(prev => {
      const newStates = new Map(prev.questionStates);
      const questionState = newStates.get(newQuestion.id)!;
      questionState.visited = true;
      return { ...prev, currentQuestionIndex: index, questionStates: newStates };
    });
  };

  const handlePrevious = () => {
    if (state.currentQuestionIndex > 0) {
      handleNavigateQuestion(state.currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (state.currentQuestionIndex < state.questions.length - 1) {
      handleNavigateQuestion(state.currentQuestionIndex + 1);
    }
  };

  const handleReview = () => {
    setShowReviewModal(true);
  };

  const handleSubmitClick = () => {
    // Check if all questions are answered
    const unanswered = Array.from(state.questionStates.values()).filter(
      qs => qs.answer === null
    ).length;

    if (unanswered > 0) {
      if (!confirm(`You have ${unanswered} unanswered question(s). Do you want to submit anyway?`)) {
        return;
      }
    }

    setShowSubmitConfirm(true);
  };

  const handleSubmit = async (isAutoSubmit = false) => {
    try {
      setSubmitting(true);
      setShowSubmitConfirm(false);

      const answers = Array.from(state.questionStates.values())
        .map(qs => qs.answer!)
        .filter(a => a !== null);

      const submission = await assessmentService.submitAssessment(assessmentId!, {
        answers,
        timeSpent: state.assessment!.timeLimit! * 60 - state.timeRemaining,
        submittedAt: new Date().toISOString(),
      });

      setState(prev => ({
        ...prev,
        submission,
        isSubmitted: true,
        showResults: submission.status === 'graded',
      }));

      if (!isAutoSubmit) {
        alert('Assessment submitted successfully!');
      }

      // Navigate to results after a delay
      setTimeout(() => {
        navigate(`/assessments/${assessmentId}/results`);
      }, 2000);
    } catch (error) {
      console.error('Failed to submit assessment:', error);
      alert('Failed to submit assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getQuestionStats = () => {
    const total = state.questions.length;
    const answered = Array.from(state.questionStates.values()).filter(
      qs => qs.answer !== null
    ).length;
    const flagged = Array.from(state.questionStates.values()).filter(
      qs => qs.flagged
    ).length;
    const visited = Array.from(state.questionStates.values()).filter(
      qs => qs.visited
    ).length;

    return { total, answered, flagged, visited };
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
        <span className="ml-3 text-lg">Loading assessment...</span>
      </div>
    );
  }

  if (!state.assessment || state.questions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="error">
          <AlertCircle className="w-5 h-5" />
          <span>Assessment not found or has no questions.</span>
        </Alert>
      </div>
    );
  }

  const currentQuestion = state.questions[state.currentQuestionIndex];
  const currentState = state.questionStates.get(currentQuestion.id)!;
  const stats = getQuestionStats();
  const progress = (stats.answered / stats.total) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Instructions Modal */}
      {showInstructions && (
        <Modal
          isOpen={showInstructions}
          onClose={() => {}}
          title="Assessment Instructions"
          size="lg"
        >
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">General Instructions:</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Read each question carefully before answering</li>
                <li>You can navigate between questions using the navigation panel</li>
                <li>You can flag questions for review</li>
                <li>Your progress is auto-saved every 30 seconds</li>
                <li>Make sure to submit your assessment before the time runs out</li>
              </ul>
            </div>

            {state.assessment.timeLimit && (
              <div>
                <h3 className="font-semibold mb-2">Time Limit:</h3>
                <p className="text-gray-700">
                  You have <strong>{state.assessment.timeLimit} minutes</strong> to complete this assessment.
                  The assessment will be automatically submitted when time runs out.
                </p>
              </div>
            )}

            <div>
              <h3 className="font-semibold mb-2">Scoring:</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Total Points: {state.assessment.totalPoints}</li>
                <li>Passing Score: {state.assessment.passingScore}%</li>
                {state.assessment.negativeMarking && (
                  <li className="text-red-600">Negative marking is enabled for incorrect answers</li>
                )}
              </ul>
            </div>

            {state.assessment.instructions && (
              <div>
                <h3 className="font-semibold mb-2">Additional Instructions:</h3>
                <div className="text-gray-700 prose prose-sm max-w-none">
                  {state.assessment.instructions}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button onClick={() => setShowInstructions(false)} size="lg">
                Start Assessment
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <Modal
          isOpen={showSubmitConfirm}
          onClose={() => setShowSubmitConfirm(false)}
          title="Confirm Submission"
        >
          <div className="space-y-4">
            <p>Are you sure you want to submit this assessment?</p>
            
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>Total Questions:</span>
                <span className="font-semibold">{stats.total}</span>
              </div>
              <div className="flex justify-between">
                <span>Answered:</span>
                <span className="font-semibold text-green-600">{stats.answered}</span>
              </div>
              <div className="flex justify-between">
                <span>Unanswered:</span>
                <span className="font-semibold text-red-600">{stats.total - stats.answered}</span>
              </div>
              {stats.flagged > 0 && (
                <div className="flex justify-between">
                  <span>Flagged:</span>
                  <span className="font-semibold text-yellow-600">{stats.flagged}</span>
                </div>
              )}
            </div>

            <Alert variant="warning">
              <AlertCircle className="w-5 h-5" />
              <span>You cannot change your answers after submission.</span>
            </Alert>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSubmitConfirm(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleSubmit()}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Assessment
                  </>
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <Modal
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          title="Review Your Answers"
          size="lg"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-10 gap-2">
              {state.questions.map((question, index) => {
                const questionState = state.questionStates.get(question.id)!;
                const isAnswered = questionState.answer !== null;
                const isFlagged = questionState.flagged;
                const isCurrent = index === state.currentQuestionIndex;

                return (
                  <button
                    key={question.id}
                    onClick={() => {
                      handleNavigateQuestion(index);
                      setShowReviewModal(false);
                    }}
                    className={cn(
                      'aspect-square rounded-lg border-2 font-semibold text-sm transition-all',
                      isCurrent && 'ring-2 ring-primary-500',
                      isAnswered ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-100 border-gray-300',
                      isFlagged && 'ring-2 ring-yellow-400'
                    )}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-green-100 border-2 border-green-500"></div>
                <span>Answered ({stats.answered})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-gray-100 border-2 border-gray-300"></div>
                <span>Not Answered ({stats.total - stats.answered})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-white border-2 border-gray-300 ring-2 ring-yellow-400"></div>
                <span>Flagged ({stats.flagged})</span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Top Bar */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/assessments')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold">{state.assessment.title}</h1>
                <p className="text-sm text-gray-600">
                  Question {state.currentQuestionIndex + 1} of {state.questions.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {state.assessment.timeLimit && (
                <div className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg font-semibold',
                  state.timeRemaining <= 300 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                )}>
                  <Clock className="w-5 h-5" />
                  <span>{formatDuration(state.timeRemaining)}</span>
                </div>
              )}

              {saving && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Spinner size="sm" />
                  <span>Saving...</span>
                </div>
              )}

              {state.lastAutoSave && !saving && (
                <div className="text-sm text-gray-600">
                  Last saved: {formatDate(state.lastAutoSave, 'h:mm a')}
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div className="mt-3">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>{stats.answered} answered</span>
              <span>{stats.total - stats.answered} remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3">
            <Card>
              <CardBody className="p-6">
                {/* Question Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant={currentQuestion.type === 'multiple-choice' ? 'primary' : currentQuestion.type === 'code' ? 'success' : 'info'}>
                        {currentQuestion.type === 'multiple-choice' && 'Multiple Choice'}
                        {currentQuestion.type === 'true-false' && 'True/False'}
                        {currentQuestion.type === 'short-answer' && 'Short Answer'}
                        {currentQuestion.type === 'essay' && 'Essay'}
                        {currentQuestion.type === 'code' && 'Coding'}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {currentQuestion.points} {currentQuestion.points === 1 ? 'point' : 'points'}
                      </span>
                      {currentQuestion.difficulty && (
                        <Badge variant={
                          currentQuestion.difficulty === 'easy' ? 'success' :
                          currentQuestion.difficulty === 'medium' ? 'warning' : 'error'
                        }>
                          {currentQuestion.difficulty}
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {currentQuestion.text}
                    </h2>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFlagQuestion(currentQuestion.id)}
                    className={currentState.flagged ? 'text-yellow-600 border-yellow-600' : ''}
                  >
                    <Flag className={cn('w-4 h-4', currentState.flagged && 'fill-current')} />
                  </Button>
                </div>

                {/* Question Content */}
                <div className="mb-6">
                  {currentQuestion.imageUrl && (
                    <img
                      src={currentQuestion.imageUrl}
                      alt="Question"
                      className="rounded-lg mb-4 max-w-full h-auto"
                    />
                  )}

                  {currentQuestion.codeSnippet && (
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg mb-4 overflow-x-auto">
                      <code>{currentQuestion.codeSnippet}</code>
                    </pre>
                  )}
                </div>

                {/* Answer Input */}
                <div className="space-y-4">
                  {currentQuestion.type === 'multiple-choice' && (
                    <div className="space-y-3">
                      {currentQuestion.options?.map((option) => (
                        <label
                          key={option.id}
                          className={cn(
                            'flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                            currentState.answer?.selectedOptions?.includes(option.id)
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <input
                            type={currentQuestion.allowMultiple ? 'checkbox' : 'radio'}
                            name={currentQuestion.id}
                            checked={currentState.answer?.selectedOptions?.includes(option.id) || false}
                            onChange={(e) => {
                              const selectedOptions = currentQuestion.allowMultiple
                                ? e.target.checked
                                  ? [...(currentState.answer?.selectedOptions || []), option.id]
                                  : (currentState.answer?.selectedOptions || []).filter(id => id !== option.id)
                                : [option.id];

                              handleAnswerChange(currentQuestion.id, {
                                questionId: currentQuestion.id,
                                selectedOptions,
                                createdAt: new Date().toISOString(),
                                updatedAt: new Date().toISOString(),
                              });
                            }}
                            className="mt-1"
                          />
                          <span className="flex-1">{option.text}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {currentQuestion.type === 'true-false' && (
                    <div className="space-y-3">
                      {[
                        { id: 'true', text: 'True' },
                        { id: 'false', text: 'False' },
                      ].map((option) => (
                        <label
                          key={option.id}
                          className={cn(
                            'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                            currentState.answer?.selectedOptions?.[0] === option.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <input
                            type="radio"
                            name={currentQuestion.id}
                            checked={currentState.answer?.selectedOptions?.[0] === option.id}
                            onChange={() => {
                              handleAnswerChange(currentQuestion.id, {
                                questionId: currentQuestion.id,
                                selectedOptions: [option.id],
                                createdAt: new Date().toISOString(),
                                updatedAt: new Date().toISOString(),
                              });
                            }}
                          />
                          <span className="flex-1 font-semibold">{option.text}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {currentQuestion.type === 'short-answer' && (
                    <input
                      type="text"
                      value={currentState.answer?.textAnswer || ''}
                      onChange={(e) => {
                        handleAnswerChange(currentQuestion.id, {
                          questionId: currentQuestion.id,
                          textAnswer: e.target.value,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString(),
                        });
                      }}
                      placeholder="Type your answer here..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  )}

                  {currentQuestion.type === 'essay' && (
                    <textarea
                      value={currentState.answer?.textAnswer || ''}
                      onChange={(e) => {
                        handleAnswerChange(currentQuestion.id, {
                          questionId: currentQuestion.id,
                          textAnswer: e.target.value,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString(),
                        });
                      }}
                      placeholder="Write your answer here..."
                      rows={12}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                    />
                  )}

                  {currentQuestion.type === 'code' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-gray-100 px-4 py-2 rounded-t-lg">
                        <div className="flex items-center gap-4">
                          <Code className="w-4 h-4 text-gray-600" />
                          <select
                            value={codeEditorTheme}
                            onChange={(e) => setCodeEditorTheme(e.target.value as 'light' | 'dark')}
                            className="text-sm border-none bg-transparent focus:outline-none"
                          >
                            <option value="light">Light Theme</option>
                            <option value="dark">Dark Theme</option>
                          </select>
                          <select
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="text-sm border-none bg-transparent focus:outline-none"
                          >
                            <option value="12">12px</option>
                            <option value="14">14px</option>
                            <option value="16">16px</option>
                            <option value="18">18px</option>
                          </select>
                        </div>
                      </div>
                      <textarea
                        value={currentState.answer?.codeAnswer || ''}
                        onChange={(e) => {
                          handleAnswerChange(currentQuestion.id, {
                            questionId: currentQuestion.id,
                            codeAnswer: e.target.value,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                          });
                        }}
                        placeholder="// Write your code here..."
                        rows={20}
                        style={{ fontSize: `${fontSize}px` }}
                        className={cn(
                          'w-full px-4 py-3 font-mono rounded-b-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none',
                          codeEditorTheme === 'dark' 
                            ? 'bg-gray-900 text-gray-100 border-gray-700' 
                            : 'bg-white text-gray-900 border-gray-300'
                        )}
                      />
                    </div>
                  )}
                </div>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={state.currentQuestionIndex === 0}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>

                  <Button variant="outline" size="sm" onClick={handleReview}>
                    <Eye className="w-4 h-4 mr-2" />
                    Review All
                  </Button>

                  {state.currentQuestionIndex === state.questions.length - 1 ? (
                    <Button onClick={handleSubmitClick}>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Assessment
                    </Button>
                  ) : (
                    <Button onClick={handleNext}>
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Navigation Panel */}
          {showNavigationPanel && (
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Navigation</h3>
                    <button
                      onClick={() => setShowNavigationPanel(false)}
                      className="lg:hidden"
                    >
                      <EyeOff className="w-4 h-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="space-y-4">
                    <div className="grid grid-cols-5 gap-2">
                      {state.questions.map((question, index) => {
                        const questionState = state.questionStates.get(question.id)!;
                        const isAnswered = questionState.answer !== null;
                        const isFlagged = questionState.flagged;
                        const isCurrent = index === state.currentQuestionIndex;

                        return (
                          <button
                            key={question.id}
                            onClick={() => handleNavigateQuestion(index)}
                            className={cn(
                              'aspect-square rounded-lg border-2 font-semibold text-xs transition-all',
                              isCurrent && 'ring-2 ring-primary-500',
                              isAnswered ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-100 border-gray-300',
                              isFlagged && 'ring-2 ring-yellow-400'
                            )}
                            title={`Question ${index + 1}${isFlagged ? ' (Flagged)' : ''}`}
                          >
                            {index + 1}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Answered</span>
                        <span className="font-semibold text-green-600">{stats.answered}/{stats.total}</span>
                      </div>
                      {stats.flagged > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Flagged</span>
                          <span className="font-semibold text-yellow-600">{stats.flagged}</span>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      onClick={handleReview}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Review
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssessmentTakingPage;
