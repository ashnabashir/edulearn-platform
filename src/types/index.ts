// ==========================================
// USER & AUTHENTICATION TYPES
// ==========================================

export type UserRole = 'student' | 'instructor' | 'admin' | 'teaching_assistant';

export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending';

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  bio?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  address?: Address;
  enrolledCourses?: string[];
  completedCourses?: string[];
  certificates?: string[];
  badges?: Badge[];
  skills?: Skill[];
  preferences?: UserPreferences;
  socialLinks?: SocialLinks;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  twoFactorEnabled: boolean;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  github?: string;
  portfolio?: string;
  facebook?: string;
  instagram?: string;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  autoPlayVideos: boolean;
  showSubtitles: boolean;
  videoQuality: 'auto' | '360p' | '480p' | '720p' | '1080p';
}

// ==========================================
// COURSE TYPES
// ==========================================

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'all_levels';

export type CourseStatus = 'draft' | 'published' | 'archived' | 'coming_soon';

export type CourseFormat = 'video' | 'text' | 'interactive' | 'live' | 'hybrid';

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  thumbnail: string;
  coverImage: string;
  promoVideo?: string;
  instructorId: string;
  instructor: Instructor;
  coInstructors?: Instructor[];
  category: Category;
  subcategory?: Category;
  tags: string[];
  level: CourseLevel;
  language: string;
  subtitles: string[];
  duration: number; // in minutes
  format: CourseFormat;
  status: CourseStatus;
  price: number;
  discountPrice?: number;
  currency: string;
  isPaid: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isBestseller: boolean;
  enrollmentCount: number;
  completionCount: number;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  syllabus: CourseSyllabus;
  lessons: Lesson[];
  assessments: Assessment[];
  assignments: Assignment[];
  prerequisites: string[];
  learningOutcomes: string[];
  targetAudience: string[];
  requirements: string[];
  certificate: Certificate;
  resources: CourseResource[];
  faqs: FAQ[];
  announcements: Announcement[];
  discussions: Discussion[];
  maxStudents?: number;
  startDate?: string;
  endDate?: string;
  enrollmentDeadline?: string;
  refundPolicy: string;
  accessDuration: number; // in days, 0 = lifetime
  metadata: CourseMetadata;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface CourseSyllabus {
  sections: CourseSection[];
  totalLessons: number;
  totalDuration: number;
  totalQuizzes: number;
  totalAssignments: number;
}

export interface CourseSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
  duration: number;
  isLocked: boolean;
  unlockDate?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  sectionId: string;
  title: string;
  slug: string;
  description?: string;
  type: 'video' | 'text' | 'quiz' | 'assignment' | 'live_session' | 'download';
  content: LessonContent;
  order: number;
  duration: number;
  isPreview: boolean;
  isMandatory: boolean;
  resources: Resource[];
  notes: Note[];
  completionCriteria: CompletionCriteria;
  createdAt: string;
  updatedAt: string;
}

export interface LessonContent {
  videoUrl?: string;
  videoProvider?: 'youtube' | 'vimeo' | 'wistia' | 'self_hosted';
  textContent?: string;
  htmlContent?: string;
  slides?: string[];
  transcript?: string;
  captions?: Caption[];
}

export interface Caption {
  language: string;
  url: string;
}

export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'doc' | 'video' | 'audio' | 'image' | 'link' | 'zip';
  url: string;
  size?: number;
  downloadable: boolean;
}

