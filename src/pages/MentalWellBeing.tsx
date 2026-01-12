import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Leaf, 
  Play, 
  Pause, 
  Heart, 
  Brain, 
  Sparkles, 
  Wind, 
  Sun, 
  Moon,
  Volume2,
  Clock,
  Star,
  Zap,
  Target,
  Smile,
  Loader2,
  Music,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Timer,
  RotateCcw,
  Search,
  Coffee,
  X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useMeditationStore, MeditationTrack } from "@/stores/meditationStore";
import { useSpotifyStore, parseSpotifyUrl } from "@/stores/spotifyStore";
import { toast } from "sonner";

const meditationTracks = [
  {
    id: 1,
    trackId: "morning-calm",
    title: "Morning Calm",
    duration: "~2 min",
    category: "Focus",
    icon: Sun,
    gradient: "from-amber-400 to-orange-500",
    description: "Start your day with clarity and purpose"
  },
  {
    id: 2,
    trackId: "deep-relaxation",
    title: "Deep Relaxation",
    duration: "~2 min",
    category: "Stress Relief",
    icon: Moon,
    gradient: "from-indigo-400 to-purple-500",
    description: "Release tension and find inner peace"
  },
  {
    id: 3,
    trackId: "abundance-flow",
    title: "Abundance Flow",
    duration: "~2 min",
    category: "Manifestation",
    icon: Sparkles,
    gradient: "from-emerald-400 to-teal-500",
    description: "Cultivate an abundance mindset"
  },
  {
    id: 4,
    trackId: "breath-of-life",
    title: "Breath of Life",
    duration: "~1 min",
    category: "Breathing",
    icon: Wind,
    gradient: "from-sky-400 to-blue-500",
    description: "Energizing breathing techniques"
  },
  {
    id: 5,
    trackId: "gratitude-garden",
    title: "Gratitude Garden",
    duration: "~2 min",
    category: "Gratitude",
    icon: Heart,
    gradient: "from-pink-400 to-rose-500",
    description: "Nurture thankfulness and joy"
  },
  {
    id: 6,
    trackId: "laser-focus",
    title: "Laser Focus",
    duration: "~2 min",
    category: "Productivity",
    icon: Target,
    gradient: "from-violet-400 to-purple-600",
    description: "Sharpen concentration for peak performance"
  }
];

const yogaVideos = [
  {
    id: 1,
    title: "Sunrise Flow",
    duration: "20 min",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=300&fit=crop",
    calories: "80-120"
  },
  {
    id: 2,
    title: "Power Vinyasa",
    duration: "35 min",
    level: "Intermediate",
    thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=300&fit=crop",
    calories: "200-300"
  },
  {
    id: 3,
    title: "Stress Release",
    duration: "25 min",
    level: "All Levels",
    thumbnail: "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=400&h=300&fit=crop",
    calories: "100-150"
  },
  {
    id: 4,
    title: "Evening Unwind",
    duration: "15 min",
    level: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=400&h=300&fit=crop",
    calories: "50-80"
  }
];

const mindfulnessTips = [
  {
    icon: Brain,
    title: "Start Small",
    tip: "Begin with just 5 minutes of meditation daily. Consistency beats intensity.",
    color: "text-purple-500"
  },
  {
    icon: Zap,
    title: "Morning Rituals",
    tip: "Your first hour sets the tone. Avoid screens, embrace stillness.",
    color: "text-amber-500"
  },
  {
    icon: Heart,
    title: "Gratitude Practice",
    tip: "Write 3 things you're grateful for each night. Rewires your brain for positivity.",
    color: "text-rose-500"
  },
  {
    icon: Target,
    title: "Single-Tasking",
    tip: "Focus on one thing at a time. Multitasking is a myth that drains energy.",
    color: "text-blue-500"
  },
  {
    icon: Smile,
    title: "Body Scan",
    tip: "Check in with your body hourly. Release tension before it builds.",
    color: "text-emerald-500"
  },
  {
    icon: Star,
    title: "Abundance Affirmations",
    tip: "Replace 'I can't afford' with 'How can I afford?' Opens possibilities.",
    color: "text-indigo-500"
  }
];

