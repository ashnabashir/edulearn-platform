import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Play,
  Star,
  Clock,
  Users,
  Globe,
  Award,
  FileText,
  CheckCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Share2,
  Heart,
  MessageCircle,
  BookOpen,
  Video,
  Download,
  Code,
  PenTool,
  TrendingUp,
  BarChart,
  Target,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react';
import { courseService } from '../services/course.service';
import { enrollmentService } from '../services/enrollment.service';
import { authService } from '../services/auth.service';
import { Course, CourseSection, Lesson, CourseReview, Enrollment } from '../types';
import {
  formatCurrency,
  formatStudentCount,
  formatMinutesToHours,
  formatRating,
  formatDate,
  formatCourseLevel,
  formatRelativeDate,
} from '../utils/format';

/**
 * Course Detail Page Component
 * Displays comprehensive course information and allows enrollment
 */
const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  // State
  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'instructor' | 'reviews'>('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [showAllRequirements, setShowAllRequirements] = useState(false);
  const [showAllObjectives, setShowAllObjectives] = useState(false);

  const currentUser = authService.getStoredUser();

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  /**
   * Fetch all course data
   */
  const fetchCourseData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!courseId) return;

      // Fetch course details
      const courseData = await courseService.getCourse(courseId);
      setCourse(courseData);

      // Fetch course sections
      const sectionsData = await courseService.getCourseSections(courseId);
      setSections(sectionsData);

      // Fetch reviews
      const reviewsData = await courseService.getCourseReviews(courseId, 1, 10);
      setReviews(reviewsData.items);

      // Check enrollment status
      if (currentUser) {
        const enrollmentData = await enrollmentService.getEnrollmentForCourse(
          currentUser.id,
          courseId
        );
        setEnrollment(enrollmentData);
        setIsEnrolled(!!enrollmentData);
      }
    } catch (err) {
      console.error('Error fetching course data:', err);
      setError('Failed to load course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle course enrollment
   */
  const handleEnroll = async () => {
    if (!currentUser) {
      navigate('/login', { state: { from: `/courses/${courseId}` } });
      return;
    }

    if (!courseId) return;

    try {
      setEnrolling(true);

      // For free courses, enroll directly
      if (course?.price === 0) {
        await enrollmentService.enrollInCourse(courseId);
        setIsEnrolled(true);
        navigate(`/courses/${courseId}/learn`);
      } else {
        // For paid courses, go to checkout
        navigate(`/checkout?courseId=${courseId}`);
      }
    } catch (err) {
      console.error('Error enrolling in course:', err);
      alert('Failed to enroll. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  /**
   * Toggle section expansion
   */
  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  /**
   * Expand all sections
   */
  const expandAllSections = () => {
    setExpandedSections(new Set(sections.map((s) => s.id)));
  };

  /**
   * Collapse all sections
   */
  const collapseAllSections = () => {
    setExpandedSections(new Set());
  };

  /**
   * Calculate total lessons and duration
   */
  const calculateTotals = () => {
    let totalLessons = 0;
    let totalDuration = 0;

    sections.forEach((section) => {
      totalLessons += section.lessons?.length || 0;
      section.lessons?.forEach((lesson) => {
        totalDuration += lesson.duration || 0;
      });
    });

    return { totalLessons, totalDuration };
  };

  /**
   * Get lesson icon based on type
   */
  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'article':
        return <FileText className="w-4 h-4" />;
      case 'quiz':
        return <CheckCircle className="w-4 h-4" />;
      case 'assignment':
        return <PenTool className="w-4 h-4" />;
      case 'code':
        return <Code className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  /**
   * Render star rating
   */
  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < Math.floor(rating)
                ? 'text-yellow-400 fill-yellow-400'
                : i < rating
                ? 'text-yellow-400 fill-yellow-400 opacity-50'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Error Loading Course
          </h2>
          <p className="text-gray-600 mb-4">{error || 'Course not found'}</p>
          <button
            onClick={fetchCourseData}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { totalLessons, totalDuration } = calculateTotals();
  const averageRating = course.rating || 0;
  const reviewCount = course.reviewsCount || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Course Info */}
            <div className="lg:col-span-2">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm mb-4 text-gray-400">
                <Link to="/courses" className="hover:text-white">Courses</Link>
                <span>/</span>
                <Link to={`/courses?category=${course.category}`} className="hover:text-white">
                  {course.category}
                </Link>
                <span>/</span>
                <span className="text-white">{course.title}</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl font-bold mb-4">{course.title}</h1>

              {/* Description */}
              <p className="text-lg text-gray-300 mb-6">{course.description}</p>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400 font-semibold">{formatRating(averageRating)}</span>
                  {renderStarRating(averageRating)}
                  <span className="text-gray-400">({reviewCount} reviews)</span>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-gray-400" />
                  <span>{formatStudentCount(course.studentsEnrolled || 0)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-gray-400" />
                  <span>{course.language}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <span>{formatMinutesToHours(totalDuration)}</span>
                </div>
              </div>

              {/* Instructor */}
              <div className="flex items-center gap-3 mb-6">
                <img
                  src={course.instructor?.avatar || '/default-avatar.png'}
                  alt={course.instructor?.name}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <p className="text-sm text-gray-400">Created by</p>
                  <Link
                    to={`/instructors/${course.instructor?.id}`}
                    className="font-semibold hover:text-blue-400"
                  >
                    {course.instructor?.name}
                  </Link>
                </div>
              </div>

              {/* Last Updated */}
              <p className="text-sm text-gray-400">
                Last updated {formatDate(course.updatedAt, 'PP')}
              </p>
            </div>

            {/* Course Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-xl overflow-hidden sticky top-6">
                {/* Preview Image/Video */}
                <div className="relative aspect-video bg-gray-200">
                  {course.trailer ? (
                    <video
                      src={course.trailer}
                      poster={course.thumbnail}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={course.thumbnail || '/placeholder-course.jpg'}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {!isEnrolled && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                      <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center cursor-pointer hover:scale-110 transition">
                        <Play className="w-8 h-8 text-gray-900 ml-1" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  {/* Price */}
                  <div className="mb-6">
                    {course.price === 0 ? (
                      <div className="text-3xl font-bold text-green-600">Free</div>
                    ) : course.discountPrice ? (
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-3xl font-bold text-gray-900">
                            {formatCurrency(course.discountPrice)}
                          </span>
                          <span className="text-lg text-gray-500 line-through">
                            {formatCurrency(course.price)}
                          </span>
                        </div>
                        <div className="text-sm text-red-600 font-medium">
                          {Math.round(((course.price - course.discountPrice) / course.price) * 100)}% off
                        </div>
                      </div>
                    ) : (
                      <div className="text-3xl font-bold text-gray-900">
                        {formatCurrency(course.price)}
                      </div>
                    )}
                  </div>

                  {/* Enroll Button */}
                  {isEnrolled ? (
                    <Link
                      to={`/courses/${courseId}/learn`}
                      className="w-full block text-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition mb-3"
                    >
                      Continue Learning
                    </Link>
                  ) : (
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition mb-3 flex items-center justify-center gap-2"
                    >
                      {enrolling ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          {course.price === 0 ? 'Enroll Now' : 'Buy Now'}
                        </>
                      )}
                    </button>
                  )}

                  {/* Wishlist Button */}
                  <button
                    onClick={() => setIsFavorited(!isFavorited)}
                    className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-blue-600 hover:text-blue-600 transition mb-6 flex items-center justify-center gap-2"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        isFavorited ? 'fill-red-500 text-red-500' : ''
                      }`}
                    />
                    {isFavorited ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  </button>

                  {/* Course Includes */}
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-semibold text-gray-900 mb-4">This course includes:</h3>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <Video className="w-5 h-5 text-gray-500" />
                        <span>{formatMinutesToHours(totalDuration)} on-demand video</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <FileText className="w-5 h-5 text-gray-500" />
                        <span>{course.articlesCount || 0} articles</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <Download className="w-5 h-5 text-gray-500" />
                        <span>{course.downloadableResources || 0} downloadable resources</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <Award className="w-5 h-5 text-gray-500" />
                        <span>Certificate of completion</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <TrendingUp className="w-5 h-5 text-gray-500" />
                        <span>Full lifetime access</span>
                      </li>
                      <li className="flex items-center gap-3 text-sm text-gray-700">
                        <MessageCircle className="w-5 h-5 text-gray-500" />
                        <span>Access on mobile and desktop</span>
                      </li>
                    </ul>
                  </div>

                  {/* Share Button */}
                  <button className="w-full mt-6 px-6 py-2 text-blue-600 font-medium flex items-center justify-center gap-2 hover:bg-blue-50 rounded-lg transition">
                    <Share2 className="w-5 h-5" />
                    Share this course
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="border-b border-gray-200 mb-8">
              <div className="flex gap-8">
                {['overview', 'curriculum', 'instructor', 'reviews'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`pb-4 px-2 font-medium capitalize transition ${
                      activeTab === tab
                        ? 'text-blue-600 border-b-2 border-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* What you'll learn */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(showAllObjectives
                      ? course.learningObjectives
                      : course.learningObjectives?.slice(0, 6)
                    )?.map((objective, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{objective}</span>
                      </div>
                    ))}
                  </div>
                  {course.learningObjectives && course.learningObjectives.length > 6 && (
                    <button
                      onClick={() => setShowAllObjectives(!showAllObjectives)}
                      className="mt-4 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      {showAllObjectives ? 'Show less' : 'Show more'}
                      {showAllObjectives ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                {/* Requirements */}
                {course.prerequisites && course.prerequisites.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Requirements</h2>
                    <ul className="space-y-2">
                      {(showAllRequirements
                        ? course.prerequisites
                        : course.prerequisites.slice(0, 4)
                      ).map((req, index) => (
                        <li key={index} className="flex items-start gap-3 text-gray-700">
                          <span className="text-blue-600 font-bold mt-1">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                    {course.prerequisites.length > 4 && (
                      <button
                        onClick={() => setShowAllRequirements(!showAllRequirements)}
                        className="mt-4 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                      >
                        {showAllRequirements ? 'Show less' : 'Show more'}
                        {showAllRequirements ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                )}

                {/* Description */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
                  <div className="prose max-w-none text-gray-700">
                    <p>{course.description}</p>
                    {course.longDescription && (
                      <div className="mt-4" dangerouslySetInnerHTML={{ __html: course.longDescription }} />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Curriculum Tab */}
            {activeTab === 'curriculum' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Course Curriculum</h2>
                    <p className="text-gray-600 mt-1">
                      {sections.length} sections • {totalLessons} lessons • {formatMinutesToHours(totalDuration)} total length
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={expandAllSections}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Expand all
                    </button>
                    <span className="text-gray-400">|</span>
                    <button
                      onClick={collapseAllSections}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Collapse all
                    </button>
                  </div>
                </div>

                {sections.map((section, sectionIndex) => {
                  const isExpanded = expandedSections.has(section.id);
                  const sectionDuration = section.lessons?.reduce((sum, lesson) => sum + (lesson.duration || 0), 0) || 0;

                  return (
                    <div key={section.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                      <button
                        onClick={() => toggleSection(section.id)}
                        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-600" />
                          )}
                          <div className="text-left">
                            <h3 className="font-semibold text-gray-900">
                              Section {sectionIndex + 1}: {section.title}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                              {section.lessons?.length || 0} lessons • {formatMinutesToHours(sectionDuration)}
                            </p>
                          </div>
                        </div>
                      </button>

                      {isExpanded && section.lessons && (
                        <div className="border-t border-gray-200">
                          {section.lessons.map((lesson, lessonIndex) => (
                            <div
                              key={lesson.id}
                              className="p-4 flex items-center justify-between hover:bg-gray-50 transition border-b border-gray-100 last:border-0"
                            >
                              <div className="flex items-center gap-3 flex-1">
                                <div className="text-gray-600">
                                  {getLessonIcon(lesson.type)}
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900">
                                    {lessonIndex + 1}. {lesson.title}
                                  </p>
                                  {lesson.description && (
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                                      {lesson.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-600">
                                  {formatMinutesToHours(lesson.duration)}
                                </span>
                                {lesson.isFree || lesson.isPreview ? (
                                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                    Preview
                                  </button>
                                ) : !isEnrolled ? (
                                  <Lock className="w-4 h-4 text-gray-400" />
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Instructor Tab */}
            {activeTab === 'instructor' && course.instructor && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-start gap-6 mb-6">
                  <img
                    src={course.instructor.avatar || '/default-avatar.png'}
                    alt={course.instructor.name}
                    className="w-24 h-24 rounded-full"
                  />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {course.instructor.name}
                    </h2>
                    <p className="text-gray-600 mb-4">{course.instructor.title || 'Instructor'}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Star className="w-5 h-5" />
                          <span className="font-semibold text-gray-900">
                            {course.instructor.rating?.toFixed(1) || '0.0'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Instructor Rating</p>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MessageCircle className="w-5 h-5" />
                          <span className="font-semibold text-gray-900">
                            {course.instructor.reviewsCount || 0}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Reviews</p>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="w-5 h-5" />
                          <span className="font-semibold text-gray-900">
                            {formatStudentCount(course.instructor.studentsCount || 0)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Students</p>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <BookOpen className="w-5 h-5" />
                          <span className="font-semibold text-gray-900">
                            {course.instructor.coursesCount || 0}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Courses</p>
                      </div>
                    </div>
                  </div>
                </div>

                {course.instructor.bio && (
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">About the Instructor</h3>
                    <p className="text-gray-700 whitespace-pre-line">{course.instructor.bio}</p>
                  </div>
                )}

                <div className="mt-6">
                  <Link
                    to={`/instructors/${course.instructor.id}`}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View Full Profile
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Reviews</h2>
                  
                  {/* Rating Summary */}
                  <div className="flex items-start gap-8 mb-8 pb-8 border-b border-gray-200">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-gray-900 mb-2">
                        {formatRating(averageRating)}
                      </div>
                      <div className="flex justify-center mb-2">
                        {renderStarRating(averageRating)}
                      </div>
                      <p className="text-sm text-gray-600">{reviewCount} reviews</p>
                    </div>

                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Math.floor(r.rating) === star).length;
                        const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0;

                        return (
                          <div key={star} className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-1 text-sm text-gray-600 w-16">
                              <span>{star}</span>
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            </div>
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-yellow-400"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600 w-12 text-right">
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-6">
                    {reviews.length > 0 ? (
                      reviews.map((review) => (
                        <div key={review.id} className="pb-6 border-b border-gray-200 last:border-0">
                          <div className="flex items-start gap-4">
                            <img
                              src={review.user?.avatar || '/default-avatar.png'}
                              alt={review.user?.name}
                              className="w-12 h-12 rounded-full"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <div>
                                  <p className="font-semibold text-gray-900">{review.user?.name}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    {renderStarRating(review.rating)}
                                    <span className="text-sm text-gray-600">
                                      {formatRelativeDate(review.createdAt)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              {review.title && (
                                <h4 className="font-semibold text-gray-900 mb-2">{review.title}</h4>
                              )}
                              
                              <p className="text-gray-700">{review.comment}</p>
                              
                              {review.helpful && review.helpful > 0 && (
                                <div className="mt-3 text-sm text-gray-600">
                                  {review.helpful} people found this helpful
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-600">
                        <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p>No reviews yet. Be the first to review this course!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Features */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 sticky top-6">
              <h3 className="font-semibold text-gray-900 mb-4">Course Features</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BarChart className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Level</p>
                    <p className="text-gray-600">{formatCourseLevel(course.level)}</p>
                  </div>
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Clock className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Duration</p>
                    <p className="text-gray-600">{formatMinutesToHours(totalDuration)}</p>
                  </div>
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Lessons</p>
                    <p className="text-gray-600">{totalLessons} lessons</p>
                  </div>
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Award className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Certificate</p>
                    <p className="text-gray-600">Yes</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Related Courses */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Related Courses</h3>
              <div className="space-y-4">
                {/* Placeholder for related courses */}
                <p className="text-sm text-gray-600">More courses coming soon...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
