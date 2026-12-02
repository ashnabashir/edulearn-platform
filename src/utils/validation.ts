import { z } from 'zod';

/**
 * Validation Schemas and Utilities
 * Centralized validation using Zod
 */

// User validation schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  role: z.enum(['student', 'instructor', 'admin']),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms and conditions',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Profile validation schemas
export const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio must not exceed 500 characters').optional(),
  dateOfBirth: z.date().optional(),
  location: z.string().optional(),
  timezone: z.string().optional(),
  language: z.string().optional(),
});

// Course validation schemas
export const courseSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters').max(2000, 'Description must not exceed 2000 characters'),
  category: z.string().min(1, 'Category is required'),
  subcategory: z.string().optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  language: z.string().min(1, 'Language is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  currency: z.string().default('USD'),
  duration: z.number().min(1, 'Duration must be at least 1 hour'),
  maxStudents: z.number().optional(),
  prerequisites: z.array(z.string()).optional(),
  learningObjectives: z.array(z.string()).min(3, 'At least 3 learning objectives are required'),
  tags: z.array(z.string()).optional(),
  thumbnail: z.string().optional(),
  trailer: z.string().optional(),
  certificateEnabled: z.boolean().default(false),
  enrollmentType: z.enum(['open', 'approval', 'invitation']).default('open'),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export const updateCourseSchema = courseSchema.partial();

export const courseSectionSchema = z.object({
  title: z.string().min(3, 'Section title must be at least 3 characters').max(100, 'Section title must not exceed 100 characters'),
  description: z.string().max(500, 'Description must not exceed 500 characters').optional(),
  order: z.number().min(0, 'Order must be non-negative'),
});

export const lessonSchema = z.object({
  title: z.string().min(3, 'Lesson title must be at least 3 characters').max(100, 'Lesson title must not exceed 100 characters'),
  description: z.string().max(1000, 'Description must not exceed 1000 characters').optional(),
  type: z.enum(['video', 'article', 'quiz', 'assignment', 'live', 'resource']),
  content: z.any(),
  duration: z.number().min(1, 'Duration must be at least 1 minute'),
  order: z.number().min(0, 'Order must be non-negative'),
  isFree: z.boolean().default(false),
  isPreview: z.boolean().default(false),
});

// Assessment validation schemas
export const assessmentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  description: z.string().max(1000, 'Description must not exceed 1000 characters').optional(),
  type: z.enum(['quiz', 'exam', 'practice']),
  timeLimit: z.number().min(1, 'Time limit must be at least 1 minute').optional(),
  passingScore: z.number().min(0, 'Passing score must be non-negative').max(100, 'Passing score cannot exceed 100'),
  attemptsAllowed: z.number().min(1, 'At least 1 attempt must be allowed').optional(),
  shuffleQuestions: z.boolean().default(false),
  shuffleOptions: z.boolean().default(false),
  showCorrectAnswers: z.boolean().default(true),
  showScoreImmediately: z.boolean().default(true),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  instructions: z.string().optional(),
});

export const questionSchema = z.object({
  type: z.enum(['multiple-choice', 'true-false', 'short-answer', 'essay', 'code', 'fill-blank']),
  text: z.string().min(5, 'Question text must be at least 5 characters'),
  points: z.number().min(1, 'Points must be at least 1'),
  options: z.array(z.object({
    text: z.string().min(1, 'Option text is required'),
    isCorrect: z.boolean().default(false),
  })).optional(),
  correctAnswer: z.any().optional(),
  explanation: z.string().optional(),
  hints: z.array(z.string()).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  tags: z.array(z.string()).optional(),
});

export const assignmentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  instructions: z.string().optional(),
  dueDate: z.date(),
  points: z.number().min(1, 'Points must be at least 1'),
  submissionTypes: z.array(z.enum(['file', 'text', 'url', 'code'])).min(1, 'At least one submission type is required'),
  allowedFileTypes: z.array(z.string()).optional(),
  maxFileSize: z.number().optional(),
  rubric: z.any().optional(),
  peerReview: z.boolean().default(false),
  lateSubmissionAllowed: z.boolean().default(false),
  lateSubmissionPenalty: z.number().min(0).max(100).optional(),
});

// Submission validation schemas
export const submissionSchema = z.object({
  content: z.string().optional(),
  files: z.array(z.instanceof(File)).optional(),
  links: z.array(z.string().url('Invalid URL')).optional(),
}).refine((data) => data.content || (data.files && data.files.length > 0) || (data.links && data.links.length > 0), {
  message: 'At least one of content, files, or links must be provided',
});

// Review validation schemas
export const reviewSchema = z.object({
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  comment: z.string().min(20, 'Comment must be at least 20 characters').max(1000, 'Comment must not exceed 1000 characters'),
  wouldRecommend: z.boolean().default(true),
});

// Announcement validation schemas
export const announcementSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  content: z.string().min(20, 'Content must be at least 20 characters'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  sendEmail: z.boolean().default(false),
  publishDate: z.date().optional(),
  expiryDate: z.date().optional(),
});

// Discussion validation schemas
export const discussionSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title must not exceed 200 characters'),
  content: z.string().min(20, 'Content must be at least 20 characters'),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPinned: z.boolean().default(false),
  isLocked: z.boolean().default(false),
});

export const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(2000, 'Comment must not exceed 2000 characters'),
  parentId: z.string().optional(),
});

// Payment validation schemas
export const paymentSchema = z.object({
  amount: z.number().min(0, 'Amount must be non-negative'),
  currency: z.string().default('USD'),
  method: z.enum(['credit_card', 'debit_card', 'paypal', 'stripe', 'bank_transfer']),
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCVV: z.string().optional(),
  billingAddress: z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    country: z.string(),
    postalCode: z.string(),
  }).optional(),
});

export const couponSchema = z.object({
  code: z.string().min(3, 'Coupon code must be at least 3 characters').max(20, 'Coupon code must not exceed 20 characters').regex(/^[A-Z0-9]+$/, 'Coupon code must contain only uppercase letters and numbers'),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().min(0, 'Discount value must be non-negative'),
  minPurchaseAmount: z.number().min(0, 'Minimum purchase amount must be non-negative').optional(),
  maxUsage: z.number().min(1, 'Maximum usage must be at least 1').optional(),
  validFrom: z.date(),
  validUntil: z.date(),
  applicableCourses: z.array(z.string()).optional(),
}).refine((data) => data.validUntil > data.validFrom, {
  message: 'Valid until date must be after valid from date',
  path: ['validUntil'],
});

// Message validation schemas
export const messageSchema = z.object({
  recipientId: z.string().min(1, 'Recipient is required'),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(100, 'Subject must not exceed 100 characters'),
  body: z.string().min(1, 'Message body cannot be empty'),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
  attachments: z.array(z.string()).optional(),
});

// Instructor application validation schemas
export const instructorApplicationSchema = z.object({
  expertise: z.string().min(50, 'Expertise description must be at least 50 characters'),
  experience: z.string().min(50, 'Experience description must be at least 50 characters'),
  education: z.string().min(20, 'Education details must be at least 20 characters'),
  teachingStyle: z.string().min(50, 'Teaching style description must be at least 50 characters'),
  sampleWork: z.array(z.string()).optional(),
  socialProfiles: z.object({
    linkedin: z.string().url('Invalid LinkedIn URL').optional(),
    twitter: z.string().url('Invalid Twitter URL').optional(),
    website: z.string().url('Invalid website URL').optional(),
  }).optional(),
  whyTeach: z.string().min(100, 'Why teach explanation must be at least 100 characters'),
  agreementAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the instructor agreement',
  }),
});

// Certificate validation schemas
export const certificateSchema = z.object({
  templateId: z.string().min(1, 'Certificate template is required'),
  recipientName: z.string().min(2, 'Recipient name must be at least 2 characters'),
  courseName: z.string().min(5, 'Course name must be at least 5 characters'),
  completionDate: z.date(),
  grade: z.string().optional(),
  credentialId: z.string().optional(),
  verificationUrl: z.string().url('Invalid verification URL').optional(),
});

// Notification settings validation schemas
export const notificationSettingsSchema = z.object({
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(false),
  courseUpdates: z.boolean().default(true),
  newAssignments: z.boolean().default(true),
  gradeReleased: z.boolean().default(true),
  messages: z.boolean().default(true),
  announcements: z.boolean().default(true),
  discussionReplies: z.boolean().default(true),
  enrollmentConfirmations: z.boolean().default(true),
  certificateIssued: z.boolean().default(true),
  promotionalEmails: z.boolean().default(false),
  weeklyDigest: z.boolean().default(true),
});

// Badge validation schemas
export const badgeSchema = z.object({
  name: z.string().min(3, 'Badge name must be at least 3 characters').max(50, 'Badge name must not exceed 50 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(200, 'Description must not exceed 200 characters'),
  icon: z.string().url('Invalid icon URL'),
  criteria: z.string().min(20, 'Criteria must be at least 20 characters'),
  points: z.number().min(1, 'Points must be at least 1'),
  rarity: z.enum(['common', 'uncommon', 'rare', 'epic', 'legendary']).default('common'),
  category: z.string(),
});

// Learning path validation schemas
export const learningPathSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must not exceed 100 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters').max(1000, 'Description must not exceed 1000 characters'),
  courses: z.array(z.string()).min(2, 'Learning path must include at least 2 courses'),
  estimatedDuration: z.number().min(1, 'Estimated duration must be at least 1 hour'),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'mixed']),
  prerequisites: z.array(z.string()).optional(),
  skills: z.array(z.string()).min(1, 'At least 1 skill must be specified'),
  certificateAwarded: z.boolean().default(false),
});

// Search and filter validation schemas
export const courseFiltersSchema = z.object({
  categories: z.array(z.string()).optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  rating: z.number().min(1).max(5).optional(),
  language: z.string().optional(),
  duration: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  features: z.array(z.string()).optional(),
  sortBy: z.enum(['popularity', 'rating', 'newest', 'price-low', 'price-high']).optional(),
});

/**
 * Validation helper functions
 */

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

export const validateURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateDateRange = (startDate: Date, endDate: Date): boolean => {
  return endDate > startDate;
};

export const validateFileSize = (file: File, maxSizeInMB: number): boolean => {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.some((type) => {
    if (type.endsWith('/*')) {
      const baseType = type.split('/')[0];
      return file.type.startsWith(baseType);
    }
    return file.type === type;
  });
};

export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '');
};

export const validateCreditCard = (cardNumber: string): {
  isValid: boolean;
  type?: 'visa' | 'mastercard' | 'amex' | 'discover';
} => {
  const cleanNumber = cardNumber.replace(/\s/g, '');
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber[i]);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  const isValid = sum % 10 === 0;
  
  if (!isValid) {
    return { isValid: false };
  }
  
  // Determine card type
  if (/^4/.test(cleanNumber)) {
    return { isValid: true, type: 'visa' };
  } else if (/^5[1-5]/.test(cleanNumber)) {
    return { isValid: true, type: 'mastercard' };
  } else if (/^3[47]/.test(cleanNumber)) {
    return { isValid: true, type: 'amex' };
  } else if (/^6(?:011|5)/.test(cleanNumber)) {
    return { isValid: true, type: 'discover' };
  }
  
  return { isValid: true };
};

export const validateCouponCode = (code: string): boolean => {
  return /^[A-Z0-9]{3,20}$/.test(code);
};

export const validateSlug = (slug: string): boolean => {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
};

export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

export const validateUsername = (username: string): {
  isValid: boolean;
  error?: string;
} => {
  if (username.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters long' };
  }
  if (username.length > 20) {
    return { isValid: false, error: 'Username must not exceed 20 characters' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { isValid: false, error: 'Username can only contain letters, numbers, and underscores' };
  }
  if (/^\d/.test(username)) {
    return { isValid: false, error: 'Username cannot start with a number' };
  }
  
  return { isValid: true };
};

export const validateAge = (dateOfBirth: Date, minAge: number = 13): boolean => {
  const today = new Date();
  const age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    return age - 1 >= minAge;
  }
  
  return age >= minAge;
};
