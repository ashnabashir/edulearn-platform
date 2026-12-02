import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  Grid,
  List,
  Star,
  Clock,
  Users,
  BookOpen,
  TrendingUp,
  Award,
  ChevronDown,
  X,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { courseService } from '../services/course.service';
import { Course, CourseFilters, CourseSortOption } from '../types';
import {
  formatCurrency,
  formatStudentCount,
  formatMinutesToHours,
  formatRating,
  formatCourseLevel,
} from '../utils/format';

/**
 * Courses Page Component
 * Browse and filter available courses
 */
const CoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);
  const itemsPerPage = 12;
  
  // Search and filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState<CourseFilters>({
    categories: searchParams.get('category')?.split(',') || [],
    level: searchParams.get('level') as any || undefined,
    priceMin: searchParams.get('priceMin') ? parseFloat(searchParams.get('priceMin')!) : undefined,
    priceMax: searchParams.get('priceMax') ? parseFloat(searchParams.get('priceMax')!) : undefined,
    rating: searchParams.get('rating') ? parseFloat(searchParams.get('rating')!) : undefined,
    language: searchParams.get('language') || undefined,
  });
  const [sortOption, setSortOption] = useState<CourseSortOption>(
    (searchParams.get('sort') as CourseSortOption) || 'popularity'
  );
  
  // Categories and options
  const categories = [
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
  ];
  
  const levels = ['beginner', 'intermediate', 'advanced', 'expert'];
  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'];
  const sortOptions: CourseSortOption[] = [
    'popularity',
    'rating',
    'newest',
    'price-low',
    'price-high',
  ];
  
  useEffect(() => {
    fetchCourses();
  }, [currentPage, filters, sortOption, searchQuery]);
  
  /**
   * Fetch courses with current filters
   */
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let coursesData;
      
      if (searchQuery.trim()) {
        coursesData = await courseService.searchCourses(searchQuery, filters);
        setCourses(coursesData);
        setTotalCourses(coursesData.length);
        setTotalPages(Math.ceil(coursesData.length / itemsPerPage));
      } else {
        const response = await courseService.getCourses(
          currentPage,
          itemsPerPage,
          filters,
          sortOption
        );
        setCourses(response.items);
        setTotalCourses(response.total);
        setTotalPages(response.totalPages);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Handle search
   */
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    updateURLParams({ q: query });
  }, []);
  
  /**
   * Handle filter change
   */
  const handleFilterChange = useCallback((key: keyof CourseFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    updateURLParams({ [key]: value });
  }, [filters]);
  
  /**
   * Handle category toggle
   */
  const handleCategoryToggle = useCallback((category: string) => {
    const categories = filters.categories || [];
    const newCategories = categories.includes(category)
      ? categories.filter((c) => c !== category)
      : [...categories, category];
    
    handleFilterChange('categories', newCategories);
  }, [filters, handleFilterChange]);
  
  /**
   * Handle sort change
   */
  const handleSortChange = useCallback((option: CourseSortOption) => {
    setSortOption(option);
    setCurrentPage(1);
    updateURLParams({ sort: option });
  }, []);
  
  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery('');
    setSortOption('popularity');
    setCurrentPage(1);
    setSearchParams({});
  }, []);
  
  /**
   * Update URL parameters
   */
  const updateURLParams = (params: Record<string, any>) => {
    const newParams = new URLSearchParams(searchParams);
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            newParams.set(key, value.join(','));
          } else {
            newParams.delete(key);
          }
        } else {
          newParams.set(key, String(value));
        }
      } else {
        newParams.delete(key);
      }
    });
    
    setSearchParams(newParams);
  };
  
  /**
   * Get active filters count
   */
  const getActiveFiltersCount = (): number => {
    let count = 0;
    if (filters.categories && filters.categories.length > 0) count += filters.categories.length;
    if (filters.level) count++;
    if (filters.priceMin !== undefined || filters.priceMax !== undefined) count++;
    if (filters.rating) count++;
    if (filters.language) count++;
    return count;
  };
  
  /**
   * Get sort option label
   */
  const getSortLabel = (option: CourseSortOption): string => {
    const labels = {
      popularity: 'Most Popular',
      rating: 'Highest Rated',
      newest: 'Newest First',
      'price-low': 'Price: Low to High',
      'price-high': 'Price: High to Low',
    };
    return labels[option];
  };
  
  /**
   * Render course card
   */
  const renderCourseCard = (course: Course) => {
    if (viewMode === 'grid') {
      return (
        <Link
          key={course.id}
          to={`/courses/${course.id}`}
          className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:border-blue-500 transition"
        >
          <div className="relative">
            <img
              src={course.thumbnail || '/placeholder-course.jpg'}
              alt={course.title}
              className="w-full h-48 object-cover"
            />
            {course.badge && (
              <span className="absolute top-3 left-3 px-3 py-1 bg-yellow-400 text-yellow-900 text-xs font-semibold rounded-full">
                {course.badge}
              </span>
            )}
          </div>
          
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                {course.category}
              </span>
              <span className="text-xs text-gray-500">{formatCourseLevel(course.level)}</span>
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 h-12">
              {course.title}
            </h3>
            
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {course.instructor?.name || 'Instructor'}
            </p>
            
            <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {formatMinutesToHours(course.duration)}
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {formatStudentCount(course.studentsEnrolled || 0)}
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-medium text-gray-900">
                  {formatRating(course.rating || 0)}
                </span>
                <span className="text-xs text-gray-500">
                  ({course.reviewsCount || 0})
                </span>
              </div>
              
              <div className="text-right">
                {course.price === 0 ? (
                  <span className="text-lg font-bold text-green-600">Free</span>
                ) : course.discountPrice ? (
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(course.discountPrice)}
                    </span>
                    <span className="text-sm text-gray-500 line-through">
                      {formatCurrency(course.price)}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-gray-900">
                    {formatCurrency(course.price)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Link>
      );
    } else {
      return (
        <Link
          key={course.id}
          to={`/courses/${course.id}`}
          className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:border-blue-500 transition"
        >
          <div className="flex gap-4 p-4">
            <img
              src={course.thumbnail || '/placeholder-course.jpg'}
              alt={course.title}
              className="w-48 h-32 object-cover rounded-lg flex-shrink-0"
            />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      {course.category}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatCourseLevel(course.level)}
                    </span>
                    {course.badge && (
                      <span className="px-2 py-1 bg-yellow-400 text-yellow-900 text-xs font-semibold rounded">
                        {course.badge}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-semibold text-lg text-gray-900 mb-1 line-clamp-2">
                    {course.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {course.description}
                  </p>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    By {course.instructor?.name || 'Instructor'}
                  </p>
                </div>
                
                <div className="text-right ml-4">
                  {course.price === 0 ? (
                    <span className="text-xl font-bold text-green-600">Free</span>
                  ) : course.discountPrice ? (
                    <div>
                      <span className="text-xl font-bold text-gray-900 block">
                        {formatCurrency(course.discountPrice)}
                      </span>
                      <span className="text-sm text-gray-500 line-through">
                        {formatCurrency(course.price)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-gray-900">
                      {formatCurrency(course.price)}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="font-medium">{formatRating(course.rating || 0)}</span>
                  <span className="text-gray-500">({course.reviewsCount || 0})</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatMinutesToHours(course.duration)}
                </div>
                
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {formatStudentCount(course.studentsEnrolled || 0)}
                </div>
                
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {course.lessonsCount || 0} lessons
                </div>
              </div>
            </div>
          </div>
        </Link>
      );
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold mb-4">Explore Courses</h1>
          <p className="text-lg opacity-90 mb-6">
            Discover thousands of courses taught by expert instructors
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                placeholder="Search for courses..."
                className="w-full pl-12 pr-24 py-4 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => handleSearch(searchQuery)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-64 flex-shrink-0`}>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                {getActiveFiltersCount() > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    Clear All
                  </button>
                )}
              </div>
              
              {/* Categories Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Categories</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {categories.map((category) => (
                    <label key={category} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.categories?.includes(category) || false}
                        onChange={() => handleCategoryToggle(category)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Level Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Level</h3>
                <div className="space-y-2">
                  {levels.map((level) => (
                    <label key={level} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="level"
                        checked={filters.level === level}
                        onChange={() => handleFilterChange('level', level)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">{level}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Price Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Price Range</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-600">Min Price</label>
                    <input
                      type="number"
                      value={filters.priceMin || ''}
                      onChange={(e) => handleFilterChange('priceMin', parseFloat(e.target.value))}
                      placeholder="0"
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Max Price</label>
                    <input
                      type="number"
                      value={filters.priceMax || ''}
                      onChange={(e) => handleFilterChange('priceMax', parseFloat(e.target.value))}
                      placeholder="1000"
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              {/* Rating Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Minimum Rating</h3>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <label key={rating} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        checked={filters.rating === rating}
                        onChange={() => handleFilterChange('rating', rating)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm text-gray-700 ml-1">& up</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Language Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Language</h3>
                <select
                  value={filters.language || ''}
                  onChange={(e) => handleFilterChange('language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Languages</option>
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Courses Grid */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition"
                  >
                    <SlidersHorizontal className="w-5 h-5" />
                    Filters
                    {getActiveFiltersCount() > 0 && (
                      <span className="ml-1 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                        {getActiveFiltersCount()}
                      </span>
                    )}
                  </button>
                  
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">{totalCourses}</span> courses found
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* Sort Dropdown */}
                  <select
                    value={sortOption}
                    onChange={(e) => handleSortChange(e.target.value as CourseSortOption)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    {sortOptions.map((option) => (
                      <option key={option} value={option}>
                        {getSortLabel(option)}
                      </option>
                    ))}
                  </select>
                  
                  {/* View Toggle */}
                  <div className="flex border border-gray-300 rounded-md overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 ${
                        viewMode === 'grid'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      } transition`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 ${
                        viewMode === 'list'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      } transition`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-20">
                <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            )}
            
            {/* Error State */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <p className="text-red-800">{error}</p>
                <button
                  onClick={fetchCourses}
                  className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Try Again
                </button>
              </div>
            )}
            
            {/* Courses Grid/List */}
            {!loading && !error && courses.length > 0 && (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {courses.map(renderCourseCard)}
              </div>
            )}
            
            {/* Empty State */}
            {!loading && !error && courses.length === 0 && (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No courses found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or search query
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Clear Filters
                </button>
              </div>
            )}
            
            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-4 py-2 rounded-md transition ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                {totalPages > 5 && <span className="px-2">...</span>}
                
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursesPage;
