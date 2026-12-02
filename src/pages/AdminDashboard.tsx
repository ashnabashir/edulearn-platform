import React, { useState, useEffect } from 'react';
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  UserPlus,
  FileText,
  Settings,
  Search,
  Filter,
  Download,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
  Mail,
  Bell,
  Shield,
  Database,
  Server,
  Zap,
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercentage, formatDate } from '../utils/format';

/**
 * Admin Dashboard Component
 * Comprehensive admin panel with analytics, user management, and system controls
 */
const AdminDashboard: React.FC = () => {
  // State for dashboard data
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCourses: 0,
    publishedCourses: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalEnrollments: 0,
    newEnrollments: 0,
    averageRating: 0,
    completionRate: 0,
  });
  
  const [metrics, setMetrics] = useState({
    userGrowth: 0,
    revenueGrowth: 0,
    enrollmentGrowth: 0,
    courseGrowth: 0,
  });
  
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [recentCourses, setRecentCourses] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [systemHealth, setSystemHealth] = useState({
    cpu: 45,
    memory: 62,
    disk: 38,
    network: 25,
    database: 'healthy',
    cache: 'healthy',
    storage: 'healthy',
  });
  
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses' | 'finance' | 'system'>('overview');

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  /**
   * Fetch dashboard data
   */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock data - in real app, fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStats({
        totalUsers: 125430,
        activeUsers: 89245,
        totalCourses: 3450,
        publishedCourses: 2890,
        totalRevenue: 2456890,
        monthlyRevenue: 234560,
        totalEnrollments: 456789,
        newEnrollments: 12345,
        averageRating: 4.6,
        completionRate: 68,
      });
      
      setMetrics({
        userGrowth: 12.5,
        revenueGrowth: 18.3,
        enrollmentGrowth: 15.7,
        courseGrowth: 8.4,
      });
      
      setRecentUsers([
        { id: '1', name: 'John Doe', email: 'john@example.com', role: 'student', status: 'active', joinedAt: new Date('2026-11-20') },
        { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'instructor', status: 'active', joinedAt: new Date('2026-11-19') },
        { id: '3', name: 'Bob Johnson', email: 'bob@example.com', role: 'student', status: 'pending', joinedAt: new Date('2026-11-18') },
        { id: '4', name: 'Alice Brown', email: 'alice@example.com', role: 'student', status: 'active', joinedAt: new Date('2026-11-17') },
        { id: '5', name: 'Charlie Wilson', email: 'charlie@example.com', role: 'instructor', status: 'active', joinedAt: new Date('2026-11-16') },
      ]);
      
      setRecentCourses([
        { id: '1', title: 'Advanced React Development', instructor: 'John Instructor', students: 1245, revenue: 24900, status: 'published', createdAt: new Date('2026-11-15') },
        { id: '2', title: 'Machine Learning Fundamentals', instructor: 'Jane Teacher', students: 2341, revenue: 46820, status: 'published', createdAt: new Date('2026-11-10') },
        { id: '3', title: 'Python for Data Science', instructor: 'Bob Educator', students: 3456, revenue: 69120, status: 'published', createdAt: new Date('2026-11-05') },
        { id: '4', title: 'Web Design Masterclass', instructor: 'Alice Designer', students: 1876, revenue: 37520, status: 'draft', createdAt: new Date('2026-11-01') },
      ]);
      
      setRecentTransactions([
        { id: '1', user: 'John Doe', course: 'Advanced React', amount: 99.99, status: 'completed', date: new Date('2026-11-30') },
        { id: '2', user: 'Jane Smith', course: 'Machine Learning', amount: 149.99, status: 'completed', date: new Date('2026-11-29') },
        { id: '3', user: 'Bob Johnson', course: 'Python Basics', amount: 79.99, status: 'pending', date: new Date('2026-11-28') },
        { id: '4', user: 'Alice Brown', course: 'Web Design', amount: 129.99, status: 'completed', date: new Date('2026-11-27') },
        { id: '5', user: 'Charlie Wilson', course: 'Data Structures', amount: 89.99, status: 'failed', date: new Date('2026-11-26') },
      ]);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      inactive: 'bg-gray-100 text-gray-800',
      completed: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800',
      published: 'bg-green-100 text-green-800',
      draft: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  /**
   * Render metric card
   */
  const renderMetricCard = (
    title: string,
    value: string | number,
    change: number,
    icon: React.ReactNode,
    iconBgColor: string
  ) => {
    const isPositive = change >= 0;
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 ${iconBgColor} rounded-lg`}>
            {icon}
          </div>
          <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            {Math.abs(change)}%
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
        <p className="text-gray-600 text-sm">{title}</p>
      </div>
    );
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your platform.</p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Time Range Selector */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
              
              <button
                onClick={fetchDashboardData}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                <RefreshCw className="w-5 h-5" />
                Refresh
              </button>
              
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                <Download className="w-5 h-5" />
                Export Report
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex gap-8">
              {[
                { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-5 h-5" /> },
                { id: 'users', label: 'Users', icon: <Users className="w-5 h-5" /> },
                { id: 'courses', label: 'Courses', icon: <BookOpen className="w-5 h-5" /> },
                { id: 'finance', label: 'Finance', icon: <DollarSign className="w-5 h-5" /> },
                { id: 'system', label: 'System', icon: <Server className="w-5 h-5" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 pb-4 px-2 font-medium transition ${
                    activeTab === tab.id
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
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {renderMetricCard(
                'Total Users',
                formatNumber(stats.totalUsers),
                metrics.userGrowth,
                <Users className="w-6 h-6 text-blue-600" />,
                'bg-blue-100'
              )}
              
              {renderMetricCard(
                'Total Revenue',
                formatCurrency(stats.totalRevenue),
                metrics.revenueGrowth,
                <DollarSign className="w-6 h-6 text-green-600" />,
                'bg-green-100'
              )}
              
              {renderMetricCard(
                'Total Enrollments',
                formatNumber(stats.totalEnrollments),
                metrics.enrollmentGrowth,
                <BookOpen className="w-6 h-6 text-purple-600" />,
                'bg-purple-100'
              )}
              
              {renderMetricCard(
                'Active Courses',
                formatNumber(stats.publishedCourses),
                metrics.courseGrowth,
                <Activity className="w-6 h-6 text-orange-600" />,
                'bg-orange-100'
              )}
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <UserPlus className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Active Users</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900">{formatNumber(stats.activeUsers)}</p>
                <p className="text-sm text-gray-600 mt-1">{formatPercentage((stats.activeUsers / stats.totalUsers) * 100)} of total</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Monthly Revenue</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.monthlyRevenue)}</p>
                <p className="text-sm text-gray-600 mt-1">This month's earnings</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Average Rating</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.averageRating.toFixed(1)}</p>
                <p className="text-sm text-gray-600 mt-1">Out of 5.0</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Completion Rate</h3>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.completionRate}%</p>
                <p className="text-sm text-gray-600 mt-1">Course completion</p>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Recent Users</h2>
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
                </div>
                
                <div className="space-y-4">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {user.name.split(' ').map((n: string) => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-600">{user.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">{formatDate(user.joinedAt, 'PP')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Courses */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Recent Courses</h2>
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
                </div>
                
                <div className="space-y-4">
                  {recentCourses.map((course) => (
                    <div key={course.id} className="pb-4 border-b border-gray-200 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{course.title}</p>
                          <p className="text-sm text-gray-600">by {course.instructor}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(course.status)}`}>
                          {course.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{formatNumber(course.students)} students</span>
                        <span>•</span>
                        <span>{formatCurrency(course.revenue)} revenue</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">User</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Course</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Amount</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm text-gray-900">{transaction.user}</td>
                        <td className="py-3 px-4 text-sm text-gray-900">{transaction.course}</td>
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">{formatCurrency(transaction.amount)}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                            {transaction.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{formatDate(transaction.date, 'PP')}</td>
                        <td className="py-3 px-4">
                          <button className="p-1 hover:bg-gray-100 rounded">
                            <Eye className="w-4 h-4 text-gray-600" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">User Management</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="w-5 h-5" />
                    Filter
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <UserPlus className="w-5 h-5" />
                    Add User
                  </button>
                </div>
              </div>
              
              <div className="text-center py-8 text-gray-600">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>User management interface</p>
              </div>
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Course Management</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search courses..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="w-5 h-5" />
                    Filter
                  </button>
                </div>
              </div>
              
              <div className="text-center py-8 text-gray-600">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Course management interface</p>
              </div>
            </div>
          </div>
        )}

        {/* Finance Tab */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Financial Overview</h2>
              <div className="text-center py-8 text-gray-600">
                <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Financial management interface</p>
              </div>
            </div>
          </div>
        )}

        {/* System Tab */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* System Health */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">System Health</h2>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">CPU Usage</span>
                      <span className="text-sm font-bold text-gray-900">{systemHealth.cpu}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${systemHealth.cpu}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Memory Usage</span>
                      <span className="text-sm font-bold text-gray-900">{systemHealth.memory}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${systemHealth.memory}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Disk Usage</span>
                      <span className="text-sm font-bold text-gray-900">{systemHealth.disk}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${systemHealth.disk}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Network Usage</span>
                      <span className="text-sm font-bold text-gray-900">{systemHealth.network}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-600 h-2 rounded-full"
                        style={{ width: `${systemHealth.network}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* System Status */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">System Status</h2>
                
                <div className="space-y-3">
                  {[
                    { name: 'Database', status: systemHealth.database, icon: <Database className="w-5 h-5" /> },
                    { name: 'Cache', status: systemHealth.cache, icon: <Zap className="w-5 h-5" /> },
                    { name: 'Storage', status: systemHealth.storage, icon: <Server className="w-5 h-5" /> },
                  ].map((service) => (
                    <div key={service.name} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="text-gray-600">{service.icon}</div>
                        <span className="font-medium text-gray-900">{service.name}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        service.status === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {service.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
