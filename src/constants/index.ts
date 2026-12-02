/**
 * Application Constants
 * Centralized constants used throughout the application
 */

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
export const API_TIMEOUT = 30000;

// Authentication
export const TOKEN_KEY = 'auth_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';
export const USER_DATA_KEY = 'user_data';
export const TOKEN_EXPIRY_BUFFER = 5 * 60 * 1000; // 5 minutes

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const ITEMS_PER_PAGE_OPTIONS = [10, 20, 50, 100];

// File Upload
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// Course
export const COURSE_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const;
export const COURSE_CATEGORIES = [
  'Development',
  'Business',
  'IT & Software',
  'Design',
  'Marketing',
  'Personal Development',
  'Photography',
  'Music',
  'Health & Fitness',
  'Teaching & Academics',
  'Language',
  'Lifestyle',
] as const;

export const COURSE_LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Chinese',
  'Japanese',
  'Portuguese',
  'Russian',
  'Italian',
  'Arabic',
] as const;

export const COURSE_STATUS = ['draft', 'published', 'archived'] as const;

// Lesson Types
export const LESSON_TYPES = ['video', 'article', 'quiz', 'assignment', 'live', 'resource'] as const;

// Assessment Types
export const ASSESSMENT_TYPES = ['quiz', 'exam', 'practice'] as const;
export const QUESTION_TYPES = ['multiple-choice', 'true-false', 'short-answer', 'essay', 'code', 'fill-blank'] as const;

// User Roles
export const USER_ROLES = ['student', 'instructor', 'admin', 'moderator'] as const;
export const USER_STATUS = ['active', 'inactive', 'suspended', 'pending', 'deleted'] as const;

// Enrollment Status
export const ENROLLMENT_STATUS = ['enrolled', 'active', 'completed', 'dropped', 'suspended', 'pending'] as const;

// Payment Methods
export const PAYMENT_METHODS = ['credit_card', 'debit_card', 'paypal', 'stripe', 'bank_transfer'] as const;

// Currency
export const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD'] as const;
export const DEFAULT_CURRENCY = 'USD';

// Date Formats
export const DATE_FORMAT = 'PP'; // e.g., Apr 29, 2023
export const DATE_TIME_FORMAT = 'PPp'; // e.g., Apr 29, 2023, 9:30 AM
export const TIME_FORMAT = 'p'; // e.g., 9:30 AM

// Validation
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;

// UI
export const TOAST_DURATION = 5000;
export const DEBOUNCE_DELAY = 300;
export const THROTTLE_DELAY = 1000;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH: 'auth-storage',
  COURSE: 'course-storage',
  UI: 'ui-storage',
  USER_PREFERENCES: 'user-preferences',
  RECENT_SEARCHES: 'recent-searches',
  CART: 'shopping-cart',
} as const;

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  COURSES: '/courses',
  COURSE_DETAIL: '/courses/:courseId',
  COURSE_LEARN: '/courses/:courseId/learn',
  MY_COURSES: '/courses/my-courses',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  MESSAGES: '/messages',
  NOTIFICATIONS: '/notifications',
  ADMIN: '/admin',
  INSTRUCTOR: '/instructor',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Validation error. Please check your input.',
  UNKNOWN_ERROR: 'An unknown error occurred.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  COURSE_CREATED: 'Course created successfully!',
  COURSE_UPDATED: 'Course updated successfully!',
  ENROLLMENT_SUCCESS: 'Enrolled successfully!',
  PAYMENT_SUCCESS: 'Payment completed successfully!',
} as const;

// Notification Types
export const NOTIFICATION_TYPES = [
  'course_update',
  'assignment_due',
  'quiz_available',
  'grade_released',
  'message_received',
  'announcement',
  'certificate_issued',
  'badge_earned',
  'course_completed',
  'enrollment_confirmed',
  'payment_received',
  'review_received',
] as const;

// Badge Rarity
export const BADGE_RARITY = ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const;

// Skill Levels
export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const;

// Achievement Types
export const ACHIEVEMENT_TYPES = [
  'course_completion',
  'skill_mastery',
  'assessment',
  'streak',
  'participation',
  'teaching',
] as const;

// Time Periods
export const TIME_PERIODS = ['7d', '30d', '90d', '1y'] as const;

// Sort Options
export const COURSE_SORT_OPTIONS = ['popularity', 'rating', 'newest', 'price-low', 'price-high'] as const;

// View Modes
export const VIEW_MODES = ['grid', 'list'] as const;

// Analytics Time Ranges
export const ANALYTICS_TIME_RANGES = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '1y', label: 'Last year' },
] as const;

// Grade Scales
export const GRADE_SCALE = {
  A: { min: 90, max: 100 },
  B: { min: 80, max: 89 },
  C: { min: 70, max: 79 },
  D: { min: 60, max: 69 },
  F: { min: 0, max: 59 },
} as const;

// GPA Scale
export const GPA_SCALE = {
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  F: 0.0,
} as const;

// Social Media Platforms
export const SOCIAL_PLATFORMS = [
  'linkedin',
  'twitter',
  'facebook',
  'instagram',
  'youtube',
  'github',
  'website',
] as const;