// Curated Spotify playlists for focus and relaxation
const spotifyPlaylists = [
  {
    id: "37i9dQZF1DX8NTLI2TtZa6",
    title: "Deep Focus",
    description: "Keep calm and focus with ambient and post-rock music.",
    gradient: "from-green-500 to-emerald-600",
    category: "Focus"
  },
  {
    id: "37i9dQZF1DWZeKCadgRdKQ",
    title: "Lo-Fi Beats",
    description: "Beats to help you relax, study, and focus.",
    gradient: "from-purple-500 to-indigo-600",
    category: "Chill"
  },
  {
    id: "37i9dQZF1DX4sWSpwq3LiO",
    title: "Peaceful Piano",
    description: "Relax and indulge with beautiful piano pieces.",
    gradient: "from-blue-400 to-cyan-500",
    category: "Relaxation"
  },
  {
    id: "37i9dQZF1DX3Ogo9pFvBkY",
    title: "Ambient Relaxation",
    description: "Ambient music for relaxation and meditation.",
    gradient: "from-teal-400 to-green-500",
    category: "Meditation"
  },
  {
    id: "37i9dQZF1DX9sIqqvKsjG8",
    title: "Intense Studying",
    description: "Classical music for studying and concentration.",
    gradient: "from-orange-400 to-red-500",
    category: "Study"
  },
  {
    id: "37i9dQZF1DWU0ScTcjJBdj",
    title: "Workday Lounge",
    description: "Laid-back beats for the workday.",
    gradient: "from-pink-400 to-rose-500",
    category: "Work"
  }
];

// Pomodoro Timer Component
const PomodoroTimer = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const WORK_TIME = 25 * 60;
  const BREAK_TIME = 5 * 60;

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Timer finished
      if (!isBreak) {
        setSessionsCompleted((prev) => prev + 1);
        toast.success("Work session complete! Time for a break.", {
          description: "5 minute break starting now"
        });
        setIsBreak(true);
        setTimeLeft(BREAK_TIME);
      } else {
        toast.success("Break over! Ready for another focus session?", {
          description: "Click start to begin a new 25-minute session"
        });
        setIsBreak(false);
        setTimeLeft(WORK_TIME);
        setIsRunning(false);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, isBreak]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(WORK_TIME);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100
    : ((WORK_TIME - timeLeft) / WORK_TIME) * 100;

  return (
    <Card className={`border-0 shadow-xl overflow-hidden transition-all duration-500 ${
      isBreak 
        ? 'bg-gradient-to-br from-cyan-500 to-teal-600' 
        : 'bg-gradient-to-br from-orange-500 to-red-600'
    }`}>
      <CardContent className="p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {isBreak ? <Coffee className="w-5 h-5" /> : <Timer className="w-5 h-5" />}
            <h3 className="font-semibold">
              {isBreak ? "Break Time" : "Focus Session"}
            </h3>
          </div>
          <Badge className="bg-white/20 text-white border-0">
            {sessionsCompleted} sessions
          </Badge>
        </div>

        <div className="text-center py-6">
          <motion.div
            key={timeLeft}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-bold mb-2 font-mono"
          >
            {formatTime(timeLeft)}
          </motion.div>
          <p className="text-white/70 text-sm">
            {isBreak 
              ? "Relax and recharge" 
              : isRunning 
                ? "Stay focused, you got this!" 
                : "Ready to focus?"
            }
          </p>
        </div>

        <Progress 
          value={progress} 
          className="h-2 bg-white/20 mb-4"
        />

        <div className="flex items-center justify-center gap-3">
          <Button
            onClick={toggleTimer}
            className="bg-white/20 hover:bg-white/30 text-white border-0 gap-2"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> {timeLeft === WORK_TIME || timeLeft === BREAK_TIME ? 'Start' : 'Resume'}
              </>
            )}
          </Button>
          <Button
            onClick={resetTimer}
            variant="ghost"
            className="text-white hover:bg-white/20 gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4 text-white/60 text-xs">
          <Clock className="w-3 h-3" />
          <span>25 min work • 5 min break</span>
        </div>
      </CardContent>
    </Card>
  );
};