export interface Note {
  id: string;
  userId: string;
  lessonId: string;
  content: string;
  timestamp?: number; // for video notes
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompletionCriteria {
  watchPercentage?: number;
  readTime?: number; // in seconds
  quizPassScore?: number;
  assignmentRequired?: boolean;
}

export interface CourseMetadata {
  viewCount: number;
  enrollmentThisMonth: number;
  completionRate: number;
  averageCompletionTime: number;
  studentSatisfaction: number;
  lastUpdated: string;
  updateFrequency: 'weekly' | 'monthly' | 'quarterly' | 'as_needed';
}

// ==========================================
// ENROLLMENT TYPES
// ==========================================

export type EnrollmentStatus = 'active' | 'completed' | 'dropped' | 'expired' | 'suspended';

export interface Enrollment {
  id: string;
  studentId: string;
  student: Student;
  courseId: string;
  course: Course;
  status: EnrollmentStatus;
  progress: number; // 0-100
  completedLessons: string[];
  currentLesson?: string;
  startDate: string;
  completionDate?: string;
  expiryDate?: string;
  lastAccessedAt: string;
  totalTimeSpent: number; // in minutes
  certificateId?: string;
  grade?: Grade;
  performance: PerformanceMetrics;
  notes: string;
  enrollmentSource: 'direct' | 'gift' | 'bulk' | 'scholarship';
  paymentStatus: 'paid' | 'pending' | 'refunded' | 'free';
  refundRequested: boolean;
  refundReason?: string;
}

export interface PerformanceMetrics {
  quizAverage: number;
  assignmentAverage: number;
  participationScore: number;
  attendanceRate: number;
  engagementScore: number;
  streakDays: number;
  lastActivityDate: string;
}

// ==========================================
// INSTRUCTOR TYPES
// ==========================================

export interface Instructor {
  id: string;
  userId: string;
  user: User;
  title: string;
  expertise: string[];
  biography: string;
  credentials: Credential[];
  experience: Experience[];
  education: Education[];
  coursesCreated: number;
  totalStudents: number;
  averageRating: number;
  reviewCount: number;
  earnings: InstructorEarnings;
  availability: Availability;
  teachingStyle: string[];
  languages: string[];
  timezone: string;
  verified: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialUrl?: string;
  verified: boolean;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  location?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
}

export interface InstructorEarnings {
  totalEarnings: number;
  currentMonthEarnings: number;
  pendingPayouts: number;
  paidOut: number;
  revenueShare: number; // percentage
  payoutSchedule: 'weekly' | 'biweekly' | 'monthly';
  paymentMethod: string;
}

export interface Availability {
  weeklySchedule: WeeklySchedule;
  timeZone: string;
  maxStudentsPerSession: number;
  bookingBuffer: number; // minutes
  cancellationPolicy: string;
}

export interface WeeklySchedule {
  monday: TimeSlot[];
  tuesday: TimeSlot[];
  wednesday: TimeSlot[];
  thursday: TimeSlot[];
  friday: TimeSlot[];
  saturday: TimeSlot[];
  sunday: TimeSlot[];
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

// ==========================================
// STUDENT TYPES
// ==========================================

export interface Student {
  id: string;
  userId: string;
  user: User;
  enrolledCourses: Enrollment[];
  wishlist: string[];
  cart: CartItem[];
  completedCourses: string[];
  certificates: Certificate[];
  achievements: Achievement[];
  learningGoals: LearningGoal[];
  learningPath: LearningPath[];
  progress: StudentProgress;
  performance: StudentPerformance;
  preferences: StudentPreferences;
  notifications: Notification[];
  activityLog: ActivityLog[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  courseId: string;
  course: Course;
  price: number;
  discountedPrice?: number;
  addedAt: string;
}

export interface LearningGoal {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  progress: number;
  courses: string[];
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;
}

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  courses: string[];
  currentCourse: string;
  progress: number;
  estimatedCompletion: string;
}

export interface StudentProgress {
  totalCoursesEnrolled: number;
  totalCoursesCompleted: number;
  totalLessonsCompleted: number;
  totalTimeSpent: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  weeklyActivity: WeeklyActivity[];
}

export interface WeeklyActivity {
  week: string;
  lessonsCompleted: number;
  timeSpent: number;
  quizzesAttempted: number;
  assignmentsSubmitted: number;
}

export interface StudentPerformance {
  overallGrade: number;
  quizAverage: number;
  assignmentAverage: number;
  participationScore: number;
  skillsAcquired: Skill[];
  strengths: string[];
  areasForImprovement: string[];
}

export interface StudentPreferences {
  learningPace: 'self_paced' | 'structured' | 'intensive';
  preferredContentType: ('video' | 'text' | 'interactive')[];
  studyTimeSlots: TimeSlot[];
  reminderSettings: ReminderSettings;
  goalSettings: GoalSettings;
}

export interface ReminderSettings {
  enabled: boolean;
  dailyReminder: boolean;
  reminderTime: string;
  weeklyGoalReminder: boolean;
  courseDeadlineReminder: boolean;
  newContentNotification: boolean;
}

export interface GoalSettings {
  dailyLearningMinutes: number;
  weeklyLearningMinutes: number;
  monthlyCoursesTarget: number;
  yearlyCoursesTarget: number;
}

// ==========================================
// ASSESSMENT TYPES
// ==========================================

export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'code' | 'matching' | 'fill_blank';

export type AssessmentType = 'quiz' | 'exam' | 'assignment' | 'project' | 'practice';

export interface Assessment {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description: string;
  type: AssessmentType;
  questions: Question[];
  totalPoints: number;
  passingScore: number;
  timeLimit?: number; // in minutes
  attempts: number; // -1 for unlimited
  randomizeQuestions: boolean;
  showAnswers: 'immediate' | 'after_submission' | 'never';
  allowReview: boolean;
  dueDate?: string;
  availableFrom?: string;
  availableUntil?: string;
  weight: number; // for final grade calculation
  instructions: string;
  resources: Resource[];
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  points: number;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  explanation?: string;
  hints?: string[];
  code?: CodeQuestion;
  media?: MediaAttachment[];
  tags: string[];
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface CodeQuestion {
  language: string;
  starterCode?: string;
  solution?: string;
  testCases: TestCase[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  hidden: boolean;
}

export interface MediaAttachment {
  type: 'image' | 'audio' | 'video';
  url: string;
  caption?: string;
}

// ==========================================
// SUBMISSION & GRADING TYPES
// ==========================================

export type SubmissionStatus = 'draft' | 'submitted' | 'grading' | 'graded' | 'returned' | 'late';

export interface Submission {
  id: string;
  assessmentId: string;
  assessment: Assessment;
  studentId: string;
  student: Student;
  answers: Answer[];
  status: SubmissionStatus;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  attemptNumber: number;
  timeSpent: number; // in seconds
  submittedAt: string;
  gradedAt?: string;
  gradedBy?: string;
  feedback?: string;
  rubricScores?: RubricScore[];
  plagiarismCheck?: PlagiarismCheck;
  late: boolean;
  latePenalty?: number;
}

export interface Answer {
  questionId: string;
  answer: string | string[];
  isCorrect?: boolean;
  pointsEarned?: number;
  feedback?: string;
  attachments?: string[];
}

export interface RubricScore {
  criteriaId: string;
  criteriaName: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface PlagiarismCheck {
  score: number;
  sources: PlagiarismSource[];
  checkedAt: string;
  flagged: boolean;
}

export interface PlagiarismSource {
  url: string;
  similarity: number;
  matchedText: string;
}

// ==========================================
// ASSIGNMENT TYPES
// ==========================================

export type AssignmentStatus = 'draft' | 'published' | 'closed';

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  instructions: string;
  attachments: Resource[];
  dueDate: string;
  availableFrom: string;
  totalPoints: number;
  rubric: Rubric;
  submissionType: ('file' | 'text' | 'url' | 'code')[];
  maxFileSize: number; // in MB
  allowedFileTypes: string[];
  allowLateSubmission: boolean;
  latePenalty: number; // percentage per day
  maxLateDays: number;
  peerReview: boolean;
  peerReviewCount?: number;
  groupAssignment: boolean;
  maxGroupSize?: number;
  status: AssignmentStatus;
  submissions: Submission[];
  createdAt: string;
  updatedAt: string;
}

export interface Rubric {
  criteria: RubricCriteria[];
  totalPoints: number;
}

export interface RubricCriteria {
  id: string;
  name: string;
  description: string;
  levels: RubricLevel[];
  weight: number;
}

export interface RubricLevel {
  name: string;
  points: number;
  description: string;
}

// ==========================================
// GRADE TYPES
// ==========================================

export interface Grade {
  studentId: string;
  courseId: string;
  overallGrade: number;
  letterGrade: string;
  gpa: number;
  components: GradeComponent[];
  attendance: number;
  participation: number;
  finalExam?: number;
  midterm?: number;
  assignments: number;
  quizzes: number;
  projects: number;
  comments: string;
  calculatedAt: string;
}

export interface GradeComponent {
  name: string;
  score: number;
  maxScore: number;
  weight: number;
  percentage: number;
}

// ==========================================
// CERTIFICATE TYPES
// ==========================================

export type CertificateStatus = 'pending' | 'issued' | 'revoked';

export interface Certificate {
  id: string;
  studentId: string;
  student: Student;
  courseId: string;
  course: Course;
  certificateNumber: string;
  issueDate: string;
  expiryDate?: string;
  status: CertificateStatus;
  grade: string;
  skills: string[];
  verificationUrl: string;
  pdfUrl: string;
  shareUrl: string;
  badgeUrl?: string;
  metadata: CertificateMetadata;
}

export interface CertificateMetadata {
  hours: number;
  creditsEarned?: number;
  distinction?: boolean;
  honors?: boolean;
  linkedInShareable: boolean;
  blockchainVerified: boolean;
}

// ==========================================
// BADGE & ACHIEVEMENT TYPES
// ==========================================

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'completion' | 'skill' | 'engagement' | 'special';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  criteria: BadgeCriteria;
  earnedBy: number;
  earnedAt?: string;
}

export interface BadgeCriteria {
  type: 'course_completion' | 'streak' | 'score' | 'time' | 'custom';
  value: number;
  description: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt: string;
  progress: number;
  maxProgress: number;
}

// ==========================================
// SKILL TYPES
// ==========================================

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  proficiency: number; // 0-100
  earnedFrom: string[]; // course IDs
  verifiedBy?: string[];
  endorsements: Endorsement[];
  lastPracticed: string;
}

export interface Endorsement {
  endorserId: string;
  endorserName: string;
  endorserTitle: string;
  date: string;
  comment?: string;
}

// ==========================================
// CATEGORY & TAG TYPES
// ==========================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  parentId?: string;
  subcategories?: Category[];
  courseCount: number;
  popular: boolean;
  featured: boolean;
  order: number;
}

// ==========================================
// REVIEW & RATING TYPES
// ==========================================

export interface Review {
  id: string;
  courseId: string;
  studentId: string;
  student: Student;
  rating: number;
  title: string;
  comment: string;
  pros?: string[];
  cons?: string[];
  helpful: number;
  notHelpful: number;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  instructorResponse?: InstructorResponse;
}

export interface InstructorResponse {
  message: string;
  respondedAt: string;
  respondedBy: string;
}

// ==========================================
// DISCUSSION & FORUM TYPES
// ==========================================

export type DiscussionType = 'question' | 'discussion' | 'announcement' | 'general';

export interface Discussion {
  id: string;
  courseId: string;
  lessonId?: string;
  authorId: string;
  author: User;
  type: DiscussionType;
  title: string;
  content: string;
  attachments?: Resource[];
  tags: string[];
  views: number;
  upvotes: number;
  downvotes: number;
  replies: Reply[];
  isPinned: boolean;
  isLocked: boolean;
  isSolved: boolean;
  solvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  id: string;
  discussionId: string;
  authorId: string;
  author: User;
  content: string;
  attachments?: Resource[];
  upvotes: number;
  downvotes: number;
  isAnswer: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// ANNOUNCEMENT TYPES
// ==========================================

export interface Announcement {
  id: string;
  courseId: string;
  authorId: string;
  author: Instructor;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  sendEmail: boolean;
  sendPush: boolean;
  recipients: 'all' | 'active' | 'completed' | 'custom';
  customRecipients?: string[];
  readBy: string[];
  createdAt: string;
  expiresAt?: string;
}

// ==========================================
// NOTIFICATION TYPES
// ==========================================

export type NotificationType = 
  | 'course_update'
  | 'new_lesson'
  | 'assignment_due'
  | 'grade_posted'
  | 'announcement'
  | 'discussion_reply'
  | 'certificate_issued'
  | 'achievement_unlocked'
  | 'reminder'
  | 'payment'
  | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  actionUrl?: string;
  imageUrl?: string;
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
  readAt?: string;
}

// ==========================================
// ACTIVITY LOG TYPES
// ==========================================

export type ActivityType = 
  | 'login'
  | 'logout'
  | 'course_view'
  | 'lesson_start'
  | 'lesson_complete'
  | 'quiz_attempt'
  | 'assignment_submit'
  | 'discussion_post'
  | 'certificate_earn'
  | 'course_enroll'
  | 'course_complete';

export interface ActivityLog {
  id: string;
  userId: string;
  type: ActivityType;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

// ==========================================
// PAYMENT TYPES
// ==========================================

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

export type PaymentMethod = 'credit_card' | 'debit_card' | 'paypal' | 'stripe' | 'bank_transfer';

export interface Payment {
  id: string;
  userId: string;
  courseId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  transactionId: string;
  invoiceNumber: string;
  invoiceUrl: string;
  billingDetails: BillingDetails;
  createdAt: string;
  completedAt?: string;
  refundedAt?: string;
  refundReason?: string;
}

export interface BillingDetails {
  name: string;
  email: string;
  address: Address;
  phone: string;
  taxId?: string;
}

// ==========================================
// COUPON & DISCOUNT TYPES
// ==========================================

export type CouponType = 'percentage' | 'fixed' | 'free_trial';

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  description: string;
  applicableCourses: string[]; // empty = all courses
  minPurchaseAmount?: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  active: boolean;
  createdBy: string;
  createdAt: string;
}

// ==========================================
// ANALYTICS TYPES
// ==========================================

export interface CourseAnalytics {
  courseId: string;
  totalEnrollments: number;
  activeStudents: number;
  completionRate: number;
  averageProgress: number;
  averageRating: number;
  totalRevenue: number;
  monthlyRevenue: number;
  engagementRate: number;
  dropoffRate: number;
  averageCompletionTime: number;
  mostWatchedLesson: string;
  leastWatchedLesson: string;
  popularityTrend: TrendData[];
  demographicsData: DemographicsData;
  performanceData: PerformanceData;
}

export interface TrendData {
  date: string;
  value: number;
}

export interface DemographicsData {
  ageGroups: { range: string; count: number }[];
  genderDistribution: { gender: string; count: number }[];
  locationDistribution: { country: string; count: number }[];
}

export interface PerformanceData {
  averageQuizScore: number;
  averageAssignmentScore: number;
  passRate: number;
  timeToComplete: number;
  satisfactionScore: number;
}

// ==========================================
// FAQ TYPES
// ==========================================

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  helpful: number;
  notHelpful: number;
}

// ==========================================
// RESOURCE TYPES
// ==========================================

export interface CourseResource {
  id: string;
  title: string;
  description?: string;
  type: 'download' | 'link' | 'tool' | 'book';
  url: string;
  size?: number;
  format?: string;
  downloadCount: number;
}

// ==========================================
// LIVE SESSION TYPES
// ==========================================

export type SessionStatus = 'scheduled' | 'live' | 'ended' | 'cancelled';

export interface LiveSession {
  id: string;
  courseId: string;
  instructorId: string;
  instructor: Instructor;
  title: string;
  description: string;
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: SessionStatus;
  meetingUrl: string;
  recordingUrl?: string;
  attendees: string[];
  maxAttendees: number;
  chatEnabled: boolean;
  recordingEnabled: boolean;
  waitingRoomEnabled: boolean;
  createdAt: string;
}

// ==========================================
// MESSAGING TYPES
// ==========================================

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender: User;
  recipientId: string;
  recipient: User;
  content: string;
  attachments?: Resource[];
  read: boolean;
  sentAt: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  lastMessage: Message;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// ADMIN & SYSTEM TYPES
// ==========================================

export interface SystemSettings {
  siteName: string;
  siteUrl: string;
  logoUrl: string;
  supportEmail: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  courseCreationEnabled: boolean;
  defaultLanguage: string;
  timezone: string;
  currency: string;
  emailSettings: EmailSettings;
  paymentSettings: PaymentSettings;
  seoSettings: SEOSettings;
}

export interface EmailSettings {
  provider: string;
  fromName: string;
  fromEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
}

export interface PaymentSettings {
  enabled: boolean;
  providers: ('stripe' | 'paypal' | 'razorpay')[];
  currency: string;
  taxRate: number;
  commissionRate: number;
}

export interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  twitterHandle: string;
}

// ==========================================
// API RESPONSE TYPES
// ==========================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  metadata?: PaginationMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMetadata;
}

// ==========================================
// FORM TYPES
// ==========================================

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  agreeToTerms: boolean;
}

export interface CourseFormData {
  title: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  level: CourseLevel;
  language: string;
  price: number;
  isPaid: boolean;
  prerequisites: string[];
  learningOutcomes: string[];
  targetAudience: string[];
  requirements: string[];
}

export interface AssessmentFormData {
  title: string;
  description: string;
  type: AssessmentType;
  timeLimit?: number;
  passingScore: number;
  attempts: number;
  dueDate?: string;
}

// ==========================================
// FILTER & SORT TYPES
// ==========================================

export interface CourseFilters {
  category?: string;
  level?: CourseLevel;
  language?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  duration?: { min: number; max: number };
  isFree?: boolean;
  hasSubtitles?: boolean;
  hasCertificate?: boolean;
  search?: string;
}

export type CourseSortOption = 
  | 'popular'
  | 'newest'
  | 'highest_rated'
  | 'price_low_high'
  | 'price_high_low'
  | 'title_a_z'
  | 'title_z_a';

export interface SearchFilters {
  query: string;
  type?: ('course' | 'instructor' | 'lesson')[];
  filters?: Record<string, any>;
  sortBy?: string;
  page?: number;
  limit?: number;
}
