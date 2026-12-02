import { apiService } from './api';
import { Instructor, Course, Student, Analytics, Revenue, PaginatedResponse } from '../types';

/**
 * Instructor Service
 * Handles all instructor-related operations
 */
class InstructorService {
  /**
   * Get instructor profile
   */
  async getInstructorProfile(instructorId: string): Promise<Instructor> {
    try {
      const response = await apiService.get<Instructor>(`/instructors/${instructorId}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get instructor profile');
    } catch (error) {
      console.error('Get instructor profile error:', error);
      throw error;
    }
  }

  /**
   * Update instructor profile
   */
  async updateInstructorProfile(instructorId: string, updates: Partial<Instructor>): Promise<Instructor> {
    try {
      const response = await apiService.patch<Instructor>(`/instructors/${instructorId}`, updates);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to update instructor profile');
    } catch (error) {
      console.error('Update instructor profile error:', error);
      throw error;
    }
  }

  /**
   * Get instructor courses
   */
  async getInstructorCourses(instructorId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<Course>> {
    try {
      const response = await apiService.getPaginated<Course>(`/instructors/${instructorId}/courses`, page, limit);
      return response.data;
    } catch (error) {
      console.error('Get instructor courses error:', error);
      throw error;
    }
  }

  /**
   * Get instructor students
   */
  async getInstructorStudents(instructorId: string, page: number = 1, limit: number = 50): Promise<PaginatedResponse<Student>> {
    try {
      const response = await apiService.getPaginated<Student>(`/instructors/${instructorId}/students`, page, limit);
      return response.data;
    } catch (error) {
      console.error('Get instructor students error:', error);
      throw error;
    }
  }

  /**
   * Get course students
   */
  async getCourseStudents(instructorId: string, courseId: string, page: number = 1, limit: number = 50): Promise<PaginatedResponse<Student>> {
    try {
      const response = await apiService.getPaginated<Student>(`/instructors/${instructorId}/courses/${courseId}/students`, page, limit);
      return response.data;
    } catch (error) {
      console.error('Get course students error:', error);
      throw error;
    }
  }

  /**
   * Get instructor analytics
   */
  async getInstructorAnalytics(instructorId: string, period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<{
    totalStudents: number;
    activeStudents: number;
    totalRevenue: number;
    averageRating: number;
    totalCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    completionRate: number;
    studentSatisfaction: number;
    engagementRate: number;
    revenueByMonth: Array<{ month: string; amount: number }>;
    enrollmentsByMonth: Array<{ month: string; count: number }>;
    topCourses: Array<{ courseId: string; courseName: string; enrollments: number; revenue: number }>;
  }> {
    try {
      const response = await apiService.get<{
        totalStudents: number;
        activeStudents: number;
        totalRevenue: number;
        averageRating: number;
        totalCourses: number;
        publishedCourses: number;
        totalEnrollments: number;
        completionRate: number;
        studentSatisfaction: number;
        engagementRate: number;
        revenueByMonth: Array<{ month: string; amount: number }>;
        enrollmentsByMonth: Array<{ month: string; count: number }>;
        topCourses: Array<{ courseId: string; courseName: string; enrollments: number; revenue: number }>;
      }>(`/instructors/${instructorId}/analytics`, { params: { period } });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get instructor analytics');
    } catch (error) {
      console.error('Get instructor analytics error:', error);
      throw error;
    }
  }

  /**
   * Get course analytics
   */
  async getCourseAnalytics(instructorId: string, courseId: string): Promise<{
    totalEnrollments: number;
    activeStudents: number;
    completedStudents: number;
    averageProgress: number;
    averageRating: number;
    totalReviews: number;
    totalRevenue: number;
    completionRate: number;
    dropoutRate: number;
    averageTimeSpent: number;
    studentDemographics: {
      byCountry: Array<{ country: string; count: number }>;
      byAge: Array<{ ageRange: string; count: number }>;
      byGender: Array<{ gender: string; count: number }>;
    };
    engagementMetrics: {
      averageVideosWatched: number;
      averageAssignmentsCompleted: number;
      averageQuizzesTaken: number;
      averageDiscussionPosts: number;
    };
    performanceMetrics: {
      averageQuizScore: number;
      averageAssignmentScore: number;
      passRate: number;
    };
  }> {
    try {
      const response = await apiService.get<{
        totalEnrollments: number;
        activeStudents: number;
        completedStudents: number;
        averageProgress: number;
        averageRating: number;
        totalReviews: number;
        totalRevenue: number;
        completionRate: number;
        dropoutRate: number;
        averageTimeSpent: number;
        studentDemographics: {
          byCountry: Array<{ country: string; count: number }>;
          byAge: Array<{ ageRange: string; count: number }>;
          byGender: Array<{ gender: string; count: number }>;
        };
        engagementMetrics: {
          averageVideosWatched: number;
          averageAssignmentsCompleted: number;
          averageQuizzesTaken: number;
          averageDiscussionPosts: number;
        };
        performanceMetrics: {
          averageQuizScore: number;
          averageAssignmentScore: number;
          passRate: number;
        };
      }>(`/instructors/${instructorId}/courses/${courseId}/analytics`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get course analytics');
    } catch (error) {
      console.error('Get course analytics error:', error);
      throw error;
    }
  }

  /**
   * Get revenue report
   */
  async getRevenueReport(instructorId: string, startDate: Date, endDate: Date): Promise<{
    totalRevenue: number;
    totalEarnings: number;
    platformFee: number;
    totalTransactions: number;
    byMonth: Array<{ month: string; revenue: number; earnings: number }>;
    byCourse: Array<{ courseId: string; courseName: string; revenue: number; enrollments: number }>;
    byPaymentMethod: Array<{ method: string; amount: number; count: number }>;
  }> {
    try {
      const response = await apiService.get<{
        totalRevenue: number;
        totalEarnings: number;
        platformFee: number;
        totalTransactions: number;
        byMonth: Array<{ month: string; revenue: number; earnings: number }>;
        byCourse: Array<{ courseId: string; courseName: string; revenue: number; enrollments: number }>;
        byPaymentMethod: Array<{ method: string; amount: number; count: number }>;
      }>(`/instructors/${instructorId}/revenue-report`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get revenue report');
    } catch (error) {
      console.error('Get revenue report error:', error);
      throw error;
    }
  }

  /**
   * Request payout
   */
  async requestPayout(instructorId: string, amount: number, paymentMethod: string): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/payout-request`, { amount, paymentMethod });
    } catch (error) {
      console.error('Request payout error:', error);
      throw error;
    }
  }

