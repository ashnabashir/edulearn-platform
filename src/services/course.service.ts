import { apiService } from './api';
import {
  Course,
  CourseFilters,
  CourseSortOption,
  Lesson,
  CourseSection,
  CourseProgress,
  CourseReview,
  CourseAnnouncement,
  PaginatedResponse,
} from '../types';

/**
 * Course Service
 * Handles all course-related operations
 */
class CourseService {
  /**
   * Get all courses with filters and pagination
   */
  async getCourses(
    page: number = 1,
    limit: number = 20,
    filters?: CourseFilters,
    sort?: CourseSortOption
  ): Promise<PaginatedResponse<Course>> {
    try {
      const response = await apiService.getPaginated<Course>('/courses', page, limit, {
        ...filters,
        sort,
      });
      return response.data;
    } catch (error) {
      console.error('Get courses error:', error);
      throw error;
    }
  }

  /**
   * Get single course by ID
   */
  async getCourse(courseId: string): Promise<Course> {
    try {
      const response = await apiService.get<Course>(`/courses/${courseId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get course');
    } catch (error) {
      console.error('Get course error:', error);
      throw error;
    }
  }

  /**
   * Get course by slug
   */
  async getCourseBySlug(slug: string): Promise<Course> {
    try {
      const response = await apiService.get<Course>(`/courses/slug/${slug}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get course');
    } catch (error) {
      console.error('Get course by slug error:', error);
      throw error;
    }
  }

  /**
   * Create new course
   */
  async createCourse(courseData: Partial<Course>): Promise<Course> {
    try {
      const response = await apiService.post<Course>('/courses', courseData);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create course');
    } catch (error) {
      console.error('Create course error:', error);
      throw error;
    }
  }

  /**
   * Update course
   */
  async updateCourse(courseId: string, updates: Partial<Course>): Promise<Course> {
    try {
      const response = await apiService.patch<Course>(`/courses/${courseId}`, updates);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update course');
    } catch (error) {
      console.error('Update course error:', error);
      throw error;
    }
  }

  /**
   * Delete course
   */
  async deleteCourse(courseId: string): Promise<void> {
    try {
      await apiService.delete(`/courses/${courseId}`);
    } catch (error) {
      console.error('Delete course error:', error);
      throw error;
    }
  }

  /**
   * Publish course
   */
  async publishCourse(courseId: string): Promise<Course> {
    try {
      const response = await apiService.post<Course>(`/courses/${courseId}/publish`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to publish course');
    } catch (error) {
      console.error('Publish course error:', error);
      throw error;
    }
  }

  /**
   * Unpublish course
   */
  async unpublishCourse(courseId: string): Promise<Course> {
    try {
      const response = await apiService.post<Course>(`/courses/${courseId}/unpublish`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to unpublish course');
    } catch (error) {
      console.error('Unpublish course error:', error);
      throw error;
    }
  }

  /**
   * Get course sections
   */
  async getCourseSections(courseId: string): Promise<CourseSection[]> {
    try {
      const response = await apiService.get<CourseSection[]>(`/courses/${courseId}/sections`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get course sections error:', error);
      throw error;
    }
  }

  /**
   * Create course section
   */
  async createSection(courseId: string, sectionData: Partial<CourseSection>): Promise<CourseSection> {
    try {
      const response = await apiService.post<CourseSection>(
        `/courses/${courseId}/sections`,
        sectionData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create section');
    } catch (error) {
      console.error('Create section error:', error);
      throw error;
    }
  }

  /**
   * Update course section
   */
  async updateSection(
    courseId: string,
    sectionId: string,
    updates: Partial<CourseSection>
  ): Promise<CourseSection> {
    try {
      const response = await apiService.patch<CourseSection>(
        `/courses/${courseId}/sections/${sectionId}`,
        updates
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update section');
    } catch (error) {
      console.error('Update section error:', error);
      throw error;
    }
  }

  /**
   * Delete course section
   */
  async deleteSection(courseId: string, sectionId: string): Promise<void> {
    try {
      await apiService.delete(`/courses/${courseId}/sections/${sectionId}`);
    } catch (error) {
      console.error('Delete section error:', error);
      throw error;
    }
  }

  /**
   * Reorder course sections
   */
  async reorderSections(courseId: string, sectionIds: string[]): Promise<void> {
    try {
      await apiService.post(`/courses/${courseId}/sections/reorder`, {
        sectionIds,
      });
    } catch (error) {
      console.error('Reorder sections error:', error);
      throw error;
    }
  }

  /**
   * Get course lessons
   */
  async getCourseLessons(courseId: string, sectionId?: string): Promise<Lesson[]> {
    try {
      const url = sectionId
        ? `/courses/${courseId}/sections/${sectionId}/lessons`
        : `/courses/${courseId}/lessons`;
        
      const response = await apiService.get<Lesson[]>(url);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get course lessons error:', error);
      throw error;
    }
  }

  /**
   * Get single lesson
   */
  async getLesson(courseId: string, lessonId: string): Promise<Lesson> {
    try {
      const response = await apiService.get<Lesson>(`/courses/${courseId}/lessons/${lessonId}`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get lesson');
    } catch (error) {
      console.error('Get lesson error:', error);
      throw error;
    }
  }

  /**
   * Create lesson
   */
  async createLesson(
    courseId: string,
    sectionId: string,
    lessonData: Partial<Lesson>
  ): Promise<Lesson> {
    try {
      const response = await apiService.post<Lesson>(
        `/courses/${courseId}/sections/${sectionId}/lessons`,
        lessonData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create lesson');
    } catch (error) {
      console.error('Create lesson error:', error);
      throw error;
    }
  }

  /**
   * Update lesson
   */
  async updateLesson(
    courseId: string,
    lessonId: string,
    updates: Partial<Lesson>
  ): Promise<Lesson> {
    try {
      const response = await apiService.patch<Lesson>(
        `/courses/${courseId}/lessons/${lessonId}`,
        updates
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update lesson');
    } catch (error) {
      console.error('Update lesson error:', error);
      throw error;
    }
  }

  /**
   * Delete lesson
   */
  async deleteLesson(courseId: string, lessonId: string): Promise<void> {
    try {
      await apiService.delete(`/courses/${courseId}/lessons/${lessonId}`);
    } catch (error) {
      console.error('Delete lesson error:', error);
      throw error;
    }
  }

  /**
   * Reorder lessons in a section
   */
  async reorderLessons(courseId: string, sectionId: string, lessonIds: string[]): Promise<void> {
    try {
      await apiService.post(`/courses/${courseId}/sections/${sectionId}/lessons/reorder`, {
        lessonIds,
      });
    } catch (error) {
      console.error('Reorder lessons error:', error);
      throw error;
    }
  }

  /**
   * Mark lesson as completed
   */
  async markLessonComplete(courseId: string, lessonId: string): Promise<void> {
    try {
      await apiService.post(`/courses/${courseId}/lessons/${lessonId}/complete`);
    } catch (error) {
      console.error('Mark lesson complete error:', error);
      throw error;
    }
  }

  /**
   * Get course progress for current user
   */
  async getCourseProgress(courseId: string): Promise<CourseProgress> {
    try {
      const response = await apiService.get<CourseProgress>(`/courses/${courseId}/progress`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to get course progress');
    } catch (error) {
      console.error('Get course progress error:', error);
      throw error;
    }
  }

  /**
   * Get course reviews
   */
  async getCourseReviews(courseId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<CourseReview>> {
    try {
      const response = await apiService.getPaginated<CourseReview>(
        `/courses/${courseId}/reviews`,
        page,
        limit
      );
      return response.data;
    } catch (error) {
      console.error('Get course reviews error:', error);
      throw error;
    }
  }

  /**
   * Create course review
   */
  async createReview(courseId: string, reviewData: Partial<CourseReview>): Promise<CourseReview> {
    try {
      const response = await apiService.post<CourseReview>(
        `/courses/${courseId}/reviews`,
        reviewData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create review');
    } catch (error) {
      console.error('Create review error:', error);
      throw error;
    }
  }

  /**
   * Update course review
   */
  async updateReview(
    courseId: string,
    reviewId: string,
    updates: Partial<CourseReview>
  ): Promise<CourseReview> {
    try {
      const response = await apiService.patch<CourseReview>(
        `/courses/${courseId}/reviews/${reviewId}`,
        updates
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update review');
    } catch (error) {
      console.error('Update review error:', error);
      throw error;
    }
  }

  /**
   * Delete course review
   */
  async deleteReview(courseId: string, reviewId: string): Promise<void> {
    try {
      await apiService.delete(`/courses/${courseId}/reviews/${reviewId}`);
    } catch (error) {
      console.error('Delete review error:', error);
      throw error;
    }
  }

  /**
   * Get course announcements
   */
  async getAnnouncements(courseId: string): Promise<CourseAnnouncement[]> {
    try {
      const response = await apiService.get<CourseAnnouncement[]>(
        `/courses/${courseId}/announcements`
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get announcements error:', error);
      throw error;
    }
  }

  /**
   * Create course announcement
   */
  async createAnnouncement(
    courseId: string,
    announcementData: Partial<CourseAnnouncement>
  ): Promise<CourseAnnouncement> {
    try {
      const response = await apiService.post<CourseAnnouncement>(
        `/courses/${courseId}/announcements`,
        announcementData
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to create announcement');
    } catch (error) {
      console.error('Create announcement error:', error);
      throw error;
    }
  }

  /**
   * Update course announcement
   */
  async updateAnnouncement(
    courseId: string,
    announcementId: string,
    updates: Partial<CourseAnnouncement>
  ): Promise<CourseAnnouncement> {
    try {
      const response = await apiService.patch<CourseAnnouncement>(
        `/courses/${courseId}/announcements/${announcementId}`,
        updates
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to update announcement');
    } catch (error) {
      console.error('Update announcement error:', error);
      throw error;
    }
  }

  /**
   * Delete course announcement
   */
  async deleteAnnouncement(courseId: string, announcementId: string): Promise<void> {
    try {
      await apiService.delete(`/courses/${courseId}/announcements/${announcementId}`);
    } catch (error) {
      console.error('Delete announcement error:', error);
      throw error;
    }
  }

  /**
   * Upload course thumbnail
   */
  async uploadThumbnail(courseId: string, file: File, onProgress?: (progress: number) => void): Promise<string> {
    try {
      const response = await apiService.uploadFile<{ url: string }>(
        `/courses/${courseId}/thumbnail`,
        file,
        onProgress
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data.url;
      }

      throw new Error('Failed to upload thumbnail');
    } catch (error) {
      console.error('Upload thumbnail error:', error);
      throw error;
    }
  }

  /**
   * Upload course video
   */
  async uploadVideo(
    courseId: string,
    lessonId: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    try {
      const response = await apiService.uploadFile<{ url: string }>(
        `/courses/${courseId}/lessons/${lessonId}/video`,
        file,
        onProgress
      );
      
      if (response.data.success && response.data.data) {
        return response.data.data.url;
      }

      throw new Error('Failed to upload video');
    } catch (error) {
      console.error('Upload video error:', error);
      throw error;
    }
  }

  /**
   * Search courses
   */
  async searchCourses(query: string, filters?: CourseFilters): Promise<Course[]> {
    try {
      const response = await apiService.get<Course[]>('/courses/search', {
        params: { q: query, ...filters },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Search courses error:', error);
      throw error;
    }
  }

  /**
   * Get featured courses
   */
  async getFeaturedCourses(limit: number = 10): Promise<Course[]> {
    try {
      const response = await apiService.get<Course[]>('/courses/featured', {
        params: { limit },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get featured courses error:', error);
      throw error;
    }
  }

  /**
   * Get popular courses
   */
  async getPopularCourses(limit: number = 10): Promise<Course[]> {
    try {
      const response = await apiService.get<Course[]>('/courses/popular', {
        params: { limit },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get popular courses error:', error);
      throw error;
    }
  }

  /**
   * Get recommended courses
   */
  async getRecommendedCourses(userId: string, limit: number = 10): Promise<Course[]> {
    try {
      const response = await apiService.get<Course[]>(`/users/${userId}/recommended-courses`, {
        params: { limit },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      return [];
    } catch (error) {
      console.error('Get recommended courses error:', error);
      throw error;
    }
  }

  /**
   * Duplicate course
   */
  async duplicateCourse(courseId: string, newTitle?: string): Promise<Course> {
    try {
      const response = await apiService.post<Course>(`/courses/${courseId}/duplicate`, {
        newTitle,
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to duplicate course');
    } catch (error) {
      console.error('Duplicate course error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const courseService = new CourseService();
export default courseService;
