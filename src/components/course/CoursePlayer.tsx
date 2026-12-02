import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  SkipBack,
  SkipForward,
  Rewind,
  FastForward,
  Download,
  Share2,
  Bookmark,
  MessageCircle,
  CheckCircle,
  Lock,
  Eye,
  Clock,
  List,
  Grid,
  FileText,
  Code,
  Image as ImageIcon,
  Link as LinkIcon,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  AlertCircle,
  Star,
  ThumbsUp,
  Flag,
} from 'lucide-react';
import { Button, Badge, Progress, Spinner, Card, CardBody, Dropdown } from '../ui';
import { formatDuration, formatDate } from '../../utils/format';
import { cn } from '../../utils/helpers';

interface LessonContent {
  id: string;
  type: 'video' | 'text' | 'quiz' | 'code' | 'resource';
  title: string;
  duration?: number;
  url?: string;
  content?: string;
  isCompleted?: boolean;
  isLocked?: boolean;
}

interface Section {
  id: string;
  title: string;
  lessons: LessonContent[];
  duration: number;
  completedLessons: number;
}

interface Note {
  id: string;
  timestamp: number;
  content: string;
  createdAt: Date;
}

interface Annotation {
  id: string;
  timestamp: number;
  type: 'question' | 'note' | 'bookmark';
  content: string;
  author: string;
  replies?: number;
}

interface PlayerSettings {
  playbackRate: number;
  quality: 'auto' | '1080p' | '720p' | '480p' | '360p';
  captions: boolean;
  captionsLanguage: string;
  autoplay: boolean;
  theater Mode: boolean;
}

interface CoursePlayerProps {
  courseId: string;
  sections: Section[];
  currentLessonId?: string;
  onLessonComplete?: (lessonId: string) => void;
  onLessonChange?: (lessonId: string) => void;
  onProgress?: (progress: number) => void;
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({
  courseId,
  sections,
  currentLessonId,
  onLessonComplete,
  onLessonChange,
  onProgress,
}) => {
  // Video ref
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // State
  const [currentLesson, setCurrentLesson] = useState<LessonContent | null>(null);
  const [currentSection, setCurrentSection] = useState<Section | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [loading, setLoading] = useState(false);

  // Settings
  const [settings, setSettings] = useState<PlayerSettings>({
    playbackRate: 1,
    quality: 'auto',
    captions: false,
    captionsLanguage: 'en',
    autoplay: false,
    theaterMode: false,
  });

  // UI State
  const [showSidebar, setShowSidebar] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'content' | 'notes' | 'discussions' | 'resources'>('content');
  const [showSettings, setShowSettings] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);

  // Control visibility timer
  const controlsTimerRef = useRef<NodeJS.Timeout>();