  /**
   * Get payout history
   */
  async getPayoutHistory(instructorId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<any>> {
    try {
      const response = await apiService.getPaginated<any>(`/instructors/${instructorId}/payout-history`, page, limit);
      return response.data;
    } catch (error) {
      console.error('Get payout history error:', error);
      throw error;
    }
  }

  /**
   * Get pending reviews
   */
  async getPendingReviews(instructorId: string): Promise<any[]> {
    try {
      const response = await apiService.get<any[]>(`/instructors/${instructorId}/pending-reviews`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get pending reviews error:', error);
      throw error;
    }
  }

  /**
   * Respond to review
   */
  async respondToReview(instructorId: string, reviewId: string, response: string): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/reviews/${reviewId}/respond`, { response });
    } catch (error) {
      console.error('Respond to review error:', error);
      throw error;
    }
  }

  /**
   * Get Q&A questions
   */
  async getQuestions(instructorId: string, courseId?: string, status?: 'pending' | 'answered'): Promise<any[]> {
    try {
      const params: any = {};
      if (courseId) params.courseId = courseId;
      if (status) params.status = status;
      
      const response = await apiService.get<any[]>(`/instructors/${instructorId}/questions`, { params });
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get questions error:', error);
      throw error;
    }
  }

  /**
   * Answer question
   */
  async answerQuestion(instructorId: string, questionId: string, answer: string): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/questions/${questionId}/answer`, { answer });
    } catch (error) {
      console.error('Answer question error:', error);
      throw error;
    }
  }

  /**
   * Send announcement
   */
  async sendAnnouncement(instructorId: string, courseId: string, announcement: {
    title: string;
    content: string;
    sendEmail?: boolean;
  }): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/courses/${courseId}/announcements`, announcement);
    } catch (error) {
      console.error('Send announcement error:', error);
      throw error;
    }
  }

  /**
   * Get student performance
   */
  async getStudentPerformance(instructorId: string, courseId: string, studentId: string): Promise<{
    progress: number;
    lessonsCompleted: number;
    totalLessons: number;
    quizScores: Array<{ quizId: string; quizName: string; score: number; maxScore: number }>;
    assignmentScores: Array<{ assignmentId: string; assignmentName: string; score: number; maxScore: number }>;
    timeSpent: number;
    lastActivity: Date;
    completionDate?: Date;
    overallGrade: number;
  }> {
    try {
      const response = await apiService.get<{
        progress: number;
        lessonsCompleted: number;
        totalLessons: number;
        quizScores: Array<{ quizId: string; quizName: string; score: number; maxScore: number }>;
        assignmentScores: Array<{ assignmentId: string; assignmentName: string; score: number; maxScore: number }>;
        timeSpent: number;
        lastActivity: Date;
        completionDate?: Date;
        overallGrade: number;
      }>(`/instructors/${instructorId}/courses/${courseId}/students/${studentId}/performance`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get student performance');
    } catch (error) {
      console.error('Get student performance error:', error);
      throw error;
    }
  }

  /**
   * Export student data
   */
  async exportStudentData(instructorId: string, courseId: string, format: 'csv' | 'xlsx' = 'csv'): Promise<void> {
    try {
      await apiService.downloadFile(
        `/instructors/${instructorId}/courses/${courseId}/students/export?format=${format}`,
        `students-${courseId}.${format}`
      );
    } catch (error) {
      console.error('Export student data error:', error);
      throw error;
    }
  }

  /**
   * Export course analytics
   */
  async exportCourseAnalytics(instructorId: string, courseId: string, format: 'pdf' | 'xlsx' = 'pdf'): Promise<void> {
    try {
      await apiService.downloadFile(
        `/instructors/${instructorId}/courses/${courseId}/analytics/export?format=${format}`,
        `analytics-${courseId}.${format}`
      );
    } catch (error) {
      console.error('Export course analytics error:', error);
      throw error;
    }
  }

  /**
   * Bulk message students
   */
  async bulkMessageStudents(instructorId: string, courseId: string, message: {
    subject: string;
    body: string;
    recipientType: 'all' | 'active' | 'completed' | 'struggling';
  }): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/courses/${courseId}/bulk-message`, message);
    } catch (error) {
      console.error('Bulk message students error:', error);
      throw error;
    }
  }

  /**
   * Get dashboard summary
   */
  async getDashboardSummary(instructorId: string): Promise<{
    totalStudents: number;
    totalCourses: number;
    totalRevenue: number;
    averageRating: number;
    pendingReviews: number;
    unansweredQuestions: number;
    recentEnrollments: number;
    monthlyEarnings: number;
  }> {
    try {
      const response = await apiService.get<{
        totalStudents: number;
        totalCourses: number;
        totalRevenue: number;
        averageRating: number;
        pendingReviews: number;
        unansweredQuestions: number;
        recentEnrollments: number;
        monthlyEarnings: number;
      }>(`/instructors/${instructorId}/dashboard-summary`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get dashboard summary');
    } catch (error) {
      console.error('Get dashboard summary error:', error);
      throw error;
    }
  }

  /**
   * Update payment info
   */
  async updatePaymentInfo(instructorId: string, paymentInfo: any): Promise<void> {
    try {
      await apiService.patch(`/instructors/${instructorId}/payment-info`, paymentInfo);
    } catch (error) {
      console.error('Update payment info error:', error);
      throw error;
    }
  }

  /**
   * Get payment info
   */
  async getPaymentInfo(instructorId: string): Promise<any> {
    try {
      const response = await apiService.get<any>(`/instructors/${instructorId}/payment-info`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error('Get payment info error:', error);
      throw error;
    }
  }

  /**
   * Submit course for review
   */
  async submitCourseForReview(instructorId: string, courseId: string): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/courses/${courseId}/submit-for-review`);
    } catch (error) {
      console.error('Submit course for review error:', error);
      throw error;
    }
  }

  /**
   * Get course review status
   */
  async getCourseReviewStatus(instructorId: string, courseId: string): Promise<{
    status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
    feedback?: string;
    reviewedAt?: Date;
    reviewedBy?: string;
  }> {
    try {
      const response = await apiService.get<{
        status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
        feedback?: string;
        reviewedAt?: Date;
        reviewedBy?: string;
      }>(`/instructors/${instructorId}/courses/${courseId}/review-status`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get course review status');
    } catch (error) {
      console.error('Get course review status error:', error);
      throw error;
    }
  }

  /**
   * Get instructor certificates
   */
  async getInstructorCertificates(instructorId: string): Promise<any[]> {
    try {
      const response = await apiService.get<any[]>(`/instructors/${instructorId}/certificates`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get instructor certificates error:', error);
      throw error;
    }
  }

  /**
   * Add certificate
   */
  async addCertificate(instructorId: string, certificateData: any): Promise<void> {
    try {
      await apiService.post(`/instructors/${instructorId}/certificates`, certificateData);
    } catch (error) {
      console.error('Add certificate error:', error);
      throw error;
    }
  }

  /**
   * Get instructor skills
   */
  async getInstructorSkills(instructorId: string): Promise<string[]> {
    try {
      const response = await apiService.get<string[]>(`/instructors/${instructorId}/skills`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get instructor skills error:', error);
      throw error;
    }
  }

  /**
   * Update skills
   */
  async updateSkills(instructorId: string, skills: string[]): Promise<void> {
    try {
      await apiService.patch(`/instructors/${instructorId}/skills`, { skills });
    } catch (error) {
      console.error('Update skills error:', error);
      throw error;
    }
  }

  /**
   * Get social links
   */
  async getSocialLinks(instructorId: string): Promise<Record<string, string>> {
    try {
      const response = await apiService.get<Record<string, string>>(`/instructors/${instructorId}/social-links`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return {};
    } catch (error) {
      console.error('Get social links error:', error);
      throw error;
    }
  }

  /**
   * Update social links
   */
  async updateSocialLinks(instructorId: string, links: Record<string, string>): Promise<void> {
    try {
      await apiService.patch(`/instructors/${instructorId}/social-links`, links);
    } catch (error) {
      console.error('Update social links error:', error);
      throw error;
    }
  }
}

export const instructorService = new InstructorService();
export default instructorService;
