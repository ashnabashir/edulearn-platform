import { apiService } from './api';
import { Student, User, StudentProgress, LearningGoal, Skill, Badge, Achievement, Certificate, Notification, ActivityLog } from '../types';

/**
 * Student Service
 * Handles all student-related operations
 */
class StudentService {
  /**
   * Get student profile
   */
  async getStudentProfile(studentId: string): Promise<Student> {
    try {
      const response = await apiService.get<Student>(`/students/${studentId}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get student profile');
    } catch (error) {
      console.error('Get student profile error:', error);
      throw error;
    }
  }

  /**
   * Update student profile
   */
  async updateStudentProfile(studentId: string, updates: Partial<Student>): Promise<Student> {
    try {
      const response = await apiService.patch<Student>(`/students/${studentId}`, updates);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to update student profile');
    } catch (error) {
      console.error('Update student profile error:', error);
      throw error;
    }
  }

  /**
   * Get student progress
   */
  async getStudentProgress(studentId: string): Promise<StudentProgress> {
    try {
      const response = await apiService.get<StudentProgress>(`/students/${studentId}/progress`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get student progress');
    } catch (error) {
      console.error('Get student progress error:', error);
      throw error;
    }
  }

  /**
   * Get learning goals
   */
  async getLearningGoals(studentId: string): Promise<LearningGoal[]> {
    try {
      const response = await apiService.get<LearningGoal[]>(`/students/${studentId}/goals`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get learning goals error:', error);
      throw error;
    }
  }

  /**
   * Create learning goal
   */
  async createLearningGoal(studentId: string, goalData: Partial<LearningGoal>): Promise<LearningGoal> {
    try {
      const response = await apiService.post<LearningGoal>(`/students/${studentId}/goals`, goalData);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to create learning goal');
    } catch (error) {
      console.error('Create learning goal error:', error);
      throw error;
    }
  }

  /**
   * Update learning goal
   */
  async updateLearningGoal(studentId: string, goalId: string, updates: Partial<LearningGoal>): Promise<LearningGoal> {
    try {
      const response = await apiService.patch<LearningGoal>(`/students/${studentId}/goals/${goalId}`, updates);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to update learning goal');
    } catch (error) {
      console.error('Update learning goal error:', error);
      throw error;
    }
  }

  /**
   * Delete learning goal
   */
  async deleteLearningGoal(studentId: string, goalId: string): Promise<void> {
    try {
      await apiService.delete(`/students/${studentId}/goals/${goalId}`);
    } catch (error) {
      console.error('Delete learning goal error:', error);
      throw error;
    }
  }

  /**
   * Get student skills
   */
  async getStudentSkills(studentId: string): Promise<Skill[]> {
    try {
      const response = await apiService.get<Skill[]>(`/students/${studentId}/skills`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get student skills error:', error);
      throw error;
    }
  }

  /**
   * Add skill
   */
  async addSkill(studentId: string, skillData: Partial<Skill>): Promise<Skill> {
    try {
      const response = await apiService.post<Skill>(`/students/${studentId}/skills`, skillData);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to add skill');
    } catch (error) {
      console.error('Add skill error:', error);
      throw error;
    }
  }

  /**
   * Update skill progress
   */
  async updateSkillProgress(studentId: string, skillId: string, progress: number): Promise<Skill> {
    try {
      const response = await apiService.patch<Skill>(`/students/${studentId}/skills/${skillId}`, { progress });
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to update skill progress');
    } catch (error) {
      console.error('Update skill progress error:', error);
      throw error;
    }
  }

  /**
   * Endorse skill
   */
  async endorseSkill(studentId: string, skillId: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/skills/${skillId}/endorse`);
    } catch (error) {
      console.error('Endorse skill error:', error);
      throw error;
    }
  }

  /**
   * Get student badges
   */
  async getStudentBadges(studentId: string): Promise<Badge[]> {
    try {
      const response = await apiService.get<Badge[]>(`/students/${studentId}/badges`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get student badges error:', error);
      throw error;
    }
  }

  /**
   * Get student achievements
   */
  async getStudentAchievements(studentId: string): Promise<Achievement[]> {
    try {
      const response = await apiService.get<Achievement[]>(`/students/${studentId}/achievements`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get student achievements error:', error);
      throw error;
    }
  }

  /**
   * Get student certificates
   */
  async getStudentCertificates(studentId: string): Promise<Certificate[]> {
    try {
      const response = await apiService.get<Certificate[]>(`/students/${studentId}/certificates`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get student certificates error:', error);
      throw error;
    }
  }

  /**
   * Get student activity log
   */
  async getStudentActivity(studentId: string, page: number = 1, limit: number = 50): Promise<ActivityLog[]> {
    try {
      const response = await apiService.getPaginated<ActivityLog>(`/students/${studentId}/activity`, page, limit);
      return response.data.items;
    } catch (error) {
      console.error('Get student activity error:', error);
      throw error;
    }
  }

  /**
   * Log activity
   */
  async logActivity(studentId: string, activity: Partial<ActivityLog>): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/activity`, activity);
    } catch (error) {
      console.error('Log activity error:', error);
      throw error;
    }
  }

  /**
   * Get study statistics
   */
  async getStudyStatistics(studentId: string, period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<{
    totalHours: number;
    averageDaily: number;
    longestStreak: number;
    currentStreak: number;
    coursesCompleted: number;
    lessonsCompleted: number;
    assessmentsPassed: number;
    averageScore: number;
    byDay: Array<{ date: string; hours: number }>;
    byCourse: Array<{ courseId: string; courseName: string; hours: number }>;
  }> {
    try {
      const response = await apiService.get<{
        totalHours: number;
        averageDaily: number;
        longestStreak: number;
        currentStreak: number;
        coursesCompleted: number;
        lessonsCompleted: number;
        assessmentsPassed: number;
        averageScore: number;
        byDay: Array<{ date: string; hours: number }>;
        byCourse: Array<{ courseId: string; courseName: string; hours: number }>;
      }>(`/students/${studentId}/statistics`, { params: { period } });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get study statistics');
    } catch (error) {
      console.error('Get study statistics error:', error);
      throw error;
    }
  }

  /**
   * Get learning recommendations
   */
  async getLearningRecommendations(studentId: string): Promise<{
    courses: any[];
    skills: string[];
    learningPaths: any[];
  }> {
    try {
      const response = await apiService.get<{
        courses: any[];
        skills: string[];
        learningPaths: any[];
      }>(`/students/${studentId}/recommendations`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get recommendations');
    } catch (error) {
      console.error('Get recommendations error:', error);
      throw error;
    }
  }

  /**
   * Update preferences
   */
  async updatePreferences(studentId: string, preferences: Record<string, any>): Promise<void> {
    try {
      await apiService.patch(`/students/${studentId}/preferences`, preferences);
    } catch (error) {
      console.error('Update preferences error:', error);
      throw error;
    }
  }

  /**
   * Get preferences
   */
  async getPreferences(studentId: string): Promise<Record<string, any>> {
    try {
      const response = await apiService.get<Record<string, any>>(`/students/${studentId}/preferences`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return {};
    } catch (error) {
      console.error('Get preferences error:', error);
      throw error;
    }
  }

  /**
   * Get notifications
   */
  async getNotifications(studentId: string, page: number = 1, limit: number = 20): Promise<Notification[]> {
    try {
      const response = await apiService.getPaginated<Notification>(`/students/${studentId}/notifications`, page, limit);
      return response.data.items;
    } catch (error) {
      console.error('Get notifications error:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(studentId: string, notificationId: string): Promise<void> {
    try {
      await apiService.patch(`/students/${studentId}/notifications/${notificationId}`, { read: true });
    } catch (error) {
      console.error('Mark notification as read error:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllNotificationsAsRead(studentId: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/notifications/mark-all-read`);
    } catch (error) {
      console.error('Mark all notifications as read error:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(studentId: string, notificationId: string): Promise<void> {
    try {
      await apiService.delete(`/students/${studentId}/notifications/${notificationId}`);
    } catch (error) {
      console.error('Delete notification error:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadNotificationCount(studentId: string): Promise<number> {
    try {
      const response = await apiService.get<{ count: number }>(`/students/${studentId}/notifications/unread-count`);
      if (response.data.success && response.data.data) {
        return response.data.data.count;
      }
      return 0;
    } catch (error) {
      console.error('Get unread notification count error:', error);
      throw error;
    }
  }

  /**
   * Update notification settings
   */
  async updateNotificationSettings(studentId: string, settings: Record<string, boolean>): Promise<void> {
    try {
      await apiService.patch(`/students/${studentId}/notification-settings`, settings);
    } catch (error) {
      console.error('Update notification settings error:', error);
      throw error;
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(studentId: string): Promise<Record<string, boolean>> {
    try {
      const response = await apiService.get<Record<string, boolean>>(`/students/${studentId}/notification-settings`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return {};
    } catch (error) {
      console.error('Get notification settings error:', error);
      throw error;
    }
  }

  /**
   * Get dashboard summary
   */
  async getDashboardSummary(studentId: string): Promise<{
    activeCourses: number;
    completedCourses: number;
    totalHours: number;
    averageProgress: number;
    upcomingDeadlines: number;
    unreadNotifications: number;
    currentStreak: number;
    totalPoints: number;
  }> {
    try {
      const response = await apiService.get<{
        activeCourses: number;
        completedCourses: number;
        totalHours: number;
        averageProgress: number;
        upcomingDeadlines: number;
        unreadNotifications: number;
        currentStreak: number;
        totalPoints: number;
      }>(`/students/${studentId}/dashboard-summary`);
      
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
   * Export student data
   */
  async exportStudentData(studentId: string, format: 'json' | 'csv' | 'pdf' = 'json'): Promise<void> {
    try {
      await apiService.downloadFile(`/students/${studentId}/export?format=${format}`, `student-data.${format}`);
    } catch (error) {
      console.error('Export student data error:', error);
      throw error;
    }
  }

  /**
   * Delete student account
   */
  async deleteStudentAccount(studentId: string, password: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/delete-account`, { password });
    } catch (error) {
      console.error('Delete student account error:', error);
      throw error;
    }
  }

  /**
   * Get leaderboard position
   */
  async getLeaderboardPosition(studentId: string, period: 'week' | 'month' | 'year' | 'all' = 'month'): Promise<{
    rank: number;
    totalStudents: number;
    points: number;
    percentile: number;
  }> {
    try {
      const response = await apiService.get<{
        rank: number;
        totalStudents: number;
        points: number;
        percentile: number;
      }>(`/students/${studentId}/leaderboard-position`, { params: { period } });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get leaderboard position');
    } catch (error) {
      console.error('Get leaderboard position error:', error);
      throw error;
    }
  }

  /**
   * Get study partners/peers
   */
  async getStudyPeers(studentId: string, limit: number = 10): Promise<User[]> {
    try {
      const response = await apiService.get<User[]>(`/students/${studentId}/study-peers`, { params: { limit } });
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get study peers error:', error);
      throw error;
    }
  }

  /**
   * Connect with peer
   */
  async connectWithPeer(studentId: string, peerId: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/connect/${peerId}`);
    } catch (error) {
      console.error('Connect with peer error:', error);
      throw error;
    }
  }

  /**
   * Get study groups
   */
  async getStudyGroups(studentId: string): Promise<any[]> {
    try {
      const response = await apiService.get<any[]>(`/students/${studentId}/study-groups`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get study groups error:', error);
      throw error;
    }
  }

  /**
   * Join study group
   */
  async joinStudyGroup(studentId: string, groupId: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/study-groups/${groupId}/join`);
    } catch (error) {
      console.error('Join study group error:', error);
      throw error;
    }
  }

  /**
   * Leave study group
   */
  async leaveStudyGroup(studentId: string, groupId: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/study-groups/${groupId}/leave`);
    } catch (error) {
      console.error('Leave study group error:', error);
      throw error;
    }
  }

  /**
   * Get bookmarked content
   */
  async getBookmarks(studentId: string): Promise<any[]> {
    try {
      const response = await apiService.get<any[]>(`/students/${studentId}/bookmarks`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get bookmarks error:', error);
      throw error;
    }
  }

  /**
   * Add bookmark
   */
  async addBookmark(studentId: string, contentId: string, contentType: string): Promise<void> {
    try {
      await apiService.post(`/students/${studentId}/bookmarks`, { contentId, contentType });
    } catch (error) {
      console.error('Add bookmark error:', error);
      throw error;
    }
  }

  /**
   * Remove bookmark
   */
  async removeBookmark(studentId: string, bookmarkId: string): Promise<void> {
    try {
      await apiService.delete(`/students/${studentId}/bookmarks/${bookmarkId}`);
    } catch (error) {
      console.error('Remove bookmark error:', error);
      throw error;
    }
  }

  /**
   * Get notes
   */
  async getNotes(studentId: string, courseId?: string): Promise<any[]> {
    try {
      const params = courseId ? { courseId } : {};
      const response = await apiService.get<any[]>(`/students/${studentId}/notes`, { params });
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get notes error:', error);
      throw error;
    }
  }

  /**
   * Create note
   */
  async createNote(studentId: string, noteData: any): Promise<any> {
    try {
      const response = await apiService.post<any>(`/students/${studentId}/notes`, noteData);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to create note');
    } catch (error) {
      console.error('Create note error:', error);
      throw error;
    }
  }

  /**
   * Update note
   */
  async updateNote(studentId: string, noteId: string, updates: any): Promise<any> {
    try {
      const response = await apiService.patch<any>(`/students/${studentId}/notes/${noteId}`, updates);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to update note');
    } catch (error) {
      console.error('Update note error:', error);
      throw error;
    }
  }

  /**
   * Delete note
   */
  async deleteNote(studentId: string, noteId: string): Promise<void> {
    try {
      await apiService.delete(`/students/${studentId}/notes/${noteId}`);
    } catch (error) {
      console.error('Delete note error:', error);
      throw error;
    }
  }
}

export const studentService = new StudentService();
export default studentService;
