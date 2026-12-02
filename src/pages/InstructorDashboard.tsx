import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Users,
  DollarSign,
  TrendingUp,
  Star,
  Clock,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Eye,
  Edit,
  Plus,
  Download,
  Filter,
  Search,
  Calendar,
  BarChart3,
  PieChart,
  Award,
  Bell,
  FileText,
  Video,
  Settings,
  Upload,
  Share2,
  Target,
  Zap,
  Heart,
  ThumbsUp,
  MessageCircle,
  ArrowUp,
  ArrowDown,
  Minus,
} from 'lucide-react';
import { Button, Card, CardHeader, CardBody, Badge, Avatar, Progress, Spinner, Alert, Tabs } from '../components/ui';
import { useAuth } from '../hooks';
import { formatCurrency, formatNumber, formatDate } from '../utils/format';
import { calculatePercentageChange, cn } from '../utils/helpers';

interface CourseStats {
  id: string;
  title: string;
  thumbnail: string;
  status: 'published' | 'draft' | 'pending';
  enrollments: number;
  activeStudents: number;
  completionRate: number;
  averageProgress: number;
  rating: number;
  reviews: number;
  revenue: number;
  lastUpdated: Date;
  performance: {
    views: number;
    engagement: number;
    dropoffRate: number;
  };
}

interface StudentActivity {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  courseId: string;
  courseName: string;
  activityType: 'enrollment' | 'completion' | 'question' | 'review' | 'submission';
  timestamp: Date;
  details?: string;
  score?: number;
  needsAttention?: boolean;
}

interface RevenueData {
  total: number;
  thisMonth: number;
  lastMonth: number;
  change: number;
  bySource: {
    enrollments: number;
    subscriptions: number;
    certifications: number;
  };
  history: Array<{
    month: string;
    amount: number;
  }>;
}

interface DashboardMetrics {
  totalCourses: number;
  activeCourses: number;
  totalStudents: number;
  activeStudents: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageRating: number;
  totalReviews: number;
  pendingQuestions: number;
  pendingAssignments: number;
}

