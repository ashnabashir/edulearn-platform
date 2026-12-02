import { apiService } from './api';
import {
  Assessment,
  Assignment,
  Question,
  Submission,
  Grade,
  RubricScore,
  PlagiarismCheck,
  PaginatedResponse,
} from '../types';

/**
 * Assessment Service
 * Handles assessments, assignments, submissions, and grading
 */
class AssessmentService {
  /**
   * Get course assessments
   */
  async getCourseAssessments(courseId: string): Promise<Assessment[]> {
    try {
      const response = await apiService.get<Assessment[]>(`/courses/${courseId}/assessments`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get course assessments error:', error);
      throw error;
    }
  }

  /**
   * Get assessment by ID
   */
  async getAssessment(assessmentId: string): Promise<Assessment> {
    try {
      const response = await apiService.get<Assessment>(`/assessments/${assessmentId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get assessment');
    } catch (error) {
      console.error('Get assessment error:', error);
      throw error;
    }
  }

  /**
   * Create assessment
   */
  async createAssessment(courseId: string, assessmentData: Partial<Assessment>): Promise<Assessment> {
    try {
      const response = await apiService.post<Assessment>(
        `/courses/${courseId}/assessments`,
        assessmentData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create assessment');
    } catch (error) {
      console.error('Create assessment error:', error);
      throw error;
    }
  }

  /**
   * Update assessment
   */
  async updateAssessment(assessmentId: string, updates: Partial<Assessment>): Promise<Assessment> {
    try {
      const response = await apiService.patch<Assessment>(`/assessments/${assessmentId}`, updates);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update assessment');
    } catch (error) {
      console.error('Update assessment error:', error);
      throw error;
    }
  }

  /**
   * Delete assessment
   */
  async deleteAssessment(assessmentId: string): Promise<void> {
    try {
      await apiService.delete(`/assessments/${assessmentId}`);
    } catch (error) {
      console.error('Delete assessment error:', error);
      throw error;
    }
  }

  /**
   * Publish assessment
   */
  async publishAssessment(assessmentId: string): Promise<Assessment> {
    try {
      const response = await apiService.post<Assessment>(`/assessments/${assessmentId}/publish`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to publish assessment');
    } catch (error) {
      console.error('Publish assessment error:', error);
      throw error;
    }
  }

  /**
   * Get assessment questions
   */
  async getAssessmentQuestions(assessmentId: string): Promise<Question[]> {
    try {
      const response = await apiService.get<Question[]>(`/assessments/${assessmentId}/questions`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get assessment questions error:', error);
      throw error;
    }
  }

  /**
   * Add question to assessment
   */
  async addQuestion(assessmentId: string, questionData: Partial<Question>): Promise<Question> {
    try {
      const response = await apiService.post<Question>(
        `/assessments/${assessmentId}/questions`,
        questionData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to add question');
    } catch (error) {
      console.error('Add question error:', error);
      throw error;
    }
  }

  /**
   * Update question
   */
  async updateQuestion(
    assessmentId: string,
    questionId: string,
    updates: Partial<Question>
  ): Promise<Question> {
    try {
      const response = await apiService.patch<Question>(
        `/assessments/${assessmentId}/questions/${questionId}`,
        updates
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update question');
    } catch (error) {
      console.error('Update question error:', error);
      throw error;
    }
  }

  /**
   * Delete question
   */
  async deleteQuestion(assessmentId: string, questionId: string): Promise<void> {
    try {
      await apiService.delete(`/assessments/${assessmentId}/questions/${questionId}`);
    } catch (error) {
      console.error('Delete question error:', error);
      throw error;
    }
  }

  /**
   * Reorder questions
   */
  async reorderQuestions(assessmentId: string, questionIds: string[]): Promise<void> {
    try {
      await apiService.post(`/assessments/${assessmentId}/questions/reorder`, { questionIds });
    } catch (error) {
      console.error('Reorder questions error:', error);
      throw error;
    }
  }

  /**
   * Import questions from bank
   */
  async importQuestions(assessmentId: string, questionIds: string[]): Promise<Question[]> {
    try {
      const response = await apiService.post<Question[]>(
        `/assessments/${assessmentId}/import-questions`,
        { questionIds }
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to import questions');
    } catch (error) {
      console.error('Import questions error:', error);
      throw error;
    }
  }

  /**
   * Submit assessment
   */
  async submitAssessment(
    assessmentId: string,
    answers: Array<{
      questionId: string;
      answer: any;
      timeSpent: number;
    }>
  ): Promise<Submission> {
    try {
      const response = await apiService.post<Submission>(
        `/assessments/${assessmentId}/submit`,
        { answers }
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to submit assessment');
    } catch (error) {
      console.error('Submit assessment error:', error);
      throw error;
    }
  }

  /**
   * Get user submission
   */
  async getSubmission(submissionId: string): Promise<Submission> {
    try {
      const response = await apiService.get<Submission>(`/submissions/${submissionId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get submission');
    } catch (error) {
      console.error('Get submission error:', error);
      throw error;
    }
  }

  /**
   * Get user's assessment submissions
   */
  async getUserSubmissions(userId: string, assessmentId: string): Promise<Submission[]> {
    try {
      const response = await apiService.get<Submission[]>(
        `/users/${userId}/assessments/${assessmentId}/submissions`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get user submissions error:', error);
      throw error;
    }
  }

  /**
   * Get all submissions for assessment
   */
  async getAssessmentSubmissions(
    assessmentId: string,
    page: number = 1,
    limit: number = 20,
    filters?: {
      status?: string;
      userId?: string;
      minScore?: number;
      maxScore?: number;
    }
  ): Promise<PaginatedResponse<Submission>> {
    try {
      const response = await apiService.getPaginated<Submission>(
        `/assessments/${assessmentId}/submissions`,
        page,
        limit,
        filters
      );
      return response.data;
    } catch (error) {
      console.error('Get assessment submissions error:', error);
      throw error;
    }
  }

  /**
   * Grade submission
   */
  async gradeSubmission(
    submissionId: string,
    gradeData: {
      score: number;
      feedback?: string;
      rubricScores?: RubricScore[];
    }
  ): Promise<Submission> {
    try {
      const response = await apiService.post<Submission>(
        `/submissions/${submissionId}/grade`,
        gradeData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to grade submission');
    } catch (error) {
      console.error('Grade submission error:', error);
      throw error;
    }
  }

  /**
   * Request regrade
   */
  async requestRegrade(submissionId: string, reason: string): Promise<void> {
    try {
      await apiService.post(`/submissions/${submissionId}/regrade-request`, { reason });
    } catch (error) {
      console.error('Request regrade error:', error);
      throw error;
    }
  }

  /**
   * Get course assignments
   */
  async getCourseAssignments(courseId: string): Promise<Assignment[]> {
    try {
      const response = await apiService.get<Assignment[]>(`/courses/${courseId}/assignments`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get course assignments error:', error);
      throw error;
    }
  }

  /**
   * Get assignment by ID
   */
  async getAssignment(assignmentId: string): Promise<Assignment> {
    try {
      const response = await apiService.get<Assignment>(`/assignments/${assignmentId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get assignment');
    } catch (error) {
      console.error('Get assignment error:', error);
      throw error;
    }
  }

  /**
   * Create assignment
   */
  async createAssignment(courseId: string, assignmentData: Partial<Assignment>): Promise<Assignment> {
    try {
      const response = await apiService.post<Assignment>(
        `/courses/${courseId}/assignments`,
        assignmentData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create assignment');
    } catch (error) {
      console.error('Create assignment error:', error);
      throw error;
    }
  }

  /**
   * Update assignment
   */
  async updateAssignment(assignmentId: string, updates: Partial<Assignment>): Promise<Assignment> {
    try {
      const response = await apiService.patch<Assignment>(`/assignments/${assignmentId}`, updates);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update assignment');
    } catch (error) {
      console.error('Update assignment error:', error);
      throw error;
    }
  }

  /**
   * Delete assignment
   */
  async deleteAssignment(assignmentId: string): Promise<void> {
    try {
      await apiService.delete(`/assignments/${assignmentId}`);
    } catch (error) {
      console.error('Delete assignment error:', error);
      throw error;
    }
  }

  /**
   * Submit assignment
   */
  async submitAssignment(
    assignmentId: string,
    submissionData: {
      content?: string;
      files?: File[];
      links?: string[];
    },
    onProgress?: (progress: number) => void
  ): Promise<Submission> {
    try {
      let submission: Submission;

      // If files are included, upload them first
      if (submissionData.files && submissionData.files.length > 0) {
        const uploadedFiles: string[] = [];
        
        for (const file of submissionData.files) {
          const response = await apiService.uploadFile<{ url: string }>(
            `/assignments/${assignmentId}/upload`,
            file,
            onProgress
          );
          
          if (response.data.success && response.data.data) {
            uploadedFiles.push(response.data.data.url);
          }
        }

        // Submit with uploaded file URLs
        const response = await apiService.post<Submission>(
          `/assignments/${assignmentId}/submit`,
          {
            content: submissionData.content,
            files: uploadedFiles,
            links: submissionData.links,
          }
        );

        if (response.data.success && response.data.data) {
          submission = response.data.data;
        } else {
          throw new Error('Failed to submit assignment');
        }
      } else {
        // Submit without files
        const response = await apiService.post<Submission>(
          `/assignments/${assignmentId}/submit`,
          submissionData
        );

        if (response.data.success && response.data.data) {
          submission = response.data.data;
        } else {
          throw new Error('Failed to submit assignment');
        }
      }

      return submission;
    } catch (error) {
      console.error('Submit assignment error:', error);
      throw error;
    }
  }

  /**
   * Check plagiarism
   */
  async checkPlagiarism(submissionId: string): Promise<PlagiarismCheck> {
    try {
      const response = await apiService.post<PlagiarismCheck>(
        `/submissions/${submissionId}/plagiarism-check`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to check plagiarism');
    } catch (error) {
      console.error('Check plagiarism error:', error);
      throw error;
    }
  }

  /**
   * Get assessment statistics
   */
  async getAssessmentStats(assessmentId: string): Promise<{
    totalSubmissions: number;
    averageScore: number;
    highestScore: number;
    lowestScore: number;
    passRate: number;
    averageTimeSpent: number;
    submissionsByDate: Array<{ date: string; count: number }>;
    scoreDistribution: Array<{ range: string; count: number }>;
  }> {
    try {
      const response = await apiService.get<{
        totalSubmissions: number;
        averageScore: number;
        highestScore: number;
        lowestScore: number;
        passRate: number;
        averageTimeSpent: number;
        submissionsByDate: Array<{ date: string; count: number }>;
        scoreDistribution: Array<{ range: string; count: number }>;
      }>(`/assessments/${assessmentId}/statistics`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get assessment statistics');
    } catch (error) {
      console.error('Get assessment stats error:', error);
      throw error;
    }
  }

  /**
   * Get question statistics
   */
  async getQuestionStats(assessmentId: string, questionId: string): Promise<{
    totalResponses: number;
    correctResponses: number;
    incorrectResponses: number;
    averageTimeSpent: number;
    difficultyLevel: number;
    optionDistribution?: Array<{ option: string; count: number; percentage: number }>;
  }> {
    try {
      const response = await apiService.get<{
        totalResponses: number;
        correctResponses: number;
        incorrectResponses: number;
        averageTimeSpent: number;
        difficultyLevel: number;
        optionDistribution?: Array<{ option: string; count: number; percentage: number }>;
      }>(`/assessments/${assessmentId}/questions/${questionId}/statistics`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get question statistics');
    } catch (error) {
      console.error('Get question stats error:', error);
      throw error;
    }
  }

  /**
   * Export submissions
   */
  async exportSubmissions(assessmentId: string, format: 'csv' | 'xlsx' | 'pdf'): Promise<void> {
    try {
      await apiService.downloadFile(
        `/assessments/${assessmentId}/export-submissions?format=${format}`,
        `submissions-${assessmentId}.${format}`
      );
    } catch (error) {
      console.error('Export submissions error:', error);
      throw error;
    }
  }

  /**
   * Get user grades for a course
   */
  async getUserGrades(userId: string, courseId: string): Promise<Grade[]> {
    try {
      const response = await apiService.get<Grade[]>(
        `/users/${userId}/courses/${courseId}/grades`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get user grades error:', error);
      throw error;
    }
  }

  /**
   * Calculate final grade
   */
  async calculateFinalGrade(userId: string, courseId: string): Promise<{
    finalGrade: number;
    letterGrade: string;
    gpa: number;
    breakdown: Array<{
      component: string;
      weight: number;
      score: number;
      contribution: number;
    }>;
  }> {
    try {
      const response = await apiService.get<{
        finalGrade: number;
        letterGrade: string;
        gpa: number;
        breakdown: Array<{
          component: string;
          weight: number;
          score: number;
          contribution: number;
        }>;
      }>(`/users/${userId}/courses/${courseId}/final-grade`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to calculate final grade');
    } catch (error) {
      console.error('Calculate final grade error:', error);
      throw error;
    }
  }

  /**
   * Save assessment draft
   */
  async saveDraft(assessmentId: string, answers: Array<{
    questionId: string;
    answer: any;
  }>): Promise<void> {
    try {
      await apiService.post(`/assessments/${assessmentId}/save-draft`, { answers });
    } catch (error) {
      console.error('Save draft error:', error);
      throw error;
    }
  }

  /**
   * Load assessment draft
   */
  async loadDraft(assessmentId: string): Promise<Array<{
    questionId: string;
    answer: any;
  }> | null> {
    try {
      const response = await apiService.get<Array<{
        questionId: string;
        answer: any;
      }>>(`/assessments/${assessmentId}/load-draft`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      if ((error as any).status === 404) {
        return null;
      }
      console.error('Load draft error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const assessmentService = new AssessmentService();
export default assessmentService;