const SpotifySection = () => {
  const [currentPlaylistIndex, setCurrentPlaylistIndex] = useState(0);
  const [isEmbedLoading, setIsEmbedLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [customTrackId, setCustomTrackId] = useState<string | null>(null);
  const { playTrack, currentTrack } = useSpotifyStore();

  const currentPlaylist = spotifyPlaylists[currentPlaylistIndex];

  const goToPrevious = () => {
    setIsEmbedLoading(true);
    setCustomTrackId(null);
    setCurrentPlaylistIndex((prev) => 
      prev === 0 ? spotifyPlaylists.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setIsEmbedLoading(true);
    setCustomTrackId(null);
    setCurrentPlaylistIndex((prev) => 
      prev === spotifyPlaylists.length - 1 ? 0 : prev + 1
    );
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    // Parse Spotify URL
    const parsed = parseSpotifyUrl(searchQuery);
    
    if (parsed) {
      setCustomTrackId(`${parsed.type}/${parsed.id}`);
      setIsEmbedLoading(true);
      
      // Add to global player for persistent playback indicator
      playTrack({
        ...parsed,
        name: searchQuery.includes('track') ? 'Custom Track' : 
              searchQuery.includes('playlist') ? 'Custom Playlist' :
              searchQuery.includes('artist') ? 'Artist' : 'Spotify Music',
      });
      
      toast.success("Now playing!", {
        description: "Track added to your global player in the top-right corner"
      });
    } else {
      // Open Spotify search in new tab
      window.open(`https://open.spotify.com/search/${encodeURIComponent(searchQuery)}`, '_blank');
      toast.info("Searching on Spotify", {
        description: "Find your track and copy its link to play it here"
      });
    }
  };

  const clearCustomTrack = () => {
    setCustomTrackId(null);
    setSearchQuery("");
    setIsEmbedLoading(true);
  };

  const handlePlaylistClick = (playlist: typeof spotifyPlaylists[0], idx: number) => {
    setIsEmbedLoading(true);
    setCurrentPlaylistIndex(idx);
    setCustomTrackId(null);
    
    // Add to global player
    playTrack({
      id: playlist.id,
      type: 'playlist',
      name: playlist.title,
      artist: playlist.category,
      embedUrl: `https://open.spotify.com/embed/playlist/${playlist.id}?utm_source=generator&theme=0`,
    });
  };

  const getEmbedUrl = () => {
    if (customTrackId) {
      return `https://open.spotify.com/embed/${customTrackId}?utm_source=generator&theme=0`;
    }
    return `https://open.spotify.com/embed/playlist/${currentPlaylist.id}?utm_source=generator&theme=0`;
  };

  return (
    <div className="space-y-6">
      {/* Pomodoro Timer */}
      <PomodoroTimer />

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Music className="w-5 h-5 text-green-500" />
          Focus Playlists
        </h3>
        <a 
          href="https://open.spotify.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
        >
          Open Spotify
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Search Bar */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Paste Spotify track/playlist URL or search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 bg-background/80"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSearch}
                className="bg-green-500 hover:bg-green-600 text-white gap-2"
              >
                <Search className="w-4 h-4" />
                Play
              </Button>
              {customTrackId && (
                <Button
                  onClick={clearCustomTrack}
                  variant="outline"
                  size="icon"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            💡 Tip: Copy a Spotify link (track, playlist, or album) and paste it here to play your favorites
          </p>
        </CardContent>
      </Card>

      {/* Playlist Cards Carousel */}
      {!customTrackId && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {spotifyPlaylists.map((playlist, idx) => (
            <button
              key={playlist.id}
              onClick={() => handlePlaylistClick(playlist, idx)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                idx === currentPlaylistIndex
                  ? `bg-gradient-to-r ${playlist.gradient} text-white shadow-lg`
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {playlist.title}
            </button>
          ))}
        </div>
      )}

      {/* Current Playlist/Track Display */}
      <Card className="border-0 shadow-xl overflow-hidden">
        <div className={`h-2 bg-gradient-to-r ${customTrackId ? 'from-green-500 to-emerald-600' : currentPlaylist.gradient}`} />
        <CardContent className="p-0">
          <div className="flex flex-col lg:flex-row">
            {/* Playlist Info */}
            <div className={`p-6 lg:w-1/3 bg-gradient-to-br ${customTrackId ? 'from-green-500 to-emerald-600' : currentPlaylist.gradient} text-white`}>
              <Badge className="bg-white/20 text-white border-0 mb-3">
                {customTrackId ? 'Custom' : currentPlaylist.category}
              </Badge>
              <h4 className="text-xl font-bold mb-2">
                {customTrackId ? 'Your Selection' : currentPlaylist.title}
              </h4>
              <p className="text-white/80 text-sm mb-4">
                {customTrackId 
                  ? 'Playing your custom track selection'
                  : currentPlaylist.description
                }
              </p>
              
              {/* Navigation */}
              {!customTrackId && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white"
                    onClick={goToPrevious}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <span className="text-sm text-white/70">
                    {currentPlaylistIndex + 1} / {spotifyPlaylists.length}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white"
                    onClick={goToNext}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>

            {/* Spotify Embed */}
            <div className="lg:w-2/3 relative min-h-[352px] bg-muted">
              {isEmbedLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-green-500" />
                    <span className="text-sm text-muted-foreground">Loading player...</span>
                  </div>
                </div>
              )}
              <iframe
                key={customTrackId || currentPlaylist.id}
                src={getEmbedUrl()}
                width="100%"
                height="352"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                onLoad={() => setIsEmbedLoading(false)}
                className="w-full"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md bg-muted/30">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
              <Timer className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="font-medium text-sm">Pomodoro Technique</p>
              <p className="text-xs text-muted-foreground">25 min focus, 5 min break</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md bg-muted/30">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <Music className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="font-medium text-sm">Music + Focus</p>
              <p className="text-xs text-muted-foreground">Music boosts productivity</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md bg-muted/30">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="font-medium text-sm">Stay in Flow</p>
              <p className="text-xs text-muted-foreground">Avoid distractions</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const motivationalQuotes = [
  {
    quote: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    gradient: "from-amber-400 to-orange-500"
  },
  {
    quote: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
    gradient: "from-emerald-400 to-teal-500"
  },
  {
    quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
    gradient: "from-blue-400 to-indigo-500"
  },
  {
    quote: "The mind is everything. What you think, you become.",
    author: "Buddha",
    gradient: "from-purple-400 to-pink-500"
  },
  {
    quote: "Your limitation—it's only your imagination.",
    author: "Unknown",
    gradient: "from-rose-400 to-red-500"
  },
  {
    quote: "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb",
    gradient: "from-green-400 to-emerald-500"
  },
  {
    quote: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
    gradient: "from-cyan-400 to-blue-500"
  },
  {
    quote: "Everything you've ever wanted is on the other side of fear.",
    author: "George Addair",
    gradient: "from-violet-400 to-purple-500"
  },
  {
    quote: "The only limit to our realization of tomorrow is our doubts of today.",
    author: "Franklin D. Roosevelt",
    gradient: "from-fuchsia-400 to-pink-500"
  },
  {
    quote: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    gradient: "from-yellow-400 to-amber-500"
  }
];

const MotivationalFlashcards = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentIndex((prev) => {
      let next = prev + newDirection;
      if (next < 0) next = motivationalQuotes.length - 1;
      if (next >= motivationalQuotes.length) next = 0;
      return next;
    });
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
      rotateY: direction > 0 ? 45 : -45,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
      rotateY: 0,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
      rotateY: direction < 0 ? 45 : -45,
    }),
  };

  const currentQuote = motivationalQuotes[currentIndex];

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          Daily Inspiration
        </h3>
        <div className="flex items-center gap-1">
          {motivationalQuotes.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex 
                  ? 'bg-primary w-6' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="relative h-[200px] overflow-hidden rounded-2xl perspective-1000">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 },
              scale: { duration: 0.2 },
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={(e, { offset, velocity }) => {
              setIsDragging(false);
              const swipe = swipePower(offset.x, velocity.x);

              if (swipe < -swipeConfidenceThreshold) {
                paginate(1);
              } else if (swipe > swipeConfidenceThreshold) {
                paginate(-1);
              }
            }}
            className={`absolute inset-0 cursor-grab active:cursor-grabbing bg-gradient-to-br ${currentQuote.gradient} rounded-2xl p-6 flex flex-col justify-center items-center text-center shadow-xl`}
          >
            <div className="absolute inset-0 bg-black/10 rounded-2xl" />
            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <p className="text-xl md:text-2xl font-medium text-white mb-4 leading-relaxed">
                  "{currentQuote.quote}"
                </p>
                <p className="text-white/80 text-sm font-medium">
                  — {currentQuote.author}
                </p>
              </motion.div>
            </div>
            
            {/* Swipe hints */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 text-white/50 text-xs">
              <span>← Swipe to navigate →</span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows */}
        <button
          onClick={() => paginate(-1)}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={() => paginate(1)}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const MeditationCard = ({ track, isPlaying, isLoading, onPlay }: { 
  track: typeof meditationTracks[0]; 
  isPlaying: boolean;
  isLoading: boolean;
  onPlay: () => void;
}) => {
  const Icon = track.icon;
  const { currentTime, duration } = useMeditationStore();
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="group cursor-pointer"
      onClick={onPlay}
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className={`h-2 bg-gradient-to-r ${track.gradient}`} />
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${track.gradient} flex items-center justify-center shadow-lg`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <Badge variant="secondary" className="text-xs">
              {track.category}
            </Badge>
          </div>
          
          <h3 className="font-semibold text-foreground mb-1">{track.title}</h3>
          <p className="text-sm text-muted-foreground mb-3">{track.description}</p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {track.duration}
            </div>
            
            <Button 
              size="sm" 
              variant={isPlaying ? "default" : "outline"}
              className={`rounded-full w-10 h-10 p-0 ${isPlaying ? `bg-gradient-to-r ${track.gradient} border-0` : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </Button>
          </div>
          
          {isPlaying && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 pt-4 border-t"
            >
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-muted-foreground" />
                <Progress value={progress} className="flex-1 h-1.5" />
                <span className="text-xs text-muted-foreground">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const YogaVideoCard = ({ video }: { video: typeof yogaVideos[0] }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group cursor-pointer"
    >
      <Card className="overflow-hidden border-0 shadow-lg">
        <div className="relative aspect-video">
          <img 
            src={video.thumbnail} 
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-2xl">
                  <Play className="w-7 h-7 text-primary ml-1" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <Badge className="mb-2 bg-white/20 text-white border-0 backdrop-blur-sm">
              {video.level}
            </Badge>
            <h3 className="font-semibold text-white text-lg">{video.title}</h3>
            <div className="flex items-center gap-4 mt-1 text-white/80 text-sm">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {video.duration}
              </span>
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                {video.calories} cal
              </span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default function MentalWellBeing() {
  const [breathCount, setBreathCount] = useState(0);
  const [isBreathing, setIsBreathing] = useState(false);
  
  const { 
    currentTrack, 
    isPlaying, 
    isLoading, 
    playTrack, 
    pause, 
    resume 
  } = useMeditationStore();

  const handlePlayTrack = async (track: typeof meditationTracks[0]) => {
    if (currentTrack?.id === track.id) {
      if (isPlaying) {
        pause();
      } else {
        resume();
      }
    } else {
      try {
        await playTrack({
          id: track.id,
          trackId: track.trackId,
          title: track.title,
          duration: track.duration,
          category: track.category,
          gradient: track.gradient,
          description: track.description,
        });
        toast.success(`Now playing: ${track.title}`, {
          description: "Audio will continue playing in the background"
        });
      } catch (error) {
        toast.error("Failed to load meditation audio");
      }
    }
  };

  const startBreathingExercise = () => {
    setIsBreathing(true);
    setBreathCount(0);
    
    const interval = setInterval(() => {
      setBreathCount(prev => {
        if (prev >= 5) {
          clearInterval(interval);
          setIsBreathing(false);
          return 0;
        }
        return prev + 1;
      });
    }, 4000);
  };

  return (
    <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-background to-primary/5">
      <DashboardSidebar />
      
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Mental Well-Being</h1>
              <p className="text-muted-foreground">Find your calm, sharpen your focus, embrace abundance</p>
            </div>
          </div>
        </motion.div>

        {/* Quick Breathing Exercise */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white overflow-hidden">
            <CardContent className="p-6 lg:p-8 relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -ml-24 -mb-24" />
              
              <div className="relative z-10 flex flex-col lg:flex-row items-center gap-6">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">Quick Breathing Break</h2>
                  <p className="text-white/80 mb-4">
                    Take 2 minutes to reset. Deep breathing activates your parasympathetic nervous system, reducing stress instantly.
                  </p>
                  
                  {!isBreathing ? (
                    <Button 
                      onClick={startBreathingExercise}
                      className="bg-white text-purple-600 hover:bg-white/90"
                    >
                      <Wind className="w-4 h-4 mr-2" />
                      Start Breathing Exercise
                    </Button>
                  ) : (
                    <div className="text-white/90">
                      <p className="text-lg font-medium">Breath {breathCount}/5</p>
                      <p className="text-sm text-white/70">Inhale 4s → Hold 4s → Exhale 4s</p>
                    </div>
                  )}
                </div>
                
                <div className="relative">
                  <motion.div
                    animate={isBreathing ? {
                      scale: [1, 1.3, 1.3, 1],
                      opacity: [0.5, 1, 1, 0.5]
                    } : {}}
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center"
                  >
                    <motion.div
                      animate={isBreathing ? {
                        scale: [1, 1.2, 1.2, 1]
                      } : {}}
                      transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="w-20 h-20 rounded-full bg-white/30 flex items-center justify-center"
                    >
                      <Wind className="w-8 h-8" />
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="spotify" className="space-y-6">
          <TabsList className="bg-muted/50 p-1 flex-wrap">
            <TabsTrigger value="spotify" className="gap-2">
              <Music className="w-4 h-4" />
              Focus Music
            </TabsTrigger>
            <TabsTrigger value="meditation" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Meditation
            </TabsTrigger>
            <TabsTrigger value="yoga" className="gap-2">
              <Heart className="w-4 h-4" />
              Yoga
            </TabsTrigger>
            <TabsTrigger value="tips" className="gap-2">
              <Brain className="w-4 h-4" />
              Mindfulness Tips
            </TabsTrigger>
          </TabsList>

          <TabsContent value="spotify">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <SpotifySection />
            </motion.div>
          </TabsContent>

          <TabsContent value="meditation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {meditationTracks.map((track) => (
                  <MeditationCard
                    key={track.id}
                    track={track}
                    isPlaying={currentTrack?.id === track.id && isPlaying}
                    isLoading={currentTrack?.id === track.id && isLoading}
                    onPlay={() => handlePlayTrack(track)}
                  />
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="yoga">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {yogaVideos.map((video) => (
                  <YogaVideoCard key={video.id} video={video} />
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="tips">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {mindfulnessTips.map((tip, index) => {
                  const Icon = tip.icon;
                  return (
                    <motion.div
                      key={tip.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                        <CardContent className="p-6">
                          <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                            <Icon className={`w-6 h-6 ${tip.color}`} />
                          </div>
                          <h3 className="font-semibold text-foreground mb-2">{tip.title}</h3>
                          <p className="text-muted-foreground text-sm leading-relaxed">{tip.tip}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* Motivational Flashcards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <MotivationalFlashcards />
        </motion.div>
      </main>
    </div>
  );
}