import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Send,
  Edit,
  Trash2,
  Flag,
  Pin,
  Lock,
  Unlock,
  Star,
  Filter,
  Search,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  Eye,
  Bookmark,
  Share2,
  MoreHorizontal,
  Image as ImageIcon,
  Paperclip,
  Tag,
  ArrowUp,
  Award,
  Zap,
} from 'lucide-react';
import { Button, Card, CardHeader, CardBody, Badge, Avatar, Input, Spinner, Alert, Modal, Dropdown } from '../components/ui';
import { useAuth, useDebounce } from '../hooks';
import { formatDate, formatNumber } from '../utils/format';
import { cn } from '../utils/helpers';

interface User {
  id: string;
  name: string;
  avatar: string;
  role: string;
  reputation: number;
  badges: string[];
}

interface Thread {
  id: string;
  title: string;
  content: string;
  author: User;
  category: string;
  tags: string[];
  views: number;
  replies: number;
  likes: number;
  isPinned: boolean;
  isLocked: boolean;
  isSolved: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastReply?: {
    author: User;
    createdAt: Date;
  };
}

interface Reply {
  id: string;
  threadId: string;
  content: string;
  author: User;
  likes: number;
  dislikes: number;
  isAccepted: boolean;
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
  }>;
  replies?: Reply[];
}

type SortBy = 'latest' | 'popular' | 'trending' | 'unanswered' | 'solved';
type FilterBy = 'all' | 'my-threads' | 'my-replies' | 'bookmarked' | 'following';

export const DiscussionForumPage: React.FC = () => {
  const { courseId } = useParams<{ courseId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  
  // State
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [posting, setPosting] = useState(false);
  
  // Filters and Search
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [sortBy, setSortBy] = useState<SortBy>('latest');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // Modals
  const [showNewThreadModal, setShowNewThreadModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Forms
  const [newThreadForm, setNewThreadForm] = useState({
    title: '',
    content: '',
    category: '',
    tags: [] as string[],
  });
  const [replyContent, setReplyContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<Reply | null>(null);
  
  // UI
  const [showSidebar, setShowSidebar] = useState(true);
  const replyInputRef = useRef<HTMLTextAreaElement>(null);

  // Categories
  const categories = [
    { id: 'all', name: 'All Categories', icon: MessageSquare, count: 234 },
    { id: 'general', name: 'General Discussion', icon: Users, count: 89 },
    { id: 'help', name: 'Help & Support', icon: AlertCircle, count: 56 },
    { id: 'assignments', name: 'Assignments', icon: Paperclip, count: 43 },
    { id: 'projects', name: 'Projects', icon: Star, count: 28 },
    { id: 'resources', name: 'Resources', icon: Bookmark, count: 18 },
  ];

  // Popular tags
  const popularTags = [
    'javascript', 'react', 'node.js', 'api', 'database',
    'authentication', 'deployment', 'testing', 'performance', 'security'
  ];

  useEffect(() => {
    loadThreads();
  }, [debouncedSearch, sortBy, filterBy, selectedCategory, selectedTags, courseId]);

  useEffect(() => {
    const threadId = searchParams.get('thread');
    if (threadId) {
      loadThread(threadId);
    }
  }, [searchParams]);

  const loadThreads = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock data
      const mockThreads: Thread[] = Array.from({ length: 20 }, (_, i) => ({
        id: `thread-${i}`,
        title: [
          'How to implement authentication in React?',
          'Best practices for state management',
          'Need help with API integration',
          'Understanding hooks and lifecycle',
          'Deployment issues with Vercel',
          'Performance optimization tips',
          'Error handling strategies',
          'Database design questions',
          'TypeScript migration guide',
          'Testing React components'
        ][i % 10],
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        author: {
          id: `user-${i}`,
          name: ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams'][i % 4],
          avatar: `https://i.pravatar.cc/150?img=${i}`,
          role: ['student', 'instructor', 'student', 'instructor'][i % 4],
          reputation: Math.floor(Math.random() * 1000) + 100,
          badges: ['helper', 'contributor'].slice(0, Math.floor(Math.random() * 3)),
        },
        category: ['general', 'help', 'assignments', 'projects'][i % 4],
        tags: popularTags.slice(0, Math.floor(Math.random() * 3) + 1),
        views: Math.floor(Math.random() * 1000) + 50,
        replies: Math.floor(Math.random() * 50),
        likes: Math.floor(Math.random() * 100),
        isPinned: i < 2,
        isLocked: i === 7,
        isSolved: i % 3 === 0,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
        lastReply: i % 2 === 0 ? {
          author: {
            id: `user-${i + 1}`,
            name: 'Reply User',
            avatar: `https://i.pravatar.cc/150?img=${i + 1}`,
            role: 'student',
            reputation: 500,
            badges: [],
          },
          createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
        } : undefined,
      }));

      setThreads(mockThreads);
    } catch (error) {
      console.error('Failed to load threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadThread = async (threadId: string) => {
    try {
      setLoadingReplies(true);
      const thread = threads.find(t => t.id === threadId);
      if (thread) {
        setSelectedThread(thread);
        
        // Load replies
        await new Promise(resolve => setTimeout(resolve, 300));
        const mockReplies: Reply[] = Array.from({ length: thread.replies }, (_, i) => ({
          id: `reply-${i}`,
          threadId: thread.id,
          content: 'This is a reply to the thread. Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          author: {
            id: `user-${i}`,
            name: ['John Doe', 'Jane Smith', 'Bob Johnson'][i % 3],
            avatar: `https://i.pravatar.cc/150?img=${i}`,
            role: ['student', 'instructor'][i % 2],
            reputation: Math.floor(Math.random() * 1000) + 100,
            badges: [],
          },
          likes: Math.floor(Math.random() * 50),
          dislikes: Math.floor(Math.random() * 10),
          isAccepted: i === 0 && thread.isSolved,
          isEdited: i % 5 === 0,
          createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000),
          attachments: i % 3 === 0 ? [{
            id: `attachment-${i}`,
            name: 'screenshot.png',
            url: '#',
            type: 'image/png',
          }] : undefined,
          replies: i < 3 ? Array.from({ length: Math.floor(Math.random() * 3) }, (_, j) => ({
            id: `reply-${i}-${j}`,
            threadId: thread.id,
            content: 'Nested reply content here.',
            author: {
              id: `user-${i + j}`,
              name: 'Nested User',
              avatar: `https://i.pravatar.cc/150?img=${i + j}`,
              role: 'student',
              reputation: 200,
              badges: [],
            },
            likes: Math.floor(Math.random() * 20),
            dislikes: 0,
            isAccepted: false,
            isEdited: false,
            createdAt: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000),
            updatedAt: new Date(Date.now() - Math.random() * 6 * 60 * 60 * 1000),
          })) : undefined,
        }));

        setReplies(mockReplies);
      }
    } catch (error) {
      console.error('Failed to load thread:', error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const handleCreateThread = async () => {
    if (!newThreadForm.title.trim() || !newThreadForm.content.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setPosting(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newThread: Thread = {
        id: `thread-${Date.now()}`,
        title: newThreadForm.title,
        content: newThreadForm.content,
        author: {
          id: user!.id,
          name: user!.name,
          avatar: user!.avatar || `https://i.pravatar.cc/150?u=${user!.id}`,
          role: user!.role,
          reputation: 0,
          badges: [],
        },
        category: newThreadForm.category || 'general',
        tags: newThreadForm.tags,
        views: 0,
        replies: 0,
        likes: 0,
        isPinned: false,
        isLocked: false,
        isSolved: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setThreads([newThread, ...threads]);
      setShowNewThreadModal(false);
      setNewThreadForm({ title: '', content: '', category: '', tags: [] });
      
      // Open the new thread
      setSearchParams({ thread: newThread.id });
    } catch (error) {
      console.error('Failed to create thread:', error);
      alert('Failed to create thread. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const handleReply = async () => {
    if (!replyContent.trim()) {
      alert('Please enter a reply');
      return;
    }

    try {
      setPosting(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      const newReply: Reply = {
        id: `reply-${Date.now()}`,
        threadId: selectedThread!.id,
        content: replyContent,
        author: {
          id: user!.id,
          name: user!.name,
          avatar: user!.avatar || `https://i.pravatar.cc/150?u=${user!.id}`,
          role: user!.role,
          reputation: 0,
          badges: [],
        },
        likes: 0,
        dislikes: 0,
        isAccepted: false,
        isEdited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (replyingTo) {
        // Add as nested reply
        setReplies(replies.map(r => {
          if (r.id === replyingTo.id) {
            return {
              ...r,
              replies: [...(r.replies || []), newReply],
            };
          }
          return r;
        }));
      } else {
        // Add as top-level reply
        setReplies([...replies, newReply]);
      }

      // Update thread reply count
      setThreads(threads.map(t => 
        t.id === selectedThread!.id 
          ? { ...t, replies: t.replies + 1, updatedAt: new Date() }
          : t
      ));

      setReplyContent('');
      setReplyingTo(null);
      setShowReplyModal(false);
    } catch (error) {
      console.error('Failed to post reply:', error);
      alert('Failed to post reply. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (replyId: string) => {
    setReplies(replies.map(r => 
      r.id === replyId ? { ...r, likes: r.likes + 1 } : r
    ));
  };

  const handleAcceptReply = async (replyId: string) => {
    setReplies(replies.map(r => ({
      ...r,
      isAccepted: r.id === replyId,
    })));

    if (selectedThread) {
      setThreads(threads.map(t =>
        t.id === selectedThread.id ? { ...t, isSolved: true } : t
      ));
      setSelectedThread({ ...selectedThread, isSolved: true });
    }
  };

  const handlePinThread = async (threadId: string) => {
    setThreads(threads.map(t =>
      t.id === threadId ? { ...t, isPinned: !t.isPinned } : t
    ));
  };

  const handleLockThread = async (threadId: string) => {
    setThreads(threads.map(t =>
      t.id === threadId ? { ...t, isLocked: !t.isLocked } : t
    ));
    if (selectedThread?.id === threadId) {
      setSelectedThread({ ...selectedThread, isLocked: !selectedThread.isLocked });
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    if (!confirm('Are you sure you want to delete this thread?')) return;
    
    setThreads(threads.filter(t => t.id !== threadId));
    if (selectedThread?.id === threadId) {
      setSelectedThread(null);
      setSearchParams({});
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    if (!confirm('Are you sure you want to delete this reply?')) return;
    
    setReplies(replies.filter(r => r.id !== replyId));
  };

  const sortedAndFilteredThreads = threads
    .filter(thread => {
      // Category filter
      if (selectedCategory !== 'all' && thread.category !== selectedCategory) return false;
      
      // Tag filter
      if (selectedTags.length > 0 && !selectedTags.some(tag => thread.tags.includes(tag))) return false;
      
      // Search filter
      if (debouncedSearch) {
        const search = debouncedSearch.toLowerCase();
        return (
          thread.title.toLowerCase().includes(search) ||
          thread.content.toLowerCase().includes(search) ||
          thread.tags.some(tag => tag.toLowerCase().includes(search))
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.likes - a.likes;
        case 'trending':
          return (b.views + b.replies * 2) - (a.views + a.replies * 2);
        case 'unanswered':
          return a.replies - b.replies;
        case 'solved':
          return Number(b.isSolved) - Number(a.isSolved);
        case 'latest':
        default:
          return b.updatedAt.getTime() - a.updatedAt.getTime();
      }
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* New Thread Modal */}
      <Modal
        isOpen={showNewThreadModal}
        onClose={() => setShowNewThreadModal(false)}
        title="Create New Thread"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <Input
              value={newThreadForm.title}
              onChange={(e) => setNewThreadForm({ ...newThreadForm, title: e.target.value })}
              placeholder="Enter thread title..."
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              value={newThreadForm.category}
              onChange={(e) => setNewThreadForm({ ...newThreadForm, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select category</option>
              {categories.filter(c => c.id !== 'all').map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Content *
            </label>
            <textarea
              value={newThreadForm.content}
              onChange={(e) => setNewThreadForm({ ...newThreadForm, content: e.target.value })}
              placeholder="Describe your question or topic in detail..."
              rows={10}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {popularTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    if (newThreadForm.tags.includes(tag)) {
                      setNewThreadForm({
                        ...newThreadForm,
                        tags: newThreadForm.tags.filter(t => t !== tag)
                      });
                    } else if (newThreadForm.tags.length < 5) {
                      setNewThreadForm({
                        ...newThreadForm,
                        tags: [...newThreadForm.tags, tag]
                      });
                    }
                  }}
                  className={cn(
                    'px-3 py-1 rounded-full text-sm transition-colors',
                    newThreadForm.tags.includes(tag)
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500">
              Select up to 5 tags (selected: {newThreadForm.tags.length})
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowNewThreadModal(false)}
              disabled={posting}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateThread} disabled={posting}>
              {posting ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Creating...
                </>
              ) : (
                'Create Thread'
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Discussion Forum</h1>
              <p className="text-gray-600 mt-1">
                Ask questions, share knowledge, and connect with the community
              </p>
            </div>
            <Button onClick={() => setShowNewThreadModal(true)}>
              <MessageSquare className="w-4 h-4 mr-2" />
              New Thread
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search threads..."
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="latest">Latest</option>
                <option value="popular">Popular</option>
                <option value="trending">Trending</option>
                <option value="unanswered">Unanswered</option>
                <option value="solved">Solved</option>
              </select>

              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          {showSidebar && (
            <div className="lg:col-span-1">
              <div className="space-y-4">
                {/* Categories */}
                <Card>
                  <CardHeader>
                    <h3 className="font-semibold">Categories</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-1">
                      {categories.map(category => {
                        const Icon = category.icon;
                        return (
                          <button
                            key={category.id}
                            onClick={() => setSelectedCategory(category.id)}
                            className={cn(
                              'w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors',
                              selectedCategory === category.id
                                ? 'bg-primary-50 text-primary-700'
                                : 'hover:bg-gray-50'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <span className="text-sm font-medium">{category.name}</span>
                            </div>
                            <span className="text-xs text-gray-500">{category.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </CardBody>
                </Card>

                {/* Popular Tags */}
                <Card>
                  <CardHeader>
                    <h3 className="font-semibold">Popular Tags</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="flex flex-wrap gap-2">
                      {popularTags.map(tag => (
                        <button
                          key={tag}
                          onClick={() => {
                            if (selectedTags.includes(tag)) {
                              setSelectedTags(selectedTags.filter(t => t !== tag));
                            } else {
                              setSelectedTags([...selectedTags, tag]);
                            }
                          }}
                          className={cn(
                            'px-3 py-1 rounded-full text-xs transition-colors',
                            selectedTags.includes(tag)
                              ? 'bg-primary-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          )}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Stats */}
                <Card>
                  <CardHeader>
                    <h3 className="font-semibold">Forum Stats</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Threads</span>
                        <span className="font-semibold">1,234</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Replies</span>
                        <span className="font-semibold">5,678</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Active Users</span>
                        <span className="font-semibold">892</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Solved Rate</span>
                        <span className="font-semibold text-green-600">78%</span>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          )}

          {/* Thread List or Thread View */}
          <div className={cn('lg:col-span-3', showSidebar && 'lg:col-span-3')}>
            {selectedThread ? (
              /* Thread View */
              <div className="space-y-6">
                {/* Back Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedThread(null);
                    setSearchParams({});
                  }}
                >
                  <ArrowUp className="w-4 h-4 mr-2 rotate-[-90deg]" />
                  Back to Threads
                </Button>

                {/* Thread Content */}
                <Card>
                  <CardBody className="p-6">
                    {/* Thread Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {selectedThread.isPinned && (
                            <Badge variant="warning">
                              <Pin className="w-3 h-3 mr-1" />
                              Pinned
                            </Badge>
                          )}
                          {selectedThread.isLocked && (
                            <Badge variant="error">
                              <Lock className="w-3 h-3 mr-1" />
                              Locked
                            </Badge>
                          )}
                          {selectedThread.isSolved && (
                            <Badge variant="success">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Solved
                            </Badge>
                          )}
                          <Badge>{selectedThread.category}</Badge>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                          {selectedThread.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Avatar
                              src={selectedThread.author.avatar}
                              alt={selectedThread.author.name}
                              size="sm"
                            />
                            <span className="font-medium">{selectedThread.author.name}</span>
                            {selectedThread.author.role === 'instructor' && (
                              <Badge variant="primary" size="sm">Instructor</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDate(selectedThread.createdAt)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {formatNumber(selectedThread.views)} views
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <Dropdown
                        trigger={
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        }
                        items={[
                          {
                            label: selectedThread.isPinned ? 'Unpin' : 'Pin',
                            icon: Pin,
                            onClick: () => handlePinThread(selectedThread.id),
                          },
                          {
                            label: selectedThread.isLocked ? 'Unlock' : 'Lock',
                            icon: selectedThread.isLocked ? Unlock : Lock,
                            onClick: () => handleLockThread(selectedThread.id),
                          },
                          {
                            label: 'Share',
                            icon: Share2,
                            onClick: () => {},
                          },
                          {
                            label: 'Report',
                            icon: Flag,
                            onClick: () => {},
                            className: 'text-red-600',
                          },
                          {
                            label: 'Delete',
                            icon: Trash2,
                            onClick: () => handleDeleteThread(selectedThread.id),
                            className: 'text-red-600',
                          },
                        ]}
                      />
                    </div>

                    {/* Thread Body */}
                    <div className="prose prose-sm max-w-none mb-4">
                      {selectedThread.content}
                    </div>

                    {/* Tags */}
                    {selectedThread.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedThread.tags.map(tag => (
                          <Badge key={tag} variant="secondary">
                            <Tag className="w-3 h-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Thread Actions */}
                    <div className="flex items-center gap-4 pt-4 border-t">
                      <Button variant="ghost" size="sm">
                        <ThumbsUp className="w-4 h-4 mr-2" />
                        {selectedThread.likes}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Bookmark className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </CardBody>
                </Card>

                {/* Replies */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold">
                        {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
                      </h2>
                      {!selectedThread.isLocked && (
                        <Button size="sm" onClick={() => setShowReplyModal(true)}>
                          <Reply className="w-4 h-4 mr-2" />
                          Reply
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardBody>
                    {loadingReplies ? (
                      <div className="flex justify-center py-8">
                        <Spinner size="lg" />
                      </div>
                    ) : replies.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        No replies yet. Be the first to reply!
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {replies.map((reply, index) => (
                          <div key={reply.id} className={cn(
                            'border-l-4 pl-4',
                            reply.isAccepted ? 'border-green-500 bg-green-50/50' : 'border-gray-200'
                          )}>
                            <div className="flex items-start gap-4">
                              <Avatar
                                src={reply.author.avatar}
                                alt={reply.author.name}
                                size="md"
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-semibold">{reply.author.name}</span>
                                  {reply.author.role === 'instructor' && (
                                    <Badge variant="primary" size="sm">Instructor</Badge>
                                  )}
                                  {reply.isAccepted && (
                                    <Badge variant="success" size="sm">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Accepted Answer
                                    </Badge>
                                  )}
                                  <span className="text-sm text-gray-500">
                                    {formatDate(reply.createdAt)}
                                  </span>
                                  {reply.isEdited && (
                                    <span className="text-xs text-gray-400">(edited)</span>
                                  )}
                                </div>
                                
                                <div className="prose prose-sm max-w-none mb-3">
                                  {reply.content}
                                </div>

                                {reply.attachments && reply.attachments.length > 0 && (
                                  <div className="mb-3 space-y-2">
                                    {reply.attachments.map(attachment => (
                                      <a
                                        key={attachment.id}
                                        href={attachment.url}
                                        className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                                      >
                                        <Paperclip className="w-4 h-4" />
                                        {attachment.name}
                                      </a>
                                    ))}
                                  </div>
                                )}

                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleLike(reply.id)}
                                  >
                                    <ThumbsUp className="w-4 h-4 mr-1" />
                                    {reply.likes}
                                  </Button>
                                  <Button variant="ghost" size="sm">
                                    <ThumbsDown className="w-4 h-4 mr-1" />
                                    {reply.dislikes}
                                  </Button>
                                  {!selectedThread.isLocked && (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setReplyingTo(reply);
                                          setShowReplyModal(true);
                                        }}
                                      >
                                        <Reply className="w-4 h-4 mr-1" />
                                        Reply
                                      </Button>
                                      {user?.role === 'instructor' && !selectedThread.isSolved && (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleAcceptReply(reply.id)}
                                          className="text-green-600 hover:text-green-700"
                                        >
                                          <CheckCircle className="w-4 h-4 mr-1" />
                                          Accept
                                        </Button>
                                      )}
                                    </>
                                  )}
                                  {user?.id === reply.author.id && (
                                    <>
                                      <Button variant="ghost" size="sm">
                                        <Edit className="w-4 h-4 mr-1" />
                                        Edit
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDeleteReply(reply.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4 mr-1" />
                                        Delete
                                      </Button>
                                    </>
                                  )}
                                </div>

                                {/* Nested Replies */}
                                {reply.replies && reply.replies.length > 0 && (
                                  <div className="mt-4 ml-6 space-y-4 border-l-2 border-gray-200 pl-4">
                                    {reply.replies.map(nestedReply => (
                                      <div key={nestedReply.id} className="flex items-start gap-3">
                                        <Avatar
                                          src={nestedReply.author.avatar}
                                          alt={nestedReply.author.name}
                                          size="sm"
                                        />
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-1">
                                            <span className="font-medium text-sm">{nestedReply.author.name}</span>
                                            <span className="text-xs text-gray-500">
                                              {formatDate(nestedReply.createdAt)}
                                            </span>
                                          </div>
                                          <p className="text-sm text-gray-700">{nestedReply.content}</p>
                                          <div className="flex items-center gap-2 mt-2">
                                            <Button variant="ghost" size="sm">
                                              <ThumbsUp className="w-3 h-3 mr-1" />
                                              {nestedReply.likes}
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardBody>
                </Card>

                {/* Quick Reply */}
                {!selectedThread.isLocked && (
                  <Card>
                    <CardBody className="p-4">
                      <textarea
                        ref={replyInputRef}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write your reply..."
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                      />
                      <div className="flex justify-end gap-2 mt-3">
                        <Button variant="outline" size="sm">
                          <Paperclip className="w-4 h-4 mr-2" />
                          Attach
                        </Button>
                        <Button size="sm" onClick={handleReply} disabled={posting || !replyContent.trim()}>
                          {posting ? (
                            <>
                              <Spinner size="sm" className="mr-2" />
                              Posting...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Post Reply
                            </>
                          )}
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                )}
              </div>
            ) : (
              /* Thread List */
              <div className="space-y-3">
                {loading ? (
                  <div className="flex justify-center py-12">
                    <Spinner size="lg" />
                  </div>
                ) : sortedAndFilteredThreads.length === 0 ? (
                  <Card>
                    <CardBody className="text-center py-12">
                      <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No threads found</h3>
                      <p className="text-gray-600 mb-4">
                        {debouncedSearch || selectedTags.length > 0
                          ? 'Try adjusting your search or filters'
                          : 'Be the first to start a discussion!'}
                      </p>
                      <Button onClick={() => setShowNewThreadModal(true)}>
                        Create First Thread
                      </Button>
                    </CardBody>
                  </Card>
                ) : (
                  sortedAndFilteredThreads.map(thread => (
                    <Card
                      key={thread.id}
                      className="hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => setSearchParams({ thread: thread.id })}
                    >
                      <CardBody className="p-4">
                        <div className="flex gap-4">
                          <Avatar
                            src={thread.author.avatar}
                            alt={thread.author.name}
                            size="md"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  {thread.isPinned && <Pin className="w-4 h-4 text-yellow-600" />}
                                  {thread.isLocked && <Lock className="w-4 h-4 text-red-600" />}
                                  {thread.isSolved && <CheckCircle className="w-4 h-4 text-green-600" />}
                                  <h3 className="font-semibold text-gray-900 truncate">{thread.title}</h3>
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-2">{thread.content}</p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                              <span className="font-medium">{thread.author.name}</span>
                              <Badge size="sm">{thread.category}</Badge>
                              {thread.tags.slice(0, 2).map(tag => (
                                <span key={tag} className="text-xs text-primary-600">#{tag}</span>
                              ))}
                              <div className="flex items-center gap-4 ml-auto">
                                <div className="flex items-center gap-1">
                                  <ThumbsUp className="w-4 h-4" />
                                  <span>{thread.likes}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <MessageSquare className="w-4 h-4" />
                                  <span>{thread.replies}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Eye className="w-4 h-4" />
                                  <span>{formatNumber(thread.views)}</span>
                                </div>
                                <span className="text-xs">{formatDate(thread.updatedAt)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reply Modal */}
      <Modal
        isOpen={showReplyModal}
        onClose={() => {
          setShowReplyModal(false);
          setReplyingTo(null);
        }}
        title={replyingTo ? `Reply to ${replyingTo.author.name}` : 'Post Reply'}
      >
        <div className="space-y-4">
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write your reply..."
            rows={8}
            autoFocus
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          />
          
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowReplyModal(false);
                setReplyingTo(null);
              }}
              disabled={posting}
            >
              Cancel
            </Button>
            <Button onClick={handleReply} disabled={posting || !replyContent.trim()}>
              {posting ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Post Reply
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DiscussionForumPage;
