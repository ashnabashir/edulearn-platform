import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  TrendingUp,
  Award,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart,
  Target,
  Star,
  MessageSquare,
  FileText,
  Video,
  Download,
  Plus,
  ArrowRight,
  RefreshCw,
  Bell,
  Settings,
  User,
  Search,
  Filter,
  ChevronRight,
  PlayCircle,
  PauseCircle,
  Edit,
  Trash2,
  Eye,
  Heart,
  Share2,
  Bookmark,
  TrendingDown,
  Activity,
  Zap,
  Gift,
  Trophy,
  Medal,
  Flame,
  Users,
  Globe,
  Lock,
  Unlock,
  Clipboard,
  PieChart,
  BarChart2,
  LineChart,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { courseService } from '../services/course.service';
import { enrollmentService } from '../services/enrollment.service';
import { assessmentService } from '../services/assessment.service';
import {
  Course,
  Enrollment,
  User as UserType,
  CourseProgress,
  Badge,
  Achievement,
  Assignment,
  Assessment,
  Certificate,
  LearningGoal,
  Skill,
  Notification,
} from '../types';
import {
  formatDate,
  formatPercentage,
  formatDuration,
  formatRelativeDate,
  formatCurrency,
  formatStudentCount,
  formatMinutesToHours,
  formatTimeAgo,
  formatRating,
} from '../utils/format';

/**
 * Student Dashboard Component
 * Comprehensive student learning dashboard with progress tracking, goals, and recommendations
 */
const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // State management
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'overview' | 'courses' | 'progress' | 'achievements'>('overview');

  // Enrollments and courses
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const [completedCourses, setCompletedCourses] = useState<Course[]>([]);
  const [progressData, setProgressData] = useState<Map<string, CourseProgress>>(new Map());

  // Learning data
  const [learningGoals, setLearningGoals] = useState<LearningGoal[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  // Upcoming items
  const [upcomingAssessments, setUpcomingAssessments] = useState<Assessment[]>([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState<Assignment[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Array<{
    id: string;
    type: 'assignment' | 'quiz' | 'exam' | 'project';
    title: string;
    courseName: string;
    courseId: string;
    dueDate: Date;
    status: 'pending' | 'submitted' | 'overdue' | 'graded';
    priority: 'low' | 'medium' | 'high';
  }>>([]);

  // Recommendations
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);

  // Activity and notifications
  const [recentActivity, setRecentActivity] = useState<Array<{
    id: string;
    type: 'lesson_completed' | 'assessment_passed' | 'certificate_earned' | 'badge_earned' | 'course_completed' | 'goal_achieved';
    title: string;
    description: string;
    timestamp: Date;
    metadata?: any;
  }>>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Statistics
  const [stats, setStats] = useState({
    totalCourses: 0,
    activeCourses: 0,
    completedCourses: 0,
    totalHoursSpent: 0,
    averageProgress: 0,
    certificatesEarned: 0,
    badgesEarned: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalPoints: 0,
    skillsAcquired: 0,
    assessmentsPassed: 0,
    averageScore: 0,
    completionRate: 0,
    studyTimeThisWeek: 0,
    studyTimeThisMonth: 0,
  });

  // Weekly study data for chart
  const [weeklyStudyData, setWeeklyStudyData] = useState<Array<{
    day: string;
    hours: number;
  }>>([]);

  // Course progress for chart
  const [courseProgressChart, setCourseProgressChart] = useState<Array<{
    course: string;
    progress: number;
    color: string;
  }>>([]);

  // UI state
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'name'>('recent');

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  /**
   * Fetch all dashboard data
   */
  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch enrollments
      const enrollmentsResponse = await enrollmentService.getUserEnrollments(user.id, 1, 50);
      setEnrollments(enrollmentsResponse.items);

      // Calculate statistics
      const totalCourses = enrollmentsResponse.items.length;
      const activeCourses = enrollmentsResponse.items.filter((e) => e.status === 'active').length;
      const completedCourses = enrollmentsResponse.items.filter((e) => e.status === 'completed').length;
      
      const totalHours = enrollmentsResponse.items.reduce((sum, e) => sum + (e.timeSpent || 0), 0);
      const totalMinutes = Math.floor(totalHours / 60);

      const avgProgress = totalCourses > 0
        ? enrollmentsResponse.items.reduce((sum, e) => sum + (e.progress || 0), 0) / totalCourses
        : 0;

      setStats({
        totalCourses,
        activeCourses,
        completedCourses,
        totalHoursSpent: totalMinutes,
        averageProgress: avgProgress,
        certificatesEarned: completedCourses,
        badgesEarned: 12,
        currentStreak: 7,
        longestStreak: 15,
        totalPoints: 2450,
        skillsAcquired: 18,
        assessmentsPassed: 45,
        averageScore: 87.5,
        completionRate: 68,
        studyTimeThisWeek: 12,
        studyTimeThisMonth: 48,
      });

      // Fetch course details for recent enrollments
      const recentEnrollments = enrollmentsResponse.items
        .filter((e) => e.status === 'active')
        .sort((a, b) => new Date(b.lastAccessedAt || 0).getTime() - new Date(a.lastAccessedAt || 0).getTime())
        .slice(0, 6);

      const coursesPromises = recentEnrollments.map((enrollment) =>
        courseService.getCourse(enrollment.courseId).catch(() => null)
      );
      const coursesData = await Promise.all(coursesPromises);
      setRecentCourses(coursesData.filter(Boolean) as Course[]);

      // Fetch progress for each recent course
      const progressPromises = recentEnrollments.map((enrollment) =>
        courseService.getCourseProgress(enrollment.courseId).catch(() => null)
      );
      const progressResults = await Promise.all(progressPromises);
      
      const progressMap = new Map<string, CourseProgress>();
      progressResults.forEach((progress, index) => {
        if (progress) {
          progressMap.set(recentEnrollments[index].courseId, progress);
        }
      });
      setProgressData(progressMap);

      // Fetch completed courses
      const completedEnrollments = enrollmentsResponse.items
        .filter((e) => e.status === 'completed')
        .slice(0, 10);
      
      const completedCoursesPromises = completedEnrollments.map((enrollment) =>
        courseService.getCourse(enrollment.courseId).catch(() => null)
      );
      const completedCoursesData = await Promise.all(completedCoursesPromises);
      setCompletedCourses(completedCoursesData.filter(Boolean) as Course[]);

      // Fetch recommended courses
      const recommended = await courseService.getRecommendedCourses(user.id, 8);
      setRecommendedCourses(recommended);

      // Mock learning goals (in real app, fetch from API)
      setLearningGoals([
        {
          id: '1',
          userId: user.id,
          title: 'Complete Machine Learning Path',
          description: 'Finish all courses in the ML specialization',
          targetDate: new Date('2027-03-01'),
          progress: 65,
          status: 'in_progress',
          milestones: [
            { title: 'Complete Python for ML', completed: true },
            { title: 'Complete Deep Learning Basics', completed: true },
            { title: 'Complete Neural Networks', completed: false },
            { title: 'Complete Capstone Project', completed: false },
          ],
          createdAt: new Date('2026-10-01'),
          updatedAt: new Date('2026-11-30'),
        },
        {
          id: '2',
          userId: user.id,
          title: 'Master React Development',
          description: 'Become proficient in React and related ecosystem',
          targetDate: new Date('2027-02-15'),
          progress: 80,
          status: 'in_progress',
          milestones: [
            { title: 'React Fundamentals', completed: true },
            { title: 'Advanced Hooks', completed: true },
            { title: 'State Management', completed: true },
            { title: 'Build Production App', completed: false },
          ],
          createdAt: new Date('2026-09-15'),
          updatedAt: new Date('2026-11-28'),
        },
        {
          id: '3',
          userId: user.id,
          title: 'Earn AWS Certification',
          description: 'Get AWS Solutions Architect certification',
          targetDate: new Date('2027-04-01'),
          progress: 40,
          status: 'in_progress',
          milestones: [
            { title: 'Complete AWS Fundamentals', completed: true },
            { title: 'Study EC2 and S3', completed: true },
            { title: 'Practice with Labs', completed: false },
            { title: 'Take Practice Exams', completed: false },
            { title: 'Schedule Certification', completed: false },
          ],
          createdAt: new Date('2026-11-01'),
          updatedAt: new Date('2026-11-29'),
        },
      ]);

      // Mock skills data
      setSkills([
        { id: '1', name: 'JavaScript', level: 'advanced', progress: 90, endorsements: 15, category: 'Programming' },
        { id: '2', name: 'React', level: 'advanced', progress: 85, endorsements: 12, category: 'Frontend' },
        { id: '3', name: 'Python', level: 'intermediate', progress: 70, endorsements: 8, category: 'Programming' },
        { id: '4', name: 'Machine Learning', level: 'beginner', progress: 45, endorsements: 5, category: 'AI/ML' },
        { id: '5', name: 'TypeScript', level: 'intermediate', progress: 65, endorsements: 7, category: 'Programming' },
        { id: '6', name: 'Node.js', level: 'intermediate', progress: 60, endorsements: 6, category: 'Backend' },
        { id: '7', name: 'AWS', level: 'beginner', progress: 35, endorsements: 3, category: 'Cloud' },
        { id: '8', name: 'Docker', level: 'beginner', progress: 40, endorsements: 4, category: 'DevOps' },
      ]);

      // Mock badges data
      setBadges([
        { id: '1', name: 'Early Adopter', icon: '🚀', description: 'Joined in first month', earnedAt: new Date('2026-09-01'), rarity: 'rare' },
        { id: '2', name: 'Quick Learner', icon: '⚡', description: 'Completed 5 courses in 30 days', earnedAt: new Date('2026-10-15'), rarity: 'uncommon' },
        { id: '3', name: 'Streak Master', icon: '🔥', description: '30 day learning streak', earnedAt: new Date('2026-11-20'), rarity: 'epic' },
        { id: '4', name: 'Code Warrior', icon: '⚔️', description: 'Solved 100 coding challenges', earnedAt: new Date('2026-11-25'), rarity: 'rare' },
        { id: '5', name: 'Team Player', icon: '🤝', description: 'Helped 20 students', earnedAt: new Date('2026-11-28'), rarity: 'uncommon' },
        { id: '6', name: 'Perfect Score', icon: '💯', description: 'Got 100% on 5 assessments', earnedAt: new Date('2026-11-15'), rarity: 'legendary' },
      ]);

      // Mock achievements
      setAchievements([
        {
          id: '1',
          userId: user.id,
          type: 'course_completion',
          title: '5 Course Completions',
          description: 'Completed 5 courses successfully',
          earnedAt: new Date('2026-11-20'),
          progress: 100,
          icon: '🎓',
          points: 500,
        },
        {
          id: '2',
          userId: user.id,
          type: 'skill_mastery',
          title: 'JavaScript Master',
          description: 'Reached advanced level in JavaScript',
          earnedAt: new Date('2026-11-15'),
          progress: 100,
          icon: '⭐',
          points: 300,
        },
        {
          id: '3',
          userId: user.id,
          type: 'assessment',
          title: 'Perfect Scores',
          description: 'Achieved 100% on 3 assessments',
          earnedAt: new Date('2026-11-10'),
          progress: 100,
          icon: '💯',
          points: 400,
        },
      ]);

      // Mock certificates
      setCertificates([
        {
          id: '1',
          userId: user.id,
          courseId: '1',
          courseName: 'Advanced React Development',
          issuedAt: new Date('2026-11-20'),
          credentialId: 'CERT-2026-AR-001234',
          verificationUrl: 'https://edulearn.com/verify/CERT-2026-AR-001234',
        },
        {
          id: '2',
          userId: user.id,
          courseId: '2',
          courseName: 'JavaScript Fundamentals',
          issuedAt: new Date('2026-10-15'),
          credentialId: 'CERT-2026-JF-005678',
          verificationUrl: 'https://edulearn.com/verify/CERT-2026-JF-005678',
        },
      ]);

      // Mock upcoming deadlines
      setUpcomingDeadlines([
        {
          id: '1',
          type: 'assignment',
          title: 'Build React Component Library',
          courseName: 'Advanced React Development',
          courseId: '1',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          status: 'pending',
          priority: 'high',
        },
        {
          id: '2',
          type: 'quiz',
          title: 'Module 5 Quiz: Algorithms',
          courseName: 'Data Structures & Algorithms',
          courseId: '2',
          dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          status: 'pending',
          priority: 'medium',
        },
        {
          id: '3',
          type: 'exam',
          title: 'Final Examination',
          courseName: 'Python for Data Science',
          courseId: '3',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: 'pending',
          priority: 'high',
        },
        {
          id: '4',
          type: 'project',
          title: 'Capstone Project Submission',
          courseName: 'Machine Learning Basics',
          courseId: '4',
          dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          status: 'pending',
          priority: 'high',
        },
        {
          id: '5',
          type: 'assignment',
          title: 'Database Design Project',
          courseName: 'SQL and Database Design',
          courseId: '5',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          status: 'submitted',
          priority: 'medium',
        },
      ]);

      // Mock recent activity
      setRecentActivity([
        {
          id: '1',
          type: 'lesson_completed',
          title: 'Introduction to Hooks',
          description: 'Completed lesson in Advanced React Development',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
          id: '2',
          type: 'assessment_passed',
          title: 'JavaScript Fundamentals Quiz',
          description: 'Scored 95% on quiz',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        },
        {
          id: '3',
          type: 'badge_earned',
          title: 'Earned "Quick Learner" Badge',
          description: 'Completed 5 courses in 30 days',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
        {
          id: '4',
          type: 'certificate_earned',
          title: 'Course Completion Certificate',
          description: 'Advanced React Development',
          timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
        },
        {
          id: '5',
          type: 'course_completed',
          title: 'Completed "JavaScript Fundamentals"',
          description: 'Successfully finished all modules',
          timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000),
        },
      ]);

      // Mock weekly study data for chart
      setWeeklyStudyData([
        { day: 'Mon', hours: 2.5 },
        { day: 'Tue', hours: 1.8 },
        { day: 'Wed', hours: 3.2 },
        { day: 'Thu', hours: 2.1 },
        { day: 'Fri', hours: 1.5 },
        { day: 'Sat', hours: 4.0 },
        { day: 'Sun', hours: 2.4 },
      ]);

      // Mock course progress chart data
      setCourseProgressChart([
        { course: 'React', progress: 85, color: '#3B82F6' },
        { course: 'Python', progress: 70, color: '#10B981' },
        { course: 'ML', progress: 45, color: '#8B5CF6' },
        { course: 'AWS', progress: 35, color: '#F59E0B' },
        { course: 'Docker', progress: 40, color: '#EC4899' },
      ]);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Refresh dashboard data
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  /**
   * Get priority badge color
   */
  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800',
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      submitted: 'bg-blue-100 text-blue-800',
      overdue: 'bg-red-100 text-red-800',
      graded: 'bg-green-100 text-green-800',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  /**
   * Get skill level color
   */
  const getSkillLevelColor = (level: string) => {
    const colors = {
      beginner: 'bg-blue-100 text-blue-800',
      intermediate: 'bg-purple-100 text-purple-800',
      advanced: 'bg-green-100 text-green-800',
      expert: 'bg-orange-100 text-orange-800',
    };
    return colors[level as keyof typeof colors] || colors.beginner;
  };

  /**
   * Calculate days until deadline
   */
  const getDaysUntilDeadline = (dueDate: Date): number => {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  /**
   * Filter and sort enrollments
   */
  const getFilteredEnrollments = () => {
    let filtered = enrollments;

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((e) => e.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((e) =>
        e.courseTitle?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => 
          new Date(b.lastAccessedAt || 0).getTime() - new Date(a.lastAccessedAt || 0).getTime()
        );
        break;
      case 'progress':
        filtered.sort((a, b) => (b.progress || 0) - (a.progress || 0));
        break;
      case 'name':
        filtered.sort((a, b) => (a.courseTitle || '').localeCompare(b.courseTitle || ''));
        break;
    }

    return filtered;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.firstName}! 👋
              </h1>
              <p className="text-gray-600 mt-2">
                Here's your learning progress and upcoming activities
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="relative p-2 hover:bg-gray-100 rounded-lg transition">
                <Bell className="w-6 h-6 text-gray-600" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              
              <Link
                to="/settings"
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <Settings className="w-6 h-6 text-gray-600" />
              </Link>
            </div>
          </div>

          {/* View Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex gap-8">
              {[
                { id: 'overview', label: 'Overview', icon: <BarChart className="w-5 h-5" /> },
                { id: 'courses', label: 'My Courses', icon: <BookOpen className="w-5 h-5" /> },
                { id: 'progress', label: 'Progress', icon: <TrendingUp className="w-5 h-5" /> },
                { id: 'achievements', label: 'Achievements', icon: <Award className="w-5 h-5" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveView(tab.id as any)}
                  className={`flex items-center gap-2 pb-4 px-2 font-medium transition ${
                    activeView === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Overview Tab */}
        {activeView === 'overview' && (
          <div className="space-y-6">
            {/* Key Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.activeCourses}</h3>
                <p className="text-gray-600 text-sm mt-1">Active Courses</p>
                <p className="text-xs text-gray-500 mt-2">
                  {stats.completedCourses} completed
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-green-600">
                    {formatPercentage(stats.averageProgress)}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {formatPercentage(stats.averageProgress)}
                </h3>
                <p className="text-gray-600 text-sm mt-1">Average Progress</p>
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.averageProgress}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Clock className="w-6 h-6 text-purple-600" />
                  </div>
                  <Activity className="w-5 h-5 text-purple-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {stats.totalHoursSpent}h
                </h3>
                <p className="text-gray-600 text-sm mt-1">Hours Spent Learning</p>
                <p className="text-xs text-gray-500 mt-2">
                  {stats.studyTimeThisWeek}h this week
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <Award className="w-6 h-6 text-yellow-600" />
                  </div>
                  <Trophy className="w-5 h-5 text-yellow-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {stats.certificatesEarned}
                </h3>
                <p className="text-gray-600 text-sm mt-1">Certificates Earned</p>
                <p className="text-xs text-gray-500 mt-2">
                  {stats.badgesEarned} badges
                </p>
              </div>
            </div>

            {/* Learning Streak */}
            <div className="bg-gradient-to-br from-orange-500 to-pink-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Flame className="w-8 h-8" />
                    <h3 className="text-3xl font-bold">{stats.currentStreak} Days</h3>
                  </div>
                  <p className="text-sm opacity-90 mb-4">
                    You're on fire! Keep learning to maintain your streak
                  </p>
                  <p className="text-xs opacity-75">
                    Longest streak: {stats.longestStreak} days
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold mb-2">{stats.totalPoints}</div>
                  <p className="text-sm opacity-90">Total Points</p>
                </div>
              </div>
              
              <div className="mt-6">
                <div className="flex gap-1">
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 h-3 rounded ${
                        i < stats.currentStreak ? 'bg-white' : 'bg-white/30'
                      }`}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs opacity-75">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Continue Learning */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Continue Learning</h2>
                    <Link
                      to="/courses/my-courses"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      View All
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {recentCourses.slice(0, 3).map((course) => {
                      const progress = progressData.get(course.id);
                      const enrollment = enrollments.find((e) => e.courseId === course.id);

                      return (
                        <div
                          key={course.id}
                          className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition cursor-pointer"
                          onClick={() => navigate(`/courses/${course.id}/learn`)}
                        >
                          <div className="flex gap-4">
                            <img
                              src={course.thumbnail || '/placeholder-course.jpg'}
                              alt={course.title}
                              className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 mb-1 truncate">
                                {course.title}
                              </h3>
                              <p className="text-sm text-gray-600 mb-3">
                                {course.instructor?.name || 'Instructor'}
                              </p>

                              <div className="mb-2">
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium text-gray-900">
                                    {formatPercentage(progress?.percentageComplete || 0)}
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                    style={{ width: `${progress?.percentageComplete || 0}%` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">
                                  {progress?.lessonsCompleted || 0} of {progress?.totalLessons || 0} lessons
                                </span>
                                <button className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition">
                                  Continue
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Upcoming Deadlines */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Upcoming Deadlines</h2>
                    <Link
                      to="/calendar"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      View Calendar
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {upcomingDeadlines.slice(0, 5).map((deadline) => {
                      const daysUntil = getDaysUntilDeadline(deadline.dueDate);
                      const isOverdue = daysUntil < 0;
                      const isDueSoon = daysUntil <= 2 && daysUntil >= 0;

                      return (
                        <div
                          key={deadline.id}
                          className={`border rounded-lg p-4 hover:border-blue-500 transition ${
                            isOverdue ? 'border-red-300 bg-red-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(deadline.priority)}`}>
                                  {deadline.type.toUpperCase()}
                                </span>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(deadline.status)}`}>
                                  {deadline.status}
                                </span>
                                {isDueSoon && (
                                  <span className="px-2 py-1 rounded text-xs font-medium bg-orange-100 text-orange-800">
                                    DUE SOON
                                  </span>
                                )}
                              </div>
                              <h3 className="font-semibold text-gray-900 mb-1">{deadline.title}</h3>
                              <p className="text-sm text-gray-600 mb-2">{deadline.courseName}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1 text-gray-600">
                                  <Calendar className="w-4 h-4" />
                                  <span>{formatDate(deadline.dueDate, 'PP')}</span>
                                </div>
                                <span className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                                  {isOverdue
                                    ? `${Math.abs(daysUntil)} days overdue`
                                    : daysUntil === 0
                                    ? 'Due today'
                                    : `${daysUntil} days left`}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => navigate(`/courses/${deadline.courseId}/assessments`)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition"
                            >
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Learning Goals */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Learning Goals</h2>
                    <button
                      onClick={() => setShowGoalModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Add Goal
                    </button>
                  </div>

                  <div className="space-y-4">
                    {learningGoals.map((goal) => (
                      <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{goal.title}</h3>
                            <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Target className="w-4 h-4" />
                                <span>Target: {formatDate(goal.targetDate, 'PP')}</span>
                              </div>
                              <span>•</span>
                              <span>{goal.milestones.filter((m) => m.completed).length}/{goal.milestones.length} milestones</span>
                            </div>
                          </div>
                          <button className="p-1 hover:bg-gray-100 rounded">
                            <Edit className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>

                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Progress</span>
                            <span className="font-medium text-gray-900">{goal.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full transition-all"
                              style={{ width: `${goal.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {goal.milestones.map((milestone, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              {milestone.completed ? (
                                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                              ) : (
                                <div className="w-4 h-4 border-2 border-gray-300 rounded flex-shrink-0"></div>
                              )}
                              <span className={milestone.completed ? 'text-gray-600 line-through' : 'text-gray-900'}>
                                {milestone.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Courses */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Recommended for You</h2>
                    <Link
                      to="/courses"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      Explore More
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendedCourses.slice(0, 4).map((course) => (
                      <Link
                        key={course.id}
                        to={`/courses/${course.id}`}
                        className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 transition"
                      >
                        <img
                          src={course.thumbnail || '/placeholder-course.jpg'}
                          alt={course.title}
                          className="w-full h-32 object-cover"
                        />
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 h-12">
                            {course.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {course.instructor?.name || 'Instructor'}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm font-medium">{course.rating?.toFixed(1) || '0.0'}</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              {course.price === 0 ? 'Free' : formatCurrency(course.price)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Recent Activity */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>

                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex gap-3 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                        <div className="flex-shrink-0">
                          {activity.type === 'lesson_completed' && <CheckCircle className="w-5 h-5 text-green-600" />}
                          {activity.type === 'assessment_passed' && <Award className="w-5 h-5 text-blue-600" />}
                          {activity.type === 'badge_earned' && <Trophy className="w-5 h-5 text-yellow-600" />}
                          {activity.type === 'certificate_earned' && <Medal className="w-5 h-5 text-purple-600" />}
                          {activity.type === 'course_completed' && <Star className="w-5 h-5 text-orange-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                          <p className="text-xs text-gray-600 mt-1 truncate">{activity.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(activity.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills Progress */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Skills</h2>
                    <Link to="/profile/skills" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View All
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {skills.slice(0, 5).map((skill) => (
                      <div key={skill.id}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">{skill.name}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getSkillLevelColor(skill.level)}`}>
                              {skill.level}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{skill.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${skill.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Badges */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Badges</h2>
                    <Link to="/profile/badges" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View All
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {badges.slice(0, 6).map((badge) => (
                      <div
                        key={badge.id}
                        className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:border-blue-500 transition cursor-pointer"
                        title={badge.description}
                      >
                        <div className="text-3xl mb-2">{badge.icon}</div>
                        <p className="text-xs text-center text-gray-900 font-medium line-clamp-1">
                          {badge.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>

                  <div className="space-y-2">
                    <Link
                      to="/courses"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      <BookOpen className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-gray-900">Browse Courses</span>
                    </Link>

                    <Link
                      to="/messages"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      <MessageSquare className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-gray-900">Messages</span>
                    </Link>

                    <Link
                      to="/certificates"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      <Award className="w-5 h-5 text-yellow-600" />
                      <span className="text-sm font-medium text-gray-900">My Certificates</span>
                    </Link>

                    <Link
                      to="/profile"
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      <User className="w-5 h-5 text-purple-600" />
                      <span className="text-sm font-medium text-gray-900">Edit Profile</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {activeView === 'courses' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">My Courses</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Courses</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="progress">Progress</option>
                    <option value="name">Name</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getFilteredEnrollments().map((enrollment) => {
                  const course = recentCourses.find((c) => c.id === enrollment.courseId);
                  if (!course) return null;

                  const progress = progressData.get(course.id);

                  return (
                    <div
                      key={enrollment.id}
                      className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 transition cursor-pointer"
                      onClick={() => navigate(`/courses/${course.id}/learn`)}
                    >
                      <div className="relative">
                        <img
                          src={course.thumbnail || '/placeholder-course.jpg'}
                          alt={course.title}
                          className="w-full h-40 object-cover"
                        />
                        {enrollment.status === 'completed' && (
                          <div className="absolute top-3 right-3 p-2 bg-green-500 rounded-full">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 h-12">
                          {course.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          {course.instructor?.name || 'Instructor'}
                        </p>

                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Progress</span>
                            <span className="font-medium text-gray-900">
                              {formatPercentage(progress?.percentageComplete || 0)}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${progress?.percentageComplete || 0}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>{progress?.lessonsCompleted || 0}/{progress?.totalLessons || 0} lessons</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {enrollment.timeSpent ? formatMinutesToHours(enrollment.timeSpent) : '0m'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {getFilteredEnrollments().length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
                  <p className="text-gray-600 mb-6">
                    {searchQuery ? 'Try a different search term' : 'Start learning by enrolling in a course'}
                  </p>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <Plus className="w-5 h-5" />
                    Browse Courses
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Progress Tab - Placeholder */}
        {activeView === 'progress' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Learning Progress</h2>
            <div className="text-center py-12 text-gray-600">
              <BarChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p>Detailed progress analytics coming soon</p>
            </div>
          </div>
        )}

        {/* Achievements Tab - Placeholder */}
        {activeView === 'achievements' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Achievements & Badges</h2>
            <div className="text-center py-12 text-gray-600">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p>Achievements showcase coming soon</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