// Report Types
export const REPORT_TYPES = ['revenue', 'enrollments', 'performance', 'engagement', 'completion'] as const;

// Export Formats
export const EXPORT_FORMATS = ['csv', 'xlsx', 'pdf', 'json'] as const;

// Priority Levels
export const PRIORITY_LEVELS = ['low', 'medium', 'high', 'urgent'] as const;

// Status Colors
export const STATUS_COLORS = {
  active: 'green',
  inactive: 'gray',
  pending: 'yellow',
  completed: 'blue',
  failed: 'red',
  cancelled: 'orange',
} as const;

// Theme Colors
export const THEME_COLORS = {
  primary: '#3B82F6',
  secondary: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#06B6D4',
} as const;

// Breakpoints (Tailwind CSS)
export const BREAKPOINTS = {
  xs: '320px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// Z-Index Layers
export const Z_INDEX = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modal: 1040,
  popover: 1050,
  tooltip: 1060,
} as const;

// Animation Durations (ms)
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Regex Patterns
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  URL: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  CREDIT_CARD: /^\d{13,19}$/,
  CVV: /^\d{3,4}$/,
  ZIP_CODE: /^\d{5}(-\d{4})?$/,
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_DARK_MODE: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_MESSAGING: true,
  ENABLE_LIVE_SESSIONS: true,
  ENABLE_CERTIFICATES: true,
  ENABLE_BADGES: true,
  ENABLE_ANALYTICS: true,
  ENABLE_PAYMENTS: true,
  ENABLE_REVIEWS: true,
  ENABLE_DISCUSSIONS: true,
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  COURSES: {
    LIST: '/courses',
    DETAIL: '/courses/:id',
    CREATE: '/courses',
    UPDATE: '/courses/:id',
    DELETE: '/courses/:id',
    SEARCH: '/courses/search',
  },
  ENROLLMENTS: {
    LIST: '/enrollments',
    ENROLL: '/enrollments',
    DETAIL: '/enrollments/:id',
  },
  ASSESSMENTS: {
    LIST: '/assessments',
    DETAIL: '/assessments/:id',
    SUBMIT: '/assessments/:id/submit',
  },
  USERS: {
    PROFILE: '/users/:id',
    UPDATE: '/users/:id',
    PREFERENCES: '/users/:id/preferences',
  },
} as const;

// Local Storage Limits
export const STORAGE_LIMITS = {
  RECENT_SEARCHES: 10,
  RECENTLY_VIEWED: 10,
  BOOKMARKS: 100,
  CART_ITEMS: 50,
} as const;

// Rate Limits
export const RATE_LIMITS = {
  API_CALLS_PER_MINUTE: 60,
  LOGIN_ATTEMPTS: 5,
  PASSWORD_RESET_ATTEMPTS: 3,
  UPLOAD_ATTEMPTS: 10,
} as const;

// Session Timeouts (ms)
export const SESSION_TIMEOUTS = {
  IDLE_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  ABSOLUTE_TIMEOUT: 8 * 60 * 60 * 1000, // 8 hours
  WARNING_TIMEOUT: 5 * 60 * 1000, // 5 minutes before timeout
} as const;

// Cache Durations (ms)
export const CACHE_DURATIONS = {
  SHORT: 5 * 60 * 1000, // 5 minutes
  MEDIUM: 30 * 60 * 1000, // 30 minutes
  LONG: 24 * 60 * 60 * 1000, // 24 hours
} as const;

// Default Values
export const DEFAULTS = {
  AVATAR: '/default-avatar.png',
  COURSE_THUMBNAIL: '/default-course.jpg',
  PAGE_SIZE: 20,
  LANGUAGE: 'en',
  CURRENCY: 'USD',
  TIMEZONE: 'UTC',
  DATE_FORMAT: 'PP',
  TIME_FORMAT: 'p',
} as const;

// Minimum Requirements
export const MINIMUMS = {
  PASSWORD_LENGTH: 8,
  USERNAME_LENGTH: 3,
  COURSE_TITLE_LENGTH: 5,
  COURSE_DESCRIPTION_LENGTH: 50,
  REVIEW_LENGTH: 20,
  AGE: 13,
} as const;

// Maximum Limits
export const MAXIMUMS = {
  USERNAME_LENGTH: 20,
  COURSE_TITLE_LENGTH: 100,
  COURSE_DESCRIPTION_LENGTH: 2000,
  REVIEW_LENGTH: 1000,
  BIO_LENGTH: 500,
  FILE_SIZE: 100 * 1024 * 1024, // 100MB
  STUDENTS_PER_COURSE: 10000,
  COURSES_PER_INSTRUCTOR: 100,
} as const;

export default {
  API_BASE_URL,
  TOKEN_KEY,
  DEFAULT_PAGE_SIZE,
  COURSE_LEVELS,
  COURSE_CATEGORIES,
  USER_ROLES,
  ROUTES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  THEME_COLORS,
  BREAKPOINTS,
  FEATURE_FLAGS,
};