  // Initialize current lesson
  useEffect(() => {
    if (currentLessonId) {
      const lesson = findLessonById(currentLessonId);
      if (lesson) {
        loadLesson(lesson);
      }
    } else if (sections.length > 0 && sections[0].lessons.length > 0) {
      loadLesson(sections[0].lessons[0]);
    }
  }, [currentLessonId, sections]);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (onProgress) {
        onProgress((video.currentTime / video.duration) * 100);
      }
    };

    const handleDurationChange = () => {
      setDuration(video.duration);
    };

    const handleProgress = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const bufferedPercent = (bufferedEnd / video.duration) * 100;
        setBuffered(bufferedPercent);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      if (currentLesson && onLessonComplete) {
        onLessonComplete(currentLesson.id);
      }
      // Auto-play next lesson
      if (settings.autoplay) {
        playNextLesson();
      }
    };

    const handleLoadStart = () => setLoading(true);
    const handleCanPlay = () => setLoading(false);
    const handleWaiting = () => setLoading(true);
    const handlePlaying = () => setLoading(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('progress', handleProgress);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('progress', handleProgress);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
    };
  }, [currentLesson, settings.autoplay, onLessonComplete, onProgress]);

  // Playback rate change
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = settings.playbackRate;
    }
  }, [settings.playbackRate]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls && isPlaying) {
      controlsTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (controlsTimerRef.current) {
        clearTimeout(controlsTimerRef.current);
      }
    };
  }, [showControls, isPlaying]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          skip(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          skip(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          adjustVolume(0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          adjustVolume(-0.1);
          break;
        case 'j':
          e.preventDefault();
          skip(-10);
          break;
        case 'l':
          e.preventDefault();
          skip(10);
          break;
        case ',':
          if (e.shiftKey) {
            e.preventDefault();
            changePlaybackRate(-0.25);
          }
          break;
        case '.':
          if (e.shiftKey) {
            e.preventDefault();
            changePlaybackRate(0.25);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, volume, settings.playbackRate]);

  const findLessonById = (lessonId: string): LessonContent | null => {
    for (const section of sections) {
      const lesson = section.lessons.find(l => l.id === lessonId);
      if (lesson) return lesson;
    }
    return null;
  };

  const findSectionByLessonId = (lessonId: string): Section | null => {
    for (const section of sections) {
      if (section.lessons.some(l => l.id === lessonId)) {
        return section;
      }
    }
    return null;
  };

  const loadLesson = async (lesson: LessonContent) => {
    if (lesson.isLocked) {
      alert('This lesson is locked. Complete previous lessons to unlock.');
      return;
    }

    setLoading(true);
    setCurrentLesson(lesson);
    setCurrentSection(findSectionByLessonId(lesson.id));

    if (lesson.type === 'video' && lesson.url) {
      // Video would load automatically via src
      setLoading(false);
    } else {
      setLoading(false);
    }

    if (onLessonChange) {
      onLessonChange(lesson.id);
    }

    // Load notes for this lesson
    loadNotes(lesson.id);
  };

  const loadNotes = async (lessonId: string) => {
    // Mock notes data
    const mockNotes: Note[] = [
      {
        id: 'note-1',
        timestamp: 125,
        content: 'Important concept about React hooks',
        createdAt: new Date(Date.now() - 86400000),
      },
      {
        id: 'note-2',
        timestamp: 342,
        content: 'Remember to use useCallback for optimization',
        createdAt: new Date(Date.now() - 172800000),
      },
    ];
    setNotes(mockNotes);
  };

  const togglePlayPause = () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime += seconds;
  };

  const seekTo = (time: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
  };

  const adjustVolume = (delta: number) => {
    if (!videoRef.current) return;
    const newVolume = Math.max(0, Math.min(1, volume + delta));
    videoRef.current.volume = newVolume;
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
      videoRef.current.muted = false;
    }
  };

  const changePlaybackRate = (delta: number) => {
    const rates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
    const currentIndex = rates.indexOf(settings.playbackRate);
    const newIndex = Math.max(0, Math.min(rates.length - 1, currentIndex + Math.sign(delta)));
    setSettings(prev => ({ ...prev, playbackRate: rates[newIndex] }));
  };

  const playNextLesson = () => {
    if (!currentLesson || !currentSection) return;

    const currentIndex = currentSection.lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex < currentSection.lessons.length - 1) {
      // Next lesson in same section
      loadLesson(currentSection.lessons[currentIndex + 1]);
    } else {
      // First lesson of next section
      const sectionIndex = sections.findIndex(s => s.id === currentSection.id);
      if (sectionIndex < sections.length - 1) {
        const nextSection = sections[sectionIndex + 1];
        if (nextSection.lessons.length > 0) {
          loadLesson(nextSection.lessons[0]);
        }
      }
    }
  };

  const playPreviousLesson = () => {
    if (!currentLesson || !currentSection) return;

    const currentIndex = currentSection.lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex > 0) {
      // Previous lesson in same section
      loadLesson(currentSection.lessons[currentIndex - 1]);
    } else {
      // Last lesson of previous section
      const sectionIndex = sections.findIndex(s => s.id === currentSection.id);
      if (sectionIndex > 0) {
        const prevSection = sections[sectionIndex - 1];
        if (prevSection.lessons.length > 0) {
          loadLesson(prevSection.lessons[prevSection.lessons.length - 1]);
        }
      }
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !videoRef.current) return;

    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    seekTo(newTime);
  };

  const addNote = () => {
    if (!newNote.trim() || !currentLesson) return;

    const note: Note = {
      id: `note-${Date.now()}`,
      timestamp: currentTime,
      content: newNote,
      createdAt: new Date(),
    };

    setNotes([...notes, note]);
    setNewNote('');
  };

  const jumpToNoteTimestamp = (timestamp: number) => {
    seekTo(timestamp);
    if (!isPlaying && videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const deleteNote = (noteId: string) => {
    setNotes(notes.filter(n => n.id !== noteId));
  };

  const handleMouseMove = () => {
    setShowControls(true);
  };

  if (!currentLesson) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <Spinner size="lg" className="text-white" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative bg-black',
        settings.theaterMode ? 'max-w-full' : 'max-w-7xl mx-auto',
        isFullscreen && 'h-screen'
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(true)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
        {/* Video Player */}
        <div className={cn('relative', showSidebar ? 'lg:col-span-2' : 'lg:col-span-3')}>
          <div className="relative aspect-video bg-black">
            {currentLesson.type === 'video' ? (
              <>
                <video
                  ref={videoRef}
                  src={currentLesson.url}
                  className="w-full h-full"
                  onClick={togglePlayPause}
                />

                {/* Loading Spinner */}
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <Spinner size="lg" className="text-white" />
                  </div>
                )}

                {/* Play/Pause Overlay */}
                {!isPlaying && !loading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={togglePlayPause}
                      className="w-20 h-20 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
                    >
                      <Play className="w-10 h-10 text-white ml-1" />
                    </button>
                  </div>
                )}

                {/* Controls Overlay */}
                <div
                  className={cn(
                    'absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent transition-opacity',
                    showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  {/* Top Controls */}
                  <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowSidebar(!showSidebar)}
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        {showSidebar ? <ChevronRight className="w-5 h-5" /> : <List className="w-5 h-5" />}
                      </Button>
                      <div className="text-white">
                        <p className="font-semibold">{currentLesson.title}</p>
                        <p className="text-sm text-gray-300">{currentSection?.title}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        <Bookmark className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, theaterMode: !prev.theaterMode }))}
                        className="text-white hover:bg-white hover:bg-opacity-20"
                      >
                        {settings.theaterMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  {/* Bottom Controls */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    {/* Progress Bar */}
                    <div
                      ref={progressBarRef}
                      className="relative w-full h-1 bg-gray-600 rounded-full cursor-pointer mb-3 group"
                      onClick={handleProgressBarClick}
                    >
                      {/* Buffered */}
                      <div
                        className="absolute h-full bg-gray-400 rounded-full"
                        style={{ width: `${buffered}%` }}
                      />
                      {/* Progress */}
                      <div
                        className="absolute h-full bg-primary-500 rounded-full"
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      />
                      {/* Hover indicator */}
                      <div className="absolute -top-1 h-3 w-3 bg-primary-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ left: `${(currentTime / duration) * 100}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Left Controls */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={playPreviousLesson}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          <SkipBack className="w-5 h-5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => skip(-10)}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          <Rewind className="w-5 h-5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="lg"
                          onClick={togglePlayPause}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => skip(10)}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          <FastForward className="w-5 h-5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={playNextLesson}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          <SkipForward className="w-5 h-5" />
                        </Button>

                        {/* Volume */}
                        <div className="flex items-center gap-2 ml-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={toggleMute}
                            className="text-white hover:bg-white hover:bg-opacity-20"
                          >
                            {isMuted || volume === 0 ? (
                              <VolumeX className="w-5 h-5" />
                            ) : (
                              <Volume2 className="w-5 h-5" />
                            )}
                          </Button>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={isMuted ? 0 : volume}
                            onChange={(e) => {
                              const newVolume = parseFloat(e.target.value);
                              if (videoRef.current) {
                                videoRef.current.volume = newVolume;
                                setVolume(newVolume);
                                if (newVolume > 0 && isMuted) {
                                  setIsMuted(false);
                                  videoRef.current.muted = false;
                                }
                              }
                            }}
                            className="w-20 accent-primary-500"
                          />
                        </div>

                        {/* Time */}
                        <span className="text-white text-sm ml-2">
                          {formatDuration(currentTime)} / {formatDuration(duration)}
                        </span>
                      </div>

                      {/* Right Controls */}
                      <div className="flex items-center gap-2">
                        {/* Playback Speed */}
                        <Dropdown
                          trigger={
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white hover:bg-opacity-20"
                            >
                              {settings.playbackRate}x
                            </Button>
                          }
                          items={[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(rate => ({
                            label: `${rate}x`,
                            onClick: () => setSettings(prev => ({ ...prev, playbackRate: rate })),
                          }))}
                        />

                        {/* Quality */}
                        <Dropdown
                          trigger={
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white hover:bg-opacity-20"
                            >
                              {settings.quality}
                            </Button>
                          }
                          items={['auto', '1080p', '720p', '480p', '360p'].map(quality => ({
                            label: quality,
                            onClick: () => setSettings(prev => ({ ...prev, quality: quality as any })),
                          }))}
                        />

                        {/* Settings */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowSettings(!showSettings)}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          <Settings className="w-5 h-5" />
                        </Button>

                        {/* Fullscreen */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleFullscreen}
                          className="text-white hover:bg-white hover:bg-opacity-20"
                        >
                          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-white">
                <div className="text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Non-video content</p>
                  <p className="text-sm text-gray-400 mt-2">{currentLesson.type}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        {showSidebar && (
          <div className="bg-white border-l border-gray-200 lg:col-span-1 max-h-screen overflow-hidden flex flex-col">
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                {[
                  { id: 'content', label: 'Content', icon: List },
                  { id: 'notes', label: 'Notes', icon: FileText },
                  { id: 'discussions', label: 'Q&A', icon: MessageCircle },
                  { id: 'resources', label: 'Resources', icon: Download },
                ].map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSidebarTab(tab.id as any)}
                      className={cn(
                        'flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                        sidebarTab === tab.id
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      )}
                    >
                      <Icon className="w-4 h-4 mx-auto mb-1" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {sidebarTab === 'content' && (
                <div className="p-4 space-y-4">
                  {sections.map((section, sectionIndex) => (
                    <div key={section.id}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {sectionIndex + 1}. {section.title}
                        </h3>
                        <span className="text-xs text-gray-500">
                          {section.completedLessons}/{section.lessons.length}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {section.lessons.map((lesson, lessonIndex) => (
                          <button
                            key={lesson.id}
                            onClick={() => loadLesson(lesson)}
                            disabled={lesson.isLocked}
                            className={cn(
                              'w-full text-left p-3 rounded-lg flex items-center gap-3 transition-colors',
                              currentLesson?.id === lesson.id
                                ? 'bg-primary-50 border-2 border-primary-500'
                                : lesson.isLocked
                                ? 'bg-gray-50 cursor-not-allowed opacity-50'
                                : 'hover:bg-gray-50 border-2 border-transparent'
                            )}
                          >
                            <div className="flex-shrink-0">
                              {lesson.isCompleted ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : lesson.isLocked ? (
                                <Lock className="w-5 h-5 text-gray-400" />
                              ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {lessonIndex + 1}. {lesson.title}
                              </p>
                              {lesson.duration && (
                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                  <Clock className="w-3 h-3" />
                                  {formatDuration(lesson.duration)}
                                </p>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sidebarTab === 'notes' && (
                <div className="p-4 space-y-4">
                  <div className="space-y-3">
                    <textarea
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add a note at current timestamp..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
                    />
                    <Button
                      onClick={addNote}
                      disabled={!newNote.trim()}
                      size="sm"
                      fullWidth
                    >
                      Add Note at {formatDuration(currentTime)}
                    </Button>
                  </div>

                  <div className="space-y-3 mt-6">
                    {notes.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 text-sm">
                        No notes yet. Add your first note!
                      </div>
                    ) : (
                      notes.map(note => (
                        <Card key={note.id} className="hover:shadow-md transition-shadow">
                          <CardBody className="p-3">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <button
                                onClick={() => jumpToNoteTimestamp(note.timestamp)}
                                className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                              >
                                {formatDuration(note.timestamp)}
                              </button>
                              <button
                                onClick={() => deleteNote(note.id)}
                                className="text-gray-400 hover:text-red-600"
                              >
                                ×
                              </button>
                            </div>
                            <p className="text-sm text-gray-700">{note.content}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {formatDate(note.createdAt, 'relative')}
                            </p>
                          </CardBody>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              )}

              {sidebarTab === 'discussions' && (
                <div className="p-4 space-y-4">
                  <Button fullWidth>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Ask a Question
                  </Button>

                  <div className="space-y-3">
                    <div className="text-center py-8 text-gray-500 text-sm">
                      No questions yet for this lesson
                    </div>
                  </div>
                </div>
              )}

              {sidebarTab === 'resources' && (
                <div className="p-4 space-y-3">
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No downloadable resources for this lesson
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursePlayer;