export const InstructorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'students' | 'analytics' | 'revenue'>('overview');

  // Data
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [courses, setCourses] = useState<CourseStats[]>([]);
  const [recentActivity, setRecentActivity] = useState<StudentActivity[]>([]);
  const [revenue, setRevenue] = useState<RevenueData | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  useEffect(() => {
    loadDashboardData();
  }, [selectedTimeRange]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock data
      const mockMetrics: DashboardMetrics = {
        totalCourses: 12,
        activeCourses: 8,
        totalStudents: 2847,
        activeStudents: 1923,
        totalRevenue: 142750,
        monthlyRevenue: 18940,
        averageRating: 4.7,
        totalReviews: 1456,
        pendingQuestions: 23,
        pendingAssignments: 47,
      };

      const mockCourses: CourseStats[] = [
        {
          id: 'course-1',
          title: 'Complete Web Development Bootcamp',
          thumbnail: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?w=400',
          status: 'published',
          enrollments: 1247,
          activeStudents: 892,
          completionRate: 68,
          averageProgress: 54,
          rating: 4.8,
          reviews: 456,
          revenue: 62350,
          lastUpdated: new Date(2026, 10, 15),
          performance: {
            views: 8934,
            engagement: 82,
            dropoffRate: 15,
          },
        },
        {
          id: 'course-2',
          title: 'Advanced React Patterns',
          thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
          status: 'published',
          enrollments: 823,
          activeStudents: 645,
          completionRate: 72,
          averageProgress: 61,
          rating: 4.9,
          reviews: 312,
          revenue: 41150,
          lastUpdated: new Date(2026, 10, 20),
          performance: {
            views: 5623,
            engagement: 88,
            dropoffRate: 12,
          },
        },
        {
          id: 'course-3',
          title: 'Node.js Microservices Architecture',
          thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400',
          status: 'published',
          enrollments: 456,
          activeStudents: 298,
          completionRate: 65,
          averageProgress: 48,
          rating: 4.6,
          reviews: 198,
          revenue: 22800,
          lastUpdated: new Date(2026, 10, 10),
          performance: {
            views: 3421,
            engagement: 76,
            dropoffRate: 18,
          },
        },
        {
          id: 'course-4',
          title: 'TypeScript Fundamentals',
          thumbnail: 'https://images.unsplash.com/photo-1555952494-efd681c7e3f9?w=400',
          status: 'published',
          enrollments: 321,
          activeStudents: 88,
          completionRate: 45,
          averageProgress: 32,
          rating: 4.5,
          reviews: 90,
          revenue: 16050,
          lastUpdated: new Date(2026, 9, 25),
          performance: {
            views: 2134,
            engagement: 68,
            dropoffRate: 25,
          },
        },
        {
          id: 'course-5',
          title: 'GraphQL with Apollo',
          thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
          status: 'draft',
          enrollments: 0,
          activeStudents: 0,
          completionRate: 0,
          averageProgress: 0,
          rating: 0,
          reviews: 0,
          revenue: 0,
          lastUpdated: new Date(2026, 11, 1),
          performance: {
            views: 0,
            engagement: 0,
            dropoffRate: 0,
          },
        },
      ];

      const mockActivity: StudentActivity[] = [
        {
          id: 'activity-1',
          studentId: 'student-1',
          studentName: 'Sarah Johnson',
          studentAvatar: 'https://i.pravatar.cc/150?img=1',
          courseId: 'course-1',
          courseName: 'Complete Web Development Bootcamp',
          activityType: 'question',
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
          details: 'Need help with React hooks implementation',
          needsAttention: true,
        },
        {
          id: 'activity-2',
          studentId: 'student-2',
          studentName: 'Michael Chen',
          studentAvatar: 'https://i.pravatar.cc/150?img=2',
          courseId: 'course-2',
          courseName: 'Advanced React Patterns',
          activityType: 'completion',
          timestamp: new Date(Date.now() - 1000 * 60 * 45),
          details: 'Completed the course with 95% score',
          score: 95,
        },
        {
          id: 'activity-3',
          studentId: 'student-3',
          studentName: 'Emily Davis',
          studentAvatar: 'https://i.pravatar.cc/150?img=3',
          courseId: 'course-1',
          courseName: 'Complete Web Development Bootcamp',
          activityType: 'review',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
          details: 'Left a 5-star review',
          score: 5,
        },
        {
          id: 'activity-4',
          studentId: 'student-4',
          studentName: 'David Wilson',
          studentAvatar: 'https://i.pravatar.cc/150?img=4',
          courseId: 'course-3',
          courseName: 'Node.js Microservices Architecture',
          activityType: 'submission',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
          details: 'Submitted final project',
          needsAttention: true,
        },
        {
          id: 'activity-5',
          studentId: 'student-5',
          studentName: 'Lisa Anderson',
          studentAvatar: 'https://i.pravatar.cc/150?img=5',
          courseId: 'course-2',
          courseName: 'Advanced React Patterns',
          activityType: 'enrollment',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
          details: 'Enrolled in the course',
        },
      ];

      const mockRevenue: RevenueData = {
        total: 142750,
        thisMonth: 18940,
        lastMonth: 16230,
        change: 16.7,
        bySource: {
          enrollments: 115000,
          subscriptions: 22500,
          certifications: 5250,
        },
        history: [
          { month: 'Jun', amount: 12500 },
          { month: 'Jul', amount: 14200 },
          { month: 'Aug', amount: 15800 },
          { month: 'Sep', amount: 16230 },
          { month: 'Oct', amount: 17890 },
          { month: 'Nov', amount: 18940 },
        ],
      };

      setMetrics(mockMetrics);
      setCourses(mockCourses);
      setRecentActivity(mockActivity);
      setRevenue(mockRevenue);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: StudentActivity['activityType']) => {
    switch (type) {
      case 'enrollment':
        return <Users className="w-4 h-4" />;
      case 'completion':
        return <CheckCircle className="w-4 h-4" />;
      case 'question':
        return <MessageCircle className="w-4 h-4" />;
      case 'review':
        return <Star className="w-4 h-4" />;
      case 'submission':
        return <FileText className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: StudentActivity['activityType']) => {
    switch (type) {
      case 'enrollment':
        return 'bg-blue-100 text-blue-600';
      case 'completion':
        return 'bg-green-100 text-green-600';
      case 'question':
        return 'bg-yellow-100 text-yellow-600';
      case 'review':
        return 'bg-purple-100 text-purple-600';
      case 'submission':
        return 'bg-orange-100 text-orange-600';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
        <span className="ml-3 text-lg">Loading dashboard...</span>
      </div>
    );
  }

  if (!metrics || !revenue) return null;

  const revenueChange = calculatePercentageChange(revenue.lastMonth, revenue.thisMonth);
  const studentsChange = calculatePercentageChange(2456, metrics.activeStudents);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.name}! Here's how your courses are performing.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button onClick={() => navigate('/courses/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Course
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatCurrency(revenue.thisMonth)}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      {revenueChange >= 0 ? (
                        <ArrowUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={cn(
                        'text-sm font-semibold',
                        revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {Math.abs(revenueChange)}%
                      </span>
                      <span className="text-sm text-gray-500">vs last month</span>
                    </div>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Students</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(metrics.activeStudents)}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      {studentsChange >= 0 ? (
                        <ArrowUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={cn(
                        'text-sm font-semibold',
                        studentsChange >= 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {Math.abs(studentsChange)}%
                      </span>
                      <span className="text-sm text-gray-500">growth</span>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Average Rating</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {metrics.averageRating.toFixed(1)}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-500">
                        from {formatNumber(metrics.totalReviews)} reviews
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Courses</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {metrics.activeCourses}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-sm text-gray-500">
                        of {metrics.totalCourses} total courses
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <BookOpen className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Pending Actions Alert */}
        {(metrics.pendingQuestions > 0 || metrics.pendingAssignments > 0) && (
          <Alert variant="warning" className="mb-6">
            <AlertCircle className="w-5 h-5" />
            <div className="flex-1">
              <p className="font-semibold">Action Required</p>
              <p className="text-sm">
                You have {metrics.pendingQuestions} pending questions and {metrics.pendingAssignments} assignments to review.
              </p>
            </div>
            <Button size="sm" variant="outline">
              Review Now
            </Button>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Performance */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Course Performance</h2>
                  <div className="flex gap-2">
                    <select
                      value={selectedTimeRange}
                      onChange={(e) => setSelectedTimeRange(e.target.value as any)}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                      <option value="1y">Last year</option>
                    </select>
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {courses.filter(c => c.status === 'published').map(course => (
                    <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                      <div className="flex gap-4">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-24 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                              <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  <span>{formatNumber(course.enrollments)} enrolled</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                  <span>{course.rating.toFixed(1)} ({course.reviews})</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  <span>{formatCurrency(course.revenue)}</span>
                                </div>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => navigate(`/courses/${course.id}/edit`)}>
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mt-3">
                            <div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Completion</span>
                                <span className="font-semibold">{course.completionRate}%</span>
                              </div>
                              <Progress value={course.completionRate} className="h-2" />
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Engagement</span>
                                <span className="font-semibold">{course.performance.engagement}%</span>
                              </div>
                              <Progress value={course.performance.engagement} className="h-2" />
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Active</span>
                                <span className="font-semibold">
                                  {Math.round((course.activeStudents / course.enrollments) * 100)}%
                                </span>
                              </div>
                              <Progress 
                                value={(course.activeStudents / course.enrollments) * 100} 
                                className="h-2" 
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {courses.filter(c => c.status === 'draft').length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <h3 className="font-semibold text-gray-700 mb-3">Draft Courses</h3>
                    <div className="space-y-2">
                      {courses.filter(c => c.status === 'draft').map(course => (
                        <div key={course.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <img
                              src={course.thumbnail}
                              alt={course.title}
                              className="w-16 h-10 object-cover rounded"
                            />
                            <div>
                              <p className="font-medium text-gray-900">{course.title}</p>
                              <p className="text-sm text-gray-500">
                                Last updated {formatDate(course.lastUpdated)}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => navigate(`/courses/${course.id}/edit`)}>
                              Continue Editing
                            </Button>
                            <Button size="sm">
                              Publish
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Revenue Analytics */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold">Revenue Analytics</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-6">
                  {/* Revenue Sources */}
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3">Revenue by Source</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600">Course Enrollments</p>
                        <p className="text-xl font-bold text-blue-600 mt-1">
                          {formatCurrency(revenue.bySource.enrollments)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {((revenue.bySource.enrollments / revenue.total) * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600">Subscriptions</p>
                        <p className="text-xl font-bold text-green-600 mt-1">
                          {formatCurrency(revenue.bySource.subscriptions)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {((revenue.bySource.subscriptions / revenue.total) * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-gray-600">Certifications</p>
                        <p className="text-xl font-bold text-purple-600 mt-1">
                          {formatCurrency(revenue.bySource.certifications)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {((revenue.bySource.certifications / revenue.total) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Revenue Trend */}
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3">Revenue Trend</h3>
                    <div className="h-48 flex items-end justify-between gap-2">
                      {revenue.history.map((item, index) => {
                        const maxAmount = Math.max(...revenue.history.map(h => h.amount));
                        const height = (item.amount / maxAmount) * 100;
                        return (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div
                              className="w-full bg-primary-500 rounded-t hover:bg-primary-600 transition-colors cursor-pointer"
                              style={{ height: `${height}%` }}
                              title={formatCurrency(item.amount)}
                            />
                            <span className="text-xs text-gray-600 mt-2">{item.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Recent Activity</h2>
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {recentActivity.map(activity => (
                    <div key={activity.id} className="flex gap-3">
                      <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0', getActivityColor(activity.activityType))}>
                        {getActivityIcon(activity.activityType)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm">{activity.studentName}</p>
                            <p className="text-sm text-gray-600 truncate">{activity.details}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(activity.timestamp, 'relative')}
                            </p>
                          </div>
                          {activity.needsAttention && (
                            <Badge variant="warning" size="sm">Action</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold">Quick Actions</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-2">
                  <Button variant="outline" fullWidth className="justify-start">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Course
                  </Button>
                  <Button variant="outline" fullWidth className="justify-start">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Content
                  </Button>
                  <Button variant="outline" fullWidth className="justify-start">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Answer Questions ({metrics.pendingQuestions})
                  </Button>
                  <Button variant="outline" fullWidth className="justify-start">
                    <FileText className="w-4 h-4 mr-2" />
                    Grade Assignments ({metrics.pendingAssignments})
                  </Button>
                  <Button variant="outline" fullWidth className="justify-start">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Analytics
                  </Button>
                  <Button variant="outline" fullWidth className="justify-start">
                    <Settings className="w-4 h-4 mr-2" />
                    Course Settings
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Performance Tips */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  Performance Tips
                </h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      Increase Engagement
                    </p>
                    <p className="text-xs text-blue-700">
                      Add interactive quizzes to boost student engagement by 25%
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-green-900 mb-1">
                      Update Content
                    </p>
                    <p className="text-xs text-green-700">
                      Courses updated recently see 40% more enrollments
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-900 mb-1">
                      Respond Quickly
                    </p>
                    <p className="text-xs text-purple-700">
                      Fast responses to questions improve ratings by 15%
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
