import { useState } from "react";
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
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useMeditationStore, MeditationTrack } from "@/stores/meditationStore";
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
        <Tabs defaultValue="meditation" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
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

        {/* Daily Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Card className="border-0 shadow-lg bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30">
            <CardContent className="p-6 text-center">
              <Star className="w-8 h-8 text-amber-500 mx-auto mb-3" />
              <blockquote className="text-lg font-medium text-foreground italic mb-2">
                "The mind is everything. What you think, you become."
              </blockquote>
              <cite className="text-muted-foreground text-sm">— Buddha</cite>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}