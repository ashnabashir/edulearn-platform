import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  TrendingUp,
  Award,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart,
  PieChart,
  Activity,
  Target,
  Star,
  MessageSquare,
  FileText,
  Video,
  Download,
  Plus,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { courseService } from '../services/course.service';
import { enrollmentService } from '../services/enrollment.service';
import { authService } from '../services/auth.service';
import {
  Course,
  Enrollment,
  User,
  CourseProgress,
  Badge,
  Achievement,
} from '../types';
import { formatDate, formatPercentage, formatDuration } from '../utils/format';

/**
 * Dashboard Page Component
 * Main dashboard displaying user statistics, progress, and quick actions
 */
const Dashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const [progressData, setProgressData] = useState<CourseProgress[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Statistics state
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalHoursSpent: 0,
    averageProgress: 0,
    certificatesEarned: 0,
    badgesEarned: 0,
    currentStreak: 0,
  });

  // Activity state
  const [recentActivity, setRecentActivity] = useState<Array<{
    id: string;
    type: 'course_started' | 'lesson_completed' | 'assessment_passed' | 'badge_earned' | 'certificate_received';
    title: string;
    description: string;
    timestamp: Date;
    metadata?: any;
  }>>([]);

  // Upcoming deadlines state
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Array<{
    id: string;
    type: 'assignment' | 'quiz' | 'exam';
    title: string;
    courseName: string;
    dueDate: Date;
    status: 'pending' | 'submitted' | 'overdue';
  }>>([]);

  // Recommended courses state
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  /**
   * Fetch all dashboard data
   */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const currentUser = authService.getStoredUser();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }
      setUser(currentUser);

      // Fetch enrollments
      const enrollmentsResponse = await enrollmentService.getUserEnrollments(
        currentUser.id,
        1,
        50
      );
      setEnrollments(enrollmentsResponse.items);

      // Calculate statistics
      const totalCourses = enrollmentsResponse.items.length;
      const completedCourses = enrollmentsResponse.items.filter(
        (e) => e.status === 'completed'
      ).length;
      const inProgressCourses = enrollmentsResponse.items.filter(
        (e) => e.status === 'active'
      ).length;

      const totalHours = enrollmentsResponse.items.reduce(
        (sum, e) => sum + (e.timeSpent || 0),
        0
      );
      const totalMinutes = Math.floor(totalHours / 60);

      const avgProgress =
        totalCourses > 0
          ? enrollmentsResponse.items.reduce(
              (sum, e) => sum + (e.progress || 0),
              0
            ) / totalCourses
          : 0;

      setStats({
        totalCourses,
        completedCourses,
        inProgressCourses,
        totalHoursSpent: totalMinutes,
        averageProgress: avgProgress,
        certificatesEarned: completedCourses,
        badgesEarned: 0,
        currentStreak: 7,
      });

      // Fetch recent courses
      const recentEnrollments = enrollmentsResponse.items
        .sort(
          (a, b) =>
            new Date(b.lastAccessedAt || 0).getTime() -
            new Date(a.lastAccessedAt || 0).getTime()
        )
        .slice(0, 3);

      const coursesPromises = recentEnrollments.map((enrollment) =>
        courseService.getCourse(enrollment.courseId)
      );
      const coursesData = await Promise.all(coursesPromises);
      setRecentCourses(coursesData);

      // Fetch progress for each course
      const progressPromises = recentEnrollments.map((enrollment) =>
        courseService.getCourseProgress(enrollment.courseId)
      );
      const progressResults = await Promise.all(progressPromises);
      setProgressData(progressResults);

      // Fetch recommended courses
      const recommended = await courseService.getRecommendedCourses(
        currentUser.id,
        6
      );
      setRecommendedCourses(recommended);

      // Mock recent activity (in real app, fetch from API)
      setRecentActivity([
        {
          id: '1',
          type: 'lesson_completed',
          title: 'Introduction to React Hooks',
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
          type: 'course_started',
          title: 'Machine Learning Basics',
          description: 'Started new course',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
        {
          id: '4',
          type: 'badge_earned',
          title: 'Early Achiever',
          description: 'Completed 5 courses',
          timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
        },
      ]);

      // Mock upcoming deadlines (in real app, fetch from API)
      setUpcomingDeadlines([
        {
          id: '1',
          type: 'assignment',
          title: 'Build a React Component',
          courseName: 'Advanced React Development',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          status: 'pending',
        },
        {
          id: '2',
          type: 'quiz',
          title: 'Module 3 Assessment',
          courseName: 'Data Structures & Algorithms',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          status: 'pending',
        },
        {
          id: '3',
          type: 'exam',
          title: 'Final Examination',
          courseName: 'Introduction to Python',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: 'pending',
        },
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
   * Get activity icon based on type
   */
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'course_started':
        return <BookOpen className="w-5 h-5 text-blue-500" />;
      case 'lesson_completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'assessment_passed':
        return <Award className="w-5 h-5 text-yellow-500" />;
      case 'badge_earned':
        return <Star className="w-5 h-5 text-purple-500" />;
      case 'certificate_received':
        return <FileText className="w-5 h-5 text-indigo-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  /**
   * Get deadline status badge
   */
  const getDeadlineStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      submitted: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  /**
   * Calculate days until deadline
   */
  const getDaysUntilDeadline = (dueDate: Date): number => {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Error Loading Dashboard
          </h2>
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-gray-600 mt-2">
              Here's what's happening with your courses today
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
          >
            <RefreshCw
              className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {stats.totalCourses}
            </h3>
            <p className="text-gray-600 text-sm mt-1">Enrolled Courses</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Progress</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {formatPercentage(stats.averageProgress)}
            </h3>
            <p className="text-gray-600 text-sm mt-1">Average Progress</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Time</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {stats.totalHoursSpent}h
            </h3>
            <p className="text-gray-600 text-sm mt-1">Hours Spent Learning</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
              <span className="text-sm text-gray-500">Achievement</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {stats.certificatesEarned}
            </h3>
            <p className="text-gray-600 text-sm mt-1">Certificates Earned</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Continue Learning Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Continue Learning
                </h2>
                <Link
                  to="/courses/my-courses"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                >
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-4">
                {recentCourses.length > 0 ? (
                  recentCourses.map((course, index) => {
                    const progress = progressData[index];
                    const enrollment = enrollments.find(
                      (e) => e.courseId === course.id
                    );

                    return (
                      <div
                        key={course.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition"
                      >
                        <div className="flex gap-4">
                          <img
                            src={course.thumbnail || '/placeholder-course.jpg'}
                            alt={course.title}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {course.title}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              {course.instructor?.name || 'Instructor'}
                            </p>

                            {/* Progress Bar */}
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
                                  style={{
                                    width: `${progress?.percentageComplete || 0}%`,
                                  }}
                                ></div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                {progress?.lessonsCompleted || 0} of{' '}
                                {progress?.totalLessons || 0} lessons
                              </span>
                              <Link
                                to={`/courses/${course.id}/learn`}
                                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
                              >
                                Continue
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No courses in progress</p>
                    <Link
                      to="/courses"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block"
                    >
                      Browse Courses
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Upcoming Deadlines
                </h2>
                <Link
                  to="/calendar"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                >
                  View Calendar
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-3">
                {upcomingDeadlines.length > 0 ? (
                  upcomingDeadlines.map((deadline) => {
                    const daysUntil = getDaysUntilDeadline(deadline.dueDate);

                    return (
                      <div
                        key={deadline.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${getDeadlineStatusBadge(
                                  deadline.status
                                )}`}
                              >
                                {deadline.type.toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-500">
                                {daysUntil > 0
                                  ? `Due in ${daysUntil} days`
                                  : daysUntil === 0
                                  ? 'Due today'
                                  : 'Overdue'}
                              </span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {deadline.title}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {deadline.courseName}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Due: {formatDate(deadline.dueDate, 'PPp')}
                            </p>
                          </div>
                          <Calendar className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No upcoming deadlines</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recommended Courses */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Recommended for You
                </h2>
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
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {course.instructor?.name || 'Instructor'}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-medium">
                            {course.rating?.toFixed(1) || '0.0'}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-900">
                          ${course.price?.toFixed(2) || '0.00'}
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
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Recent Activity
              </h2>

              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 pb-4 border-b border-gray-200 last:border-0 last:pb-0"
                  >
                    <div className="flex-shrink-0">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(activity.timestamp, 'PP')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Learning Streak */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-white/20 rounded-lg">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{stats.currentStreak}</h3>
                  <p className="text-sm opacity-90">Day Streak</p>
                </div>
              </div>
              <p className="text-sm opacity-90 mb-4">
                You're on fire! Keep learning to maintain your streak.
              </p>
              <div className="flex gap-1">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-2 rounded ${
                      i < stats.currentStreak
                        ? 'bg-white'
                        : 'bg-white/30'
                    }`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>

              <div className="space-y-2">
                <Link
                  to="/courses"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-900">
                    Browse Courses
                  </span>
                </Link>

                <Link
                  to="/messages"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-900">
                    Messages
                  </span>
                </Link>

                <Link
                  to="/certificates"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <Award className="w-5 h-5 text-yellow-600" />
                  <span className="text-sm font-medium text-gray-900">
                    My Certificates
                  </span>
                </Link>

                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                >
                  <Users className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-gray-900">
                    Edit Profile
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
