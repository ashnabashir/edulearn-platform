import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';

// Pages
import Dashboard from './pages/Dashboard';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Placeholder components for routes
const LoginPage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">Login Page</h1></div> }));
const RegisterPage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">Register Page</h1></div> }));
const ProfilePage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">Profile Page</h1></div> }));
const SettingsPage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">Settings Page</h1></div> }));
const MessagesPage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">Messages Page</h1></div> }));
const NotFoundPage = React.lazy(() => Promise.resolve({ default: () => <div className="flex items-center justify-center min-h-screen"><h1 className="text-2xl">404 - Page Not Found</h1></div> }));

/**
 * Protected Route Component
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user && !requiredRole.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

/**
 * Main App Component
 */
function App() {
  const { checkAuth } = useAuthStore();
  const { theme, setTheme } = useUIStore();

  useEffect(() => {
    // Check authentication on app mount
    checkAuth();

    // Apply theme
    setTheme(theme);
  }, []);

  return (
    <BrowserRouter>
      <React.Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/student" element={<ProtectedRoute requiredRole={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute requiredRole={['admin']}><AdminDashboard /></ProtectedRoute>} />

          {/* Course Routes */}
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          <Route path="/courses/my-courses" element={<ProtectedRoute><div>My Courses</div></ProtectedRoute>} />

          {/* Profile & Settings */}
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
}

export default App;
