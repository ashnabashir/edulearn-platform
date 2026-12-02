import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, CourseFilters, CourseSortOption } from '../types';
import { courseService } from '../services/course.service';

/**
 * Course Store
 * Global state management for courses
 */

interface CourseState {
  // State
  courses: Course[];
  selectedCourse: Course | null;
  filters: CourseFilters;
  sortBy: CourseSortOption;
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  totalCourses: number;
  loading: boolean;
  error: string | null;
  
  // Recently viewed courses
  recentlyViewed: string[];
  
  // Bookmarked courses
  bookmarked: string[];
  
  // Actions
  setCourses: (courses: Course[]) => void;
  setSelectedCourse: (course: Course | null) => void;
  setFilters: (filters: Partial<CourseFilters>) => void;
  setSortBy: (sortBy: CourseSortOption) => void;
  setSearchQuery: (query: string) => void;
  setCurrentPage: (page: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  resetFilters: () => void;
  
  // Async actions
  fetchCourses: () => Promise<void>;
  fetchCourse: (courseId: string) => Promise<void>;
  searchCourses: (query: string) => Promise<void>;
  
  // Recently viewed
  addToRecentlyViewed: (courseId: string) => void;
  clearRecentlyViewed: () => void;
  
  // Bookmarks
  addBookmark: (courseId: string) => void;
  removeBookmark: (courseId: string) => void;
  isBookmarked: (courseId: string) => boolean;
}

const initialFilters: CourseFilters = {
  categories: [],
  level: undefined,
  priceMin: undefined,
  priceMax: undefined,
  rating: undefined,
  language: undefined,
};

export const useCourseStore = create<CourseState>()(
  persist(
    (set, get) => ({
      // Initial state
      courses: [],
      selectedCourse: null,
      filters: initialFilters,
      sortBy: 'popularity',
      searchQuery: '',
      currentPage: 1,
      totalPages: 1,
      totalCourses: 0,
      loading: false,
      error: null,
      recentlyViewed: [],
      bookmarked: [],

      // Set courses
      setCourses: (courses) => set({ courses }),

      // Set selected course
      setSelectedCourse: (course) => set({ selectedCourse: course }),

      // Set filters
      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
          currentPage: 1, // Reset to first page when filters change
        })),

      // Set sort by
      setSortBy: (sortBy) =>
        set({
          sortBy,
          currentPage: 1, // Reset to first page when sort changes
        }),

      // Set search query
      setSearchQuery: (query) =>
        set({
          searchQuery: query,
          currentPage: 1, // Reset to first page when search changes
        }),

      // Set current page
      setCurrentPage: (page) => set({ currentPage: page }),

      // Set loading
      setLoading: (loading) => set({ loading }),

      // Set error
      setError: (error) => set({ error }),

      // Clear error
      clearError: () => set({ error: null }),

      // Reset filters
      resetFilters: () =>
        set({
          filters: initialFilters,
          sortBy: 'popularity',
          searchQuery: '',
          currentPage: 1,
        }),

      // Fetch courses
      fetchCourses: async () => {
        try {
          set({ loading: true, error: null });

          const { currentPage, filters, sortBy, searchQuery } = get();

          let response;
          if (searchQuery.trim()) {
            const coursesData = await courseService.searchCourses(searchQuery, filters);
            set({
              courses: coursesData,
              totalCourses: coursesData.length,
              totalPages: Math.ceil(coursesData.length / 20),
              loading: false,
            });
          } else {
            response = await courseService.getCourses(currentPage, 20, filters, sortBy);
            set({
              courses: response.items,
              totalCourses: response.total,
              totalPages: response.totalPages,
              loading: false,
            });
          }
        } catch (error: any) {
          set({
            error: error.message || 'Failed to fetch courses',
            loading: false,
          });
        }
      },

      // Fetch single course
      fetchCourse: async (courseId) => {
        try {
          set({ loading: true, error: null });
          const course = await courseService.getCourse(courseId);
          set({
            selectedCourse: course,
            loading: false,
          });
          
          // Add to recently viewed
          get().addToRecentlyViewed(courseId);
        } catch (error: any) {
          set({
            error: error.message || 'Failed to fetch course',
            loading: false,
          });
        }
      },

      // Search courses
      searchCourses: async (query) => {
        try {
          set({ loading: true, error: null, searchQuery: query });
          const courses = await courseService.searchCourses(query, get().filters);
          set({
            courses,
            totalCourses: courses.length,
            totalPages: Math.ceil(courses.length / 20),
            currentPage: 1,
            loading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to search courses',
            loading: false,
          });
        }
      },

      // Add to recently viewed
      addToRecentlyViewed: (courseId) =>
        set((state) => ({
          recentlyViewed: [
            courseId,
            ...state.recentlyViewed.filter((id) => id !== courseId),
          ].slice(0, 10), // Keep only last 10
        })),

      // Clear recently viewed
      clearRecentlyViewed: () => set({ recentlyViewed: [] }),

      // Add bookmark
      addBookmark: (courseId) =>
        set((state) => ({
          bookmarked: state.bookmarked.includes(courseId)
            ? state.bookmarked
            : [...state.bookmarked, courseId],
        })),

      // Remove bookmark
      removeBookmark: (courseId) =>
        set((state) => ({
          bookmarked: state.bookmarked.filter((id) => id !== courseId),
        })),

      // Check if bookmarked
      isBookmarked: (courseId) => get().bookmarked.includes(courseId),
    }),
    {
      name: 'course-storage',
      partialize: (state) => ({
        recentlyViewed: state.recentlyViewed,
        bookmarked: state.bookmarked,
        filters: state.filters,
        sortBy: state.sortBy,
      }),
    }
  )
);

// Selectors
export const useCourses = () => useCourseStore((state) => state.courses);
export const useSelectedCourse = () => useCourseStore((state) => state.selectedCourse);
export const useCourseFilters = () => useCourseStore((state) => state.filters);
export const useCourseLoading = () => useCourseStore((state) => state.loading);
export const useCourseError = () => useCourseStore((state) => state.error);
export const useRecentlyViewed = () => useCourseStore((state) => state.recentlyViewed);
export const useBookmarked = () => useCourseStore((state) => state.bookmarked);
