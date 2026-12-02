import { apiService } from './api';
import {
  Enrollment,
  EnrollmentStatus,
  EnrollmentFilters,
  Certificate,
  PaginatedResponse,
} from '../types';

/**
 * Enrollment Service
 * Handles course enrollment, withdrawals, and certificates
 */
class EnrollmentService {
  /**
   * Enroll user in a course
   */
  async enrollInCourse(courseId: string, paymentId?: string): Promise<Enrollment> {
    try {
      const response = await apiService.post<Enrollment>('/enrollments', {
        courseId,
        paymentId,
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to enroll in course');
    } catch (error) {
      console.error('Enroll in course error:', error);
      throw error;
    }
  }

  /**
   * Get user enrollments
   */
  async getUserEnrollments(
    userId: string,
    page: number = 1,
    limit: number = 20,
    filters?: EnrollmentFilters
  ): Promise<PaginatedResponse<Enrollment>> {
    try {
      const response = await apiService.getPaginated<Enrollment>(
        `/users/${userId}/enrollments`,
        page,
        limit,
        filters
      );
      return response.data;
    } catch (error) {
      console.error('Get user enrollments error:', error);
      throw error;
    }
  }

  /**
   * Get enrollment by ID
   */
  async getEnrollment(enrollmentId: string): Promise<Enrollment> {
    try {
      const response = await apiService.get<Enrollment>(`/enrollments/${enrollmentId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get enrollment');
    } catch (error) {
      console.error('Get enrollment error:', error);
      throw error;
    }
  }

  /**
   * Check if user is enrolled in a course
   */
  async isEnrolled(userId: string, courseId: string): Promise<boolean> {
    try {
      const response = await apiService.get<{ enrolled: boolean }>(
        `/users/${userId}/courses/${courseId}/enrollment-status`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data.enrolled;
      }

      return false;
    } catch (error) {
      console.error('Check enrollment error:', error);
      return false;
    }
  }

  /**
   * Get enrollment for user and course
   */
  async getEnrollmentForCourse(userId: string, courseId: string): Promise<Enrollment | null> {
    try {
      const response = await apiService.get<Enrollment>(
        `/users/${userId}/courses/${courseId}/enrollment`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      if ((error as any).status === 404) {
        return null;
      }
      console.error('Get enrollment for course error:', error);
      throw error;
    }
  }

  /**
   * Update enrollment
   */
  async updateEnrollment(enrollmentId: string, updates: Partial<Enrollment>): Promise<Enrollment> {
    try {
      const response = await apiService.patch<Enrollment>(`/enrollments/${enrollmentId}`, updates);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update enrollment');
    } catch (error) {
      console.error('Update enrollment error:', error);
      throw error;
    }
  }

  /**
   * Withdraw from course
   */
  async withdrawFromCourse(enrollmentId: string, reason?: string): Promise<void> {
    try {
      await apiService.post(`/enrollments/${enrollmentId}/withdraw`, { reason });
    } catch (error) {
      console.error('Withdraw from course error:', error);
      throw error;
    }
  }

  /**
   * Resume enrollment
   */
  async resumeEnrollment(enrollmentId: string): Promise<Enrollment> {
    try {
      const response = await apiService.post<Enrollment>(`/enrollments/${enrollmentId}/resume`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to resume enrollment');
    } catch (error) {
      console.error('Resume enrollment error:', error);
      throw error;
    }
  }

  /**
   * Complete course
   */
  async completeCourse(enrollmentId: string): Promise<Enrollment> {
    try {
      const response = await apiService.post<Enrollment>(`/enrollments/${enrollmentId}/complete`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to complete course');
    } catch (error) {
      console.error('Complete course error:', error);
      throw error;
    }
  }

  /**
   * Get enrollment progress
   */
  async getEnrollmentProgress(enrollmentId: string): Promise<{
    lessonsCompleted: number;
    totalLessons: number;
    percentageComplete: number;
    timeSpent: number;
    lastActivity: Date;
  }> {
    try {
      const response = await apiService.get<{
        lessonsCompleted: number;
        totalLessons: number;
        percentageComplete: number;
        timeSpent: number;
        lastActivity: Date;
      }>(`/enrollments/${enrollmentId}/progress`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get enrollment progress');
    } catch (error) {
      console.error('Get enrollment progress error:', error);
      throw error;
    }
  }

  /**
   * Update enrollment progress
   */
  async updateProgress(
    enrollmentId: string,
    lessonId: string,
    progress: {
      completed?: boolean;
      timeSpent?: number;
      lastPosition?: number;
    }
  ): Promise<void> {
    try {
      await apiService.post(`/enrollments/${enrollmentId}/lessons/${lessonId}/progress`, progress);
    } catch (error) {
      console.error('Update progress error:', error);
      throw error;
    }
  }

  /**
   * Get course enrollments (for instructors/admins)
   */
  async getCourseEnrollments(
    courseId: string,
    page: number = 1,
    limit: number = 20,
    status?: EnrollmentStatus
  ): Promise<PaginatedResponse<Enrollment>> {
    try {
      const response = await apiService.getPaginated<Enrollment>(
        `/courses/${courseId}/enrollments`,
        page,
        limit,
        { status }
      );
      return response.data;
    } catch (error) {
      console.error('Get course enrollments error:', error);
      throw error;
    }
  }

  /**
   * Get enrollment statistics for a course
   */
  async getCourseEnrollmentStats(courseId: string): Promise<{
    total: number;
    active: number;
    completed: number;
    dropped: number;
    averageProgress: number;
    averageTimeSpent: number;
  }> {
    try {
      const response = await apiService.get<{
        total: number;
        active: number;
        completed: number;
        dropped: number;
        averageProgress: number;
        averageTimeSpent: number;
      }>(`/courses/${courseId}/enrollment-stats`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get enrollment stats');
    } catch (error) {
      console.error('Get enrollment stats error:', error);
      throw error;
    }
  }

  /**
   * Bulk enroll users
   */
  async bulkEnroll(courseId: string, userIds: string[]): Promise<{
    successful: string[];
    failed: Array<{ userId: string; reason: string }>;
  }> {
    try {
      const response = await apiService.post<{
        successful: string[];
        failed: Array<{ userId: string; reason: string }>;
      }>(`/courses/${courseId}/bulk-enroll`, { userIds });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to bulk enroll users');
    } catch (error) {
      console.error('Bulk enroll error:', error);
      throw error;
    }
  }

  /**
   * Get user certificate
   */
  async getCertificate(enrollmentId: string): Promise<Certificate> {
    try {
      const response = await apiService.get<Certificate>(
        `/enrollments/${enrollmentId}/certificate`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get certificate');
    } catch (error) {
      console.error('Get certificate error:', error);
      throw error;
    }
  }

  /**
   * Generate certificate
   */
  async generateCertificate(enrollmentId: string): Promise<Certificate> {
    try {
      const response = await apiService.post<Certificate>(
        `/enrollments/${enrollmentId}/generate-certificate`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to generate certificate');
    } catch (error) {
      console.error('Generate certificate error:', error);
      throw error;
    }
  }

  /**
   * Download certificate
   */
  async downloadCertificate(certificateId: string): Promise<void> {
    try {
      await apiService.downloadFile(`/certificates/${certificateId}/download`, `certificate-${certificateId}.pdf`);
    } catch (error) {
      console.error('Download certificate error:', error);
      throw error;
    }
  }

  /**
   * Verify certificate
   */
  async verifyCertificate(certificateId: string, verificationCode: string): Promise<{
    valid: boolean;
    certificate?: Certificate;
  }> {
    try {
      const response = await apiService.get<{
        valid: boolean;
        certificate?: Certificate;
      }>(`/certificates/${certificateId}/verify`, {
        params: { code: verificationCode },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to verify certificate');
    } catch (error) {
      console.error('Verify certificate error:', error);
      throw error;
    }
  }

  /**
   * Get user certificates
   */
  async getUserCertificates(userId: string): Promise<Certificate[]> {
    try {
      const response = await apiService.get<Certificate[]>(`/users/${userId}/certificates`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get user certificates error:', error);
      throw error;
    }
  }

  /**
   * Share certificate
   */
  async shareCertificate(certificateId: string, platform: 'linkedin' | 'twitter' | 'facebook'): Promise<string> {
    try {
      const response = await apiService.post<{ shareUrl: string }>(
        `/certificates/${certificateId}/share`,
        { platform }
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data.shareUrl;
      }

      throw new Error('Failed to share certificate');
    } catch (error) {
      console.error('Share certificate error:', error);
      throw error;
    }
  }

  /**
   * Request enrollment extension
   */
  async requestExtension(enrollmentId: string, reason: string, days: number): Promise<void> {
    try {
      await apiService.post(`/enrollments/${enrollmentId}/extension-request`, {
        reason,
        days,
      });
    } catch (error) {
      console.error('Request extension error:', error);
      throw error;
    }
  }

  /**
   * Grant enrollment extension (instructor/admin)
   */
  async grantExtension(enrollmentId: string, days: number): Promise<Enrollment> {
    try {
      const response = await apiService.post<Enrollment>(
        `/enrollments/${enrollmentId}/grant-extension`,
        { days }
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to grant extension');
    } catch (error) {
      console.error('Grant extension error:', error);
      throw error;
    }
  }

  /**
   * Transfer enrollment to another user
   */
  async transferEnrollment(enrollmentId: string, newUserId: string, reason?: string): Promise<Enrollment> {
    try {
      const response = await apiService.post<Enrollment>(
        `/enrollments/${enrollmentId}/transfer`,
        { newUserId, reason }
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to transfer enrollment');
    } catch (error) {
      console.error('Transfer enrollment error:', error);
      throw error;
    }
  }

  /**
   * Get enrollment activity log
   */
  async getEnrollmentActivity(enrollmentId: string): Promise<Array<{
    id: string;
    type: string;
    description: string;
    metadata: Record<string, any>;
    timestamp: Date;
  }>> {
    try {
      const response = await apiService.get<Array<{
        id: string;
        type: string;
        description: string;
        metadata: Record<string, any>;
        timestamp: Date;
      }>>(`/enrollments/${enrollmentId}/activity`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get enrollment activity error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const enrollmentService = new EnrollmentService();
export default enrollmentService;
