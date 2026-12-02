import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  X,
  Star,
  Clock,
  Users,
  TrendingUp,
  BookOpen,
  Video,
  FileText,
  Code,
  Award,
  CheckCircle,
  Play,
  Bookmark,
  Share2,
  ChevronDown,
  ChevronUp,
  Grid,
  List,
  SlidersHorizontal,
  Sparkles,
  Zap,
  Target,
  Calendar,
  DollarSign,
  Globe,
  Heart,
  MessageSquare,
  Eye,
  Download,
  ArrowUpDown,
} from 'lucide-react';
import { Button, Card, CardBody, Badge, Avatar, Progress, Spinner, Input } from '../components/ui';
import { useDebounce } from '../hooks';
import { formatNumber, formatCurrency, formatDuration } from '../utils/format';
import { cn } from '../utils/helpers';

interface SearchResult {
  type: 'course' | 'instructor' | 'article' | 'video';
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  relevanceScore: number;
  
  // Course specific
  instructor?: {
    id: string;
    name: string;
    avatar: string;
  };
  rating?: number;
  reviews?: number;
  students?: number;
  duration?: number;
  price?: number;
  level?: 'beginner' | 'intermediate' | 'advanced';
  skills?: string[];
  enrollments?: number;
  lastUpdated?: Date;
  
  // Instructor specific
  bio?: string;
  courses?: number;
  totalStudents?: number;
  averageRating?: number;
  
  // Article specific
  author?: string;
  publishedDate?: Date;
  readTime?: number;
  
  // Video specific
  channelName?: string;
  views?: number;
  uploadDate?: Date;
}

interface FilterState {
  types: string[];
  levels: string[];
  priceRange: [number, number];
  duration: string[];
  rating: number;
  skills: string[];
  language: string[];
  features: string[];
  sortBy: 'relevance' | 'popular' | 'rating' | 'newest' | 'price-low' | 'price-high';
}

const INITIAL_FILTERS: FilterState = {
  types: [],
  levels: [],
  priceRange: [0, 1000],
  duration: [],
  rating: 0,
  skills: [],
  language: [],
  features: [],
  sortBy: 'relevance',
};

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // State
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [expandedFilters, setExpandedFilters] = useState<string[]>(['type', 'level']);

  // Popular searches
  const popularSearches = [
    'Web Development',
    'React',
    'Python',
    'Data Science',
    'Machine Learning',
    'UI/UX Design',
    'JavaScript',
    'Node.js',
  ];

  // Available filters
  const availableFilters = {
    types: ['course', 'instructor', 'article', 'video'],
    levels: ['beginner', 'intermediate', 'advanced'],
    durations: ['0-2 hours', '3-6 hours', '7-16 hours', '17+ hours'],
    skills: ['JavaScript', 'React', 'Python', 'TypeScript', 'Node.js', 'CSS', 'HTML', 'SQL'],
    languages: ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'],
    features: ['Certificates', 'Downloadable', 'Lifetime Access', 'Mobile Access', 'Closed Captions'],
  };

  // Load search results
  useEffect(() => {
    if (debouncedQuery) {
      performSearch(debouncedQuery);
      setSearchParams({ q: debouncedQuery });
    } else {
      setResults([]);
    }
  }, [debouncedQuery, filters]);

  const performSearch = async (searchQuery: string) => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock search results
      const mockResults: SearchResult[] = [
        {
          type: 'course',
          id: 'course-1',
          title: 'Complete Web Development Bootcamp 2024',
          description: 'Learn HTML, CSS, JavaScript, React, Node.js, and more in this comprehensive bootcamp course.',
          thumbnail: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?w=400',
          relevanceScore: 95,
          instructor: {
            id: 'inst-1',
            name: 'John Doe',
            avatar: 'https://i.pravatar.cc/150?img=1',
          },
          rating: 4.8,
          reviews: 15420,
          students: 89234,
          duration: 42.5 * 3600,
          price: 89.99,
          level: 'beginner',
          skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
          enrollments: 89234,
          lastUpdated: new Date(2024, 10, 15),
        },
        {
          type: 'course',
          id: 'course-2',
          title: 'Advanced React Patterns and Best Practices',
          description: 'Master advanced React concepts including hooks, context, performance optimization, and modern patterns.',
          thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
          relevanceScore: 92,
          instructor: {
            id: 'inst-2',
            name: 'Jane Smith',
            avatar: 'https://i.pravatar.cc/150?img=2',
          },
          rating: 4.9,
          reviews: 8923,
          students: 45621,
          duration: 18.5 * 3600,
          price: 69.99,
          level: 'advanced',
          skills: ['React', 'TypeScript', 'Performance', 'Testing'],
          enrollments: 45621,
          lastUpdated: new Date(2024, 10, 20),
        },
        {
          type: 'instructor',
          id: 'inst-1',
          title: 'John Doe',
          description: 'Full-stack developer with 15+ years of experience. Creator of multiple best-selling courses.',
          thumbnail: 'https://i.pravatar.cc/400?img=1',
          relevanceScore: 88,
          bio: 'Passionate educator helping thousands of students achieve their goals in web development.',
          courses: 12,
          totalStudents: 234567,
          averageRating: 4.8,
        },
        {
          type: 'article',
          id: 'article-1',
          title: 'Understanding React Hooks: A Complete Guide',
          description: 'Deep dive into React Hooks with practical examples and best practices for building modern React applications.',
          thumbnail: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=400',
          relevanceScore: 85,
          author: 'Sarah Johnson',
          publishedDate: new Date(2024, 10, 1),
          readTime: 15,
        },
        {
          type: 'video',
          id: 'video-1',
          title: 'React Performance Optimization Techniques',
          description: 'Learn how to optimize your React applications for better performance and user experience.',
          thumbnail: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=400',
          relevanceScore: 82,
          channelName: 'DevTips',
          views: 125430,
          duration: 1245,
          uploadDate: new Date(2024, 9, 15),
        },
        {
          type: 'course',
          id: 'course-3',
          title: 'Python for Data Science and Machine Learning',
          description: 'Master Python programming for data analysis, visualization, and machine learning with hands-on projects.',
          thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400',
          relevanceScore: 90,
          instructor: {
            id: 'inst-3',
            name: 'Dr. Michael Chen',
            avatar: 'https://i.pravatar.cc/150?img=3',
          },
          rating: 4.7,
          reviews: 12456,
          students: 67890,
          duration: 35 * 3600,
          price: 79.99,
          level: 'intermediate',
          skills: ['Python', 'Pandas', 'NumPy', 'Machine Learning', 'Data Visualization'],
          enrollments: 67890,
          lastUpdated: new Date(2024, 9, 10),
        },
        {
          type: 'course',
          id: 'course-4',
          title: 'UI/UX Design Fundamentals',
          description: 'Learn the principles of user interface and user experience design with Figma and Adobe XD.',
          thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
          relevanceScore: 87,
          instructor: {
            id: 'inst-4',
            name: 'Emily Davis',
            avatar: 'https://i.pravatar.cc/150?img=4',
          },
          rating: 4.9,
          reviews: 9834,
          students: 54321,
          duration: 24 * 3600,
          price: 59.99,
          level: 'beginner',
          skills: ['Figma', 'Adobe XD', 'UI Design', 'UX Research', 'Prototyping'],
          enrollments: 54321,
          lastUpdated: new Date(2024, 10, 5),
        },
        {
          type: 'course',
          id: 'course-5',
          title: 'Node.js Microservices Architecture',
          description: 'Build scalable microservices with Node.js, Docker, and Kubernetes in production environments.',
          thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400',
          relevanceScore: 84,
          instructor: {
            id: 'inst-5',
            name: 'David Wilson',
            avatar: 'https://i.pravatar.cc/150?img=5',
          },
          rating: 4.6,
          reviews: 6789,
          students: 32145,
          duration: 28 * 3600,
          price: 94.99,
          level: 'advanced',
          skills: ['Node.js', 'Microservices', 'Docker', 'Kubernetes', 'AWS'],
          enrollments: 32145,
          lastUpdated: new Date(2024, 8, 20),
        },
      ];

      // Filter results
      let filteredResults = mockResults.filter(result => {
        const matchesQuery = result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.description.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesType = filters.types.length === 0 || filters.types.includes(result.type);
        const matchesLevel = filters.levels.length === 0 || (result.level && filters.levels.includes(result.level));
        const matchesPrice = !result.price || (result.price >= filters.priceRange[0] && result.price <= filters.priceRange[1]);
        const matchesRating = !result.rating || result.rating >= filters.rating;

        return matchesQuery && matchesType && matchesLevel && matchesPrice && matchesRating;
      });

      // Sort results
      filteredResults = sortResults(filteredResults, filters.sortBy);

      setResults(filteredResults);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortResults = (results: SearchResult[], sortBy: FilterState['sortBy']): SearchResult[] => {
    return [...results].sort((a, b) => {
      switch (sortBy) {
        case 'relevance':
          return b.relevanceScore - a.relevanceScore;
        case 'popular':
          return (b.students || b.views || 0) - (a.students || a.views || 0);
        case 'rating':
          return (b.rating || b.averageRating || 0) - (a.rating || a.averageRating || 0);
        case 'newest':
          return (b.lastUpdated || b.publishedDate || b.uploadDate || new Date(0)).getTime() -
            (a.lastUpdated || a.publishedDate || a.uploadDate || new Date(0)).getTime();
        case 'price-low':
          return (a.price || 0) - (b.price || 0);
        case 'price-high':
          return (b.price || 0) - (a.price || 0);
        default:
          return 0;
      }
    });
  };

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleArrayFilter = (key: keyof FilterState, value: string) => {
    setFilters(prev => {
      const current = prev[key] as string[];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [key]: updated };
    });
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const toggleFilterSection = (section: string) => {
    setExpandedFilters(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const getActiveFiltersCount = (): number => {
    return (
      filters.types.length +
      filters.levels.length +
      filters.skills.length +
      filters.language.length +
      filters.features.length +
      (filters.rating > 0 ? 1 : 0) +
      (filters.priceRange[0] !== INITIAL_FILTERS.priceRange[0] || filters.priceRange[1] !== INITIAL_FILTERS.priceRange[1] ? 1 : 0)
    );
  };

  const handleResultClick = (result: SearchResult) => {
    switch (result.type) {
      case 'course':
        navigate(`/courses/${result.id}`);
        break;
      case 'instructor':
        navigate(`/instructors/${result.id}`);
        break;
      case 'article':
        navigate(`/articles/${result.id}`);
        break;
      case 'video':
        navigate(`/videos/${result.id}`);
        break;
    }
  };

  const renderResult = (result: SearchResult) => {
    const isGrid = viewMode === 'grid';

    if (result.type === 'course') {
      return (
        <Card
          key={result.id}
          className={cn(
            'cursor-pointer hover:shadow-lg transition-all group',
            isGrid ? '' : 'flex'
          )}
          onClick={() => handleResultClick(result)}
        >
          <div className={cn(isGrid ? 'relative' : 'flex-shrink-0')}>
            <img
              src={result.thumbnail}
              alt={result.title}
              className={cn(
                'object-cover',
                isGrid ? 'w-full h-48 rounded-t-lg' : 'w-64 h-40 rounded-l-lg'
              )}
            />
            {result.level && (
              <Badge
                className="absolute top-3 left-3"
                variant={result.level === 'beginner' ? 'success' : result.level === 'intermediate' ? 'warning' : 'error'}
              >
                {result.level}
              </Badge>
            )}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="bg-white hover:bg-gray-100"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle bookmark
                }}
              >
                <Bookmark className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="bg-white hover:bg-gray-100"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle share
                }}
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <CardBody className={cn('p-4', !isGrid && 'flex-1')}>
            <h3 className={cn('font-semibold text-gray-900 mb-2', isGrid ? 'text-lg' : 'text-xl')}>
              {result.title}
            </h3>
            <p className={cn('text-gray-600 mb-3', isGrid ? 'text-sm line-clamp-2' : 'line-clamp-3')}>
              {result.description}
            </p>

            {result.instructor && (
              <div className="flex items-center gap-2 mb-3">
                <Avatar src={result.instructor.avatar} alt={result.instructor.name} size="sm" />
                <span className="text-sm text-gray-700">{result.instructor.name}</span>
              </div>
            )}

            <div className={cn('flex items-center gap-4 text-sm text-gray-600 mb-3', !isGrid && 'flex-wrap')}>
              {result.rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="font-semibold">{result.rating.toFixed(1)}</span>
                  <span>({formatNumber(result.reviews || 0)})</span>
                </div>
              )}
              {result.students && (
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{formatNumber(result.students)}</span>
                </div>
              )}
              {result.duration && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(result.duration)}</span>
                </div>
              )}
            </div>

            {result.skills && result.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {result.skills.slice(0, isGrid ? 3 : 5).map(skill => (
                  <Badge key={skill} variant="secondary" size="sm">
                    {skill}
                  </Badge>
                ))}
                {result.skills.length > (isGrid ? 3 : 5) && (
                  <Badge variant="secondary" size="sm">
                    +{result.skills.length - (isGrid ? 3 : 5)} more
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t">
              {result.price !== undefined && (
                <span className="text-2xl font-bold text-primary-600">
                  {result.price === 0 ? 'Free' : formatCurrency(result.price)}
                </span>
              )}
              <Button size="sm">
                View Course
              </Button>
            </div>
          </CardBody>
        </Card>
      );
    }

    if (result.type === 'instructor') {
      return (
        <Card
          key={result.id}
          className="cursor-pointer hover:shadow-lg transition-all"
          onClick={() => handleResultClick(result)}
        >
          <CardBody className="p-6">
            <div className="flex gap-4">
              <Avatar src={result.thumbnail} alt={result.title} size="xl" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{result.title}</h3>
                <p className="text-gray-600 mb-3">{result.bio}</p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary-600">{result.courses}</p>
                    <p className="text-sm text-gray-600">Courses</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary-600">{formatNumber(result.totalStudents || 0)}</p>
                    <p className="text-sm text-gray-600">Students</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary-600">{result.averageRating?.toFixed(1)}</p>
                    <p className="text-sm text-gray-600">Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      );
    }

    if (result.type === 'article') {
      return (
        <Card
          key={result.id}
          className="cursor-pointer hover:shadow-lg transition-all"
          onClick={() => handleResultClick(result)}
        >
          <div className="flex gap-4">
            <img
              src={result.thumbnail}
              alt={result.title}
              className="w-48 h-32 object-cover rounded-l-lg flex-shrink-0"
            />
            <CardBody className="p-4 flex-1">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Article</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{result.title}</h3>
              <p className="text-gray-600 mb-3 line-clamp-2">{result.description}</p>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>By {result.author}</span>
                {result.readTime && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{result.readTime} min read</span>
                  </div>
                )}
              </div>
            </CardBody>
          </div>
        </Card>
      );
    }

    if (result.type === 'video') {
      return (
        <Card
          key={result.id}
          className="cursor-pointer hover:shadow-lg transition-all group"
          onClick={() => handleResultClick(result)}
        >
          <div className="relative">
            <img
              src={result.thumbnail}
              alt={result.title}
              className="w-full h-48 object-cover rounded-t-lg"
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Play className="w-16 h-16 text-white" />
            </div>
            {result.duration && (
              <Badge className="absolute bottom-3 right-3 bg-black bg-opacity-80 text-white">
                {formatDuration(result.duration)}
              </Badge>
            )}
          </div>
          <CardBody className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Video className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Video</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{result.title}</h3>
            <p className="text-sm text-gray-600 mb-3">{result.channelName}</p>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {result.views && (
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{formatNumber(result.views)} views</span>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          {/* Search Bar */}
          <div className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for courses, instructors, articles..."
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              Filters
              {getActiveFiltersCount() > 0 && (
                <Badge variant="primary" size="sm" className="ml-2">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </Button>
          </div>

          {/* Popular Searches */}
          {!query && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">Popular:</span>
              {popularSearches.map(search => (
                <button
                  key={search}
                  onClick={() => setQuery(search)}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          )}

          {/* Results Summary */}
          {query && (
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-4">
                <p className="text-gray-700">
                  <span className="font-semibold">{formatNumber(results.length)}</span> results for "{query}"
                </p>
                {getActiveFiltersCount() > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-1" />
                    Clear filters
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Sort */}
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>

                {/* View Mode */}
                <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'px-3 py-2 transition-colors',
                      viewMode === 'grid' ? 'bg-primary-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'px-3 py-2 transition-colors',
                      viewMode === 'list' ? 'bg-primary-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="w-80 flex-shrink-0">
              <Card className="sticky top-24">
                <CardBody className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg">Filters</h3>
                    {getActiveFiltersCount() > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear all
                      </Button>
                    )}
                  </div>

                  <div className="space-y-4">
                    {/* Type */}
                    <div>
                      <button
                        onClick={() => toggleFilterSection('type')}
                        className="w-full flex items-center justify-between py-2 font-medium"
                      >
                        <span>Content Type</span>
                        {expandedFilters.includes('type') ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      {expandedFilters.includes('type') && (
                        <div className="space-y-2 mt-2">
                          {availableFilters.types.map(type => (
                            <label key={type} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={filters.types.includes(type)}
                                onChange={() => toggleArrayFilter('types', type)}
                                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                              />
                              <span className="text-sm capitalize">{type}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Level */}
                    <div>
                      <button
                        onClick={() => toggleFilterSection('level')}
                        className="w-full flex items-center justify-between py-2 font-medium"
                      >
                        <span>Level</span>
                        {expandedFilters.includes('level') ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      {expandedFilters.includes('level') && (
                        <div className="space-y-2 mt-2">
                          {availableFilters.levels.map(level => (
                            <label key={level} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={filters.levels.includes(level)}
                                onChange={() => toggleArrayFilter('levels', level)}
                                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                              />
                              <span className="text-sm capitalize">{level}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Rating */}
                    <div>
                      <button
                        onClick={() => toggleFilterSection('rating')}
                        className="w-full flex items-center justify-between py-2 font-medium"
                      >
                        <span>Rating</span>
                        {expandedFilters.includes('rating') ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      {expandedFilters.includes('rating') && (
                        <div className="space-y-2 mt-2">
                          {[4.5, 4.0, 3.5, 3.0].map(rating => (
                            <button
                              key={rating}
                              onClick={() => handleFilterChange('rating', rating)}
                              className={cn(
                                'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                                filters.rating === rating
                                  ? 'bg-primary-50 text-primary-700 font-semibold'
                                  : 'hover:bg-gray-50'
                              )}
                            >
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span>{rating} & up</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Price Range */}
                    <div>
                      <button
                        onClick={() => toggleFilterSection('price')}
                        className="w-full flex items-center justify-between py-2 font-medium"
                      >
                        <span>Price</span>
                        {expandedFilters.includes('price') ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      {expandedFilters.includes('price') && (
                        <div className="space-y-3 mt-2">
                          <div className="flex items-center gap-3">
                            <Input
                              type="number"
                              value={filters.priceRange[0]}
                              onChange={(e) =>
                                handleFilterChange('priceRange', [Number(e.target.value), filters.priceRange[1]])
                              }
                              placeholder="Min"
                              className="text-sm"
                            />
                            <span className="text-gray-500">-</span>
                            <Input
                              type="number"
                              value={filters.priceRange[1]}
                              onChange={(e) =>
                                handleFilterChange('priceRange', [filters.priceRange[0], Number(e.target.value)])
                              }
                              placeholder="Max"
                              className="text-sm"
                            />
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="1000"
                            value={filters.priceRange[1]}
                            onChange={(e) =>
                              handleFilterChange('priceRange', [filters.priceRange[0], Number(e.target.value)])
                            }
                            className="w-full accent-primary-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}

          {/* Results */}
          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Spinner size="lg" />
                <span className="ml-3 text-lg">Searching...</span>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-20">
                <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {query ? 'No results found' : 'Start searching'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {query
                    ? 'Try adjusting your search or filters'
                    : 'Enter a query to search for courses, instructors, and more'}
                </p>
                {query && getActiveFiltersCount() > 0 && (
                  <Button onClick={clearFilters}>Clear Filters</Button>
                )}
              </div>
            ) : (
              <div className={cn(
                'grid gap-6',
                viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
              )}>
                {results.map(renderResult)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
