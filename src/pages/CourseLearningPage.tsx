import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Circle,
  Lock,
  FileText,
  Download,
  Bookmark,
  MessageCircle,
  ThumbsUp,
  Share2,
  MoreVertical,
  Clock,
  Award,
  AlertCircle,
  X,
  Plus,
  Edit,
  Trash2,
  Send,
  ArrowLeft,
  List,
  Grid,
  Search,
  Filter,
  Star,
  Book,
  Video,
  Code,
  PenTool,
} from 'lucide-react';
import { courseService } from '../services/course.service';
import { enrollmentService } from '../services/enrollment.service';
import { useAuthStore } from '../store/authStore';
import { Course, Lesson, CourseSection, CourseProgress } from '../types';
import { formatDuration, formatDate, formatRelativeDate } from '../utils/format';

/**
 * Course Learning Page Component
 * Comprehensive course learning interface with video player, lessons, notes, and discussions
 */
const CourseLearningPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  // Video player ref
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Video player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  
  // UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'discussions' | 'resources'>('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [showSettings, setShowSettings] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  
  // Notes state
  const [notes, setNotes] = useState<Array<{
    id: string;
    content: string;
    timestamp: number;
    createdAt: Date;
  }>>([]);
  const [newNote, setNewNote] = useState('');
  const [editingNote, setEditingNote] = useState<string | null>(null);
  
  // Discussion state
  const [discussions, setDiscussions] = useState<Array<{
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    content: string;
    likes: number;
    replies: number;
    createdAt: Date;
    isLiked: boolean;
  }>>([]);
  const [newDiscussion, setNewDiscussion] = useState('');
  const [showReplyForm, setShowReplyForm] = useState<string | null>(null);
  
  // Resources state
  const [resources, setResources] = useState<Array<{
    id: string;
    name: string;
    type: string;
    size: string;
    url: string;
  }>>([]);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  useEffect(() => {
    if (currentLesson && videoRef.current) {
      // Load video
      videoRef.current.load();
      if (autoPlay) {
        videoRef.current.play();
      }
    }
  }, [currentLesson]);

  /**
   * Fetch course data
   */
  const fetchCourseData = async () => {
    if (!courseId) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch course
      const courseData = await courseService.getCourse(courseId);
      setCourse(courseData);

      // Fetch sections
      const sectionsData = await courseService.getCourseSections(courseId);
      setSections(sectionsData);

      // Expand first section by default
      if (sectionsData.length > 0) {
        setExpandedSections(new Set([sectionsData[0].id]));
        
        // Set first lesson as current
        if (sectionsData[0].lessons && sectionsData[0].lessons.length > 0) {
          setCurrentLesson(sectionsData[0].lessons[0]);
        }
      }

      // Fetch progress
      if (user) {
        const progressData = await courseService.getCourseProgress(courseId);
        setProgress(progressData);
      }

      // Mock resources
      setResources([
        { id: '1', name: 'Course Slides.pdf', type: 'PDF', size: '2.5 MB', url: '#' },
        { id: '2', name: 'Source Code.zip', type: 'ZIP', size: '15 MB', url: '#' },
        { id: '3', name: 'Additional Reading.pdf', type: 'PDF', size: '1.2 MB', url: '#' },
      ]);

      // Mock discussions
      setDiscussions([
        {
          id: '1',
          userId: 'user1',
          userName: 'John Doe',
          userAvatar: '/default-avatar.png',
          content: 'Great explanation! This really helped me understand the concept.',
          likes: 15,
          replies: 3,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          isLiked: false,
        },
        {
          id: '2',
          userId: 'user2',
          userName: 'Jane Smith',
          userAvatar: '/default-avatar.png',
          content: 'Could you please explain more about the implementation details?',
          likes: 8,
          replies: 1,
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
          isLiked: false,
        },
      ]);

    } catch (err) {
      console.error('Error fetching course data:', err);
      setError('Failed to load course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggle section expansion
   */
  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  /**
   * Select lesson
   */
  const selectLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setActiveTab('overview');
  };

  /**
   * Mark lesson as complete
   */
  const markLessonComplete = async () => {
    if (!courseId || !currentLesson) return;

    try {
      await courseService.markLessonComplete(courseId, currentLesson.id);
      
      // Update progress
      if (progress) {
        setProgress({
          ...progress,
          lessonsCompleted: progress.lessonsCompleted + 1,
          percentageComplete: ((progress.lessonsCompleted + 1) / progress.totalLessons) * 100,
        });
      }

      // Auto-advance to next lesson if enabled
      if (autoPlay) {
        goToNextLesson();
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
    }
  };

  /**
   * Go to next lesson
   */
  const goToNextLesson = () => {
    if (!currentLesson) return;

    let found = false;
    let nextLesson: Lesson | null = null;

    for (const section of sections) {
      if (!section.lessons) continue;

      for (let i = 0; i < section.lessons.length; i++) {
        if (found) {
          nextLesson = section.lessons[i];
          break;
        }
        if (section.lessons[i].id === currentLesson.id) {
          found = true;
          if (i < section.lessons.length - 1) {
            nextLesson = section.lessons[i + 1];
            break;
          }
        }
      }

      if (nextLesson) break;
    }

    if (nextLesson) {
      setCurrentLesson(nextLesson);
    }
  };

  /**
   * Go to previous lesson
   */
  const goToPreviousLesson = () => {
    if (!currentLesson) return;

    let previousLesson: Lesson | null = null;

    for (const section of sections) {
      if (!section.lessons) continue;

      for (let i = 0; i < section.lessons.length; i++) {
        if (section.lessons[i].id === currentLesson.id) {
          if (i > 0) {
            previousLesson = section.lessons[i - 1];
          }
          break;
        }
        previousLesson = section.lessons[i];
      }

      if (section.lessons.some((l) => l.id === currentLesson.id)) {
        break;
      }
    }

    if (previousLesson) {
      setCurrentLesson(previousLesson);
    }
  };

  /**
   * Video player controls
   */
  const togglePlay = () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleSeek = (time: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (newVolume: number) => {
    if (!videoRef.current) return;
    videoRef.current.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    
    if (isMuted) {
      videoRef.current.volume = volume;
      setIsMuted(false);
    } else {
      videoRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const changePlaybackRate = (rate: number) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;

    if (!isFullscreen) {
      videoRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    setIsFullscreen(!isFullscreen);
  };

  /**
   * Notes functions
   */
  const addNote = () => {
    if (!newNote.trim()) return;

    const note = {
      id: `note-${Date.now()}`,
      content: newNote,
      timestamp: currentTime,
      createdAt: new Date(),
    };

    setNotes([...notes, note]);
    setNewNote('');
  };

  const deleteNote = (noteId: string) => {
    setNotes(notes.filter((n) => n.id !== noteId));
  };

  const updateNote = (noteId: string, content: string) => {
    setNotes(notes.map((n) => (n.id === noteId ? { ...n, content } : n)));
    setEditingNote(null);
  };

  /**
   * Discussion functions
   */
  const postDiscussion = () => {
    if (!newDiscussion.trim() || !user) return;

    const discussion = {
      id: `disc-${Date.now()}`,
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`,
      userAvatar: user.avatar || '/default-avatar.png',
      content: newDiscussion,
      likes: 0,
      replies: 0,
      createdAt: new Date(),
      isLiked: false,
    };

    setDiscussions([discussion, ...discussions]);
    setNewDiscussion('');
  };

  const toggleLike = (discussionId: string) => {
    setDiscussions(
      discussions.map((d) =>
        d.id === discussionId
          ? {
              ...d,
              likes: d.isLiked ? d.likes - 1 : d.likes + 1,
              isLiked: !d.isLiked,
            }
          : d
      )
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course || !currentLesson) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error Loading Course</h2>
          <p className="text-gray-600 mb-4">{error || 'Course or lesson not found'}</p>
          <button
            onClick={() => navigate('/courses')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/courses/${courseId}`)}
              className="text-gray-400 hover:text-white transition"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-white font-semibold text-lg">{course.title}</h1>
              <p className="text-gray-400 text-sm">{currentLesson.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {progress && (
              <div className="text-sm text-gray-400">
                Progress: {progress.lessonsCompleted}/{progress.totalLessons} lessons ({Math.round(progress.percentageComplete)}%)
              </div>
            )}
            
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white transition"
            >
              <List className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video/Content Area */}
        <div className={`flex-1 flex flex-col ${sidebarOpen ? 'mr-96' : ''} transition-all`}>
          {/* Video Player */}
          {currentLesson.type === 'video' && (
            <div className="relative bg-black aspect-video">
              <video
                ref={videoRef}
                src={currentLesson.content?.videoUrl}
                className="w-full h-full"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={markLessonComplete}
              />

              {/* Video Controls */}
              {showControls && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                  {/* Progress Bar */}
                  <div className="mb-4">
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      value={currentTime}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-white mt-1">
                      <span>{formatDuration(currentTime)}</span>
                      <span>{formatDuration(duration)}</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button onClick={togglePlay} className="text-white hover:text-blue-400">
                        {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                      </button>

                      <button onClick={goToPreviousLesson} className="text-white hover:text-blue-400">
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <button onClick={goToNextLesson} className="text-white hover:text-blue-400">
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-2">
                        <button onClick={toggleMute} className="text-white hover:text-blue-400">
                          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => setShowSettings(!showSettings)}
                          className="text-white hover:text-blue-400"
                        >
                          <Settings className="w-5 h-5" />
                        </button>

                        {showSettings && (
                          <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg p-2 min-w-[150px]">
                            <p className="text-white text-sm mb-2">Playback Speed</p>
                            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                              <button
                                key={rate}
                                onClick={() => {
                                  changePlaybackRate(rate);
                                  setShowSettings(false);
                                }}
                                className={`w-full text-left px-3 py-1 text-sm rounded ${
                                  playbackRate === rate
                                    ? 'bg-blue-600 text-white'
                                    : 'text-white hover:bg-gray-700'
                                }`}
                              >
                                {rate}x
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={markLessonComplete}
                        className="px-4 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition"
                      >
                        Mark Complete
                      </button>

                      <button onClick={toggleFullscreen} className="text-white hover:text-blue-400">
                        <Maximize className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Article Content */}
          {currentLesson.type === 'article' && (
            <div className="flex-1 overflow-y-auto bg-white p-8">
              <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">{currentLesson.title}</h1>
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: currentLesson.content?.html || '' }} />
                
                <div className="mt-8 flex gap-4">
                  <button
                    onClick={goToPreviousLesson}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Previous
                  </button>
                  <button
                    onClick={markLessonComplete}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Mark Complete & Continue
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tabs Content */}
          <div className="bg-white border-t border-gray-200">
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex px-6">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'notes', label: 'Notes', count: notes.length },
                  { id: 'discussions', label: 'Discussions', count: discussions.length },
                  { id: 'resources', label: 'Resources', count: resources.length },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-3 font-medium transition ${
                      activeTab === tab.id
                        ? 'text-blue-600 border-b-2 border-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                    {tab.count !== undefined && (
                      <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 text-xs rounded-full">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {/* Overview */}
              {activeTab === 'overview' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">About this lesson</h3>
                  <p className="text-gray-700 mb-6">{currentLesson.description}</p>

                  {currentLesson.objectives && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Learning Objectives</h4>
                      <ul className="space-y-2">
                        {currentLesson.objectives.map((obj, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700">{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              {activeTab === 'notes' && (
                <div>
                  <div className="mb-6">
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add a note..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      rows={3}
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-gray-600">
                        Timestamp: {formatDuration(currentTime)}
                      </span>
                      <button
                        onClick={addNote}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      >
                        Add Note
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {notes.map((note) => (
                      <div key={note.id} className="border border-gray-200 rounded-lg p-4">
                        {editingNote === note.id ? (
                          <div>
                            <textarea
                              defaultValue={note.content}
                              onBlur={(e) => updateNote(note.id, e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              rows={3}
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-start justify-between mb-2">
                              <span className="text-sm font-medium text-blue-600 cursor-pointer hover:underline"
                                onClick={() => handleSeek(note.timestamp)}
                              >
                                {formatDuration(note.timestamp)}
                              </span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setEditingNote(note.id)}
                                  className="text-gray-400 hover:text-blue-600"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteNote(note.id)}
                                  className="text-gray-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <p className="text-gray-700">{note.content}</p>
                            <span className="text-xs text-gray-500 mt-2 block">
                              {formatRelativeDate(note.createdAt)}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}

                    {notes.length === 0 && (
                      <p className="text-center text-gray-500 py-8">No notes yet. Add your first note above!</p>
                    )}
                  </div>
                </div>
              )}

              {/* Discussions */}
              {activeTab === 'discussions' && (
                <div>
                  <div className="mb-6">
                    <textarea
                      value={newDiscussion}
                      onChange={(e) => setNewDiscussion(e.target.value)}
                      placeholder="Ask a question or share your thoughts..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      rows={3}
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={postDiscussion}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Post
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {discussions.map((disc) => (
                      <div key={disc.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <img
                            src={disc.userAvatar}
                            alt={disc.userName}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900">{disc.userName}</span>
                              <span className="text-sm text-gray-500">{formatRelativeDate(disc.createdAt)}</span>
                            </div>
                            <p className="text-gray-700 mb-3">{disc.content}</p>
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => toggleLike(disc.id)}
                                className={`flex items-center gap-1 text-sm ${
                                  disc.isLiked ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                                }`}
                              >
                                <ThumbsUp className="w-4 h-4" />
                                {disc.likes}
                              </button>
                              <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600">
                                <MessageCircle className="w-4 h-4" />
                                {disc.replies} replies
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resources */}
              {activeTab === 'resources' && (
                <div className="space-y-3">
                  {resources.map((resource) => (
                    <div key={resource.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 transition">
                      <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">{resource.name}</p>
                          <p className="text-sm text-gray-600">{resource.type} • {resource.size}</p>
                        </div>
                      </div>
                      <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  ))}

                  {resources.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No resources available for this lesson.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Course Content */}
        {sidebarOpen && (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Course Content</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              {sections.map((section, sectionIndex) => {
                const isExpanded = expandedSections.has(section.id);
                
                return (
                  <div key={section.id} className="border-b border-gray-200">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
                    >
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-gray-600" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-gray-600" />
                        )}
                        <div className="text-left">
                          <p className="font-medium text-gray-900">
                            Section {sectionIndex + 1}: {section.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {section.lessons?.length || 0} lessons
                          </p>
                        </div>
                      </div>
                    </button>

                    {isExpanded && section.lessons && (
                      <div className="bg-gray-50">
                        {section.lessons.map((lesson, lessonIndex) => {
                          const isCurrentLesson = currentLesson?.id === lesson.id;
                          const isCompleted = false; // Check from progress

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => selectLesson(lesson)}
                              className={`w-full p-4 pl-12 flex items-center gap-3 hover:bg-gray-100 transition ${
                                isCurrentLesson ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                              }`}
                            >
                              {isCompleted ? (
                                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                              ) : (
                                <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                              )}
                              
                              <div className="flex-1 text-left">
                                <p className={`text-sm ${isCurrentLesson ? 'font-medium text-blue-600' : 'text-gray-900'}`}>
                                  {lessonIndex + 1}. {lesson.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  {lesson.type === 'video' && <Video className="w-3 h-3 text-gray-500" />}
                                  {lesson.type === 'article' && <FileText className="w-3 h-3 text-gray-500" />}
                                  {lesson.type === 'quiz' && <CheckCircle className="w-3 h-3 text-gray-500" />}
                                  <span className="text-xs text-gray-600">{lesson.duration} min</span>
                                </div>
                              </div>

                              {!lesson.isFree && !lesson.isPreview && !isCompleted && (
                                <Lock className="w-4 h-4 text-gray-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseLearningPage;
