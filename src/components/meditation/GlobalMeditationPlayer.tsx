import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  X, 
  Volume2, 
  VolumeX,
  Minimize2,
  Maximize2,
  Leaf
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useMeditationStore } from "@/stores/meditationStore";
import { useState } from "react";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export function GlobalMeditationPlayer() {
  const { 
    currentTrack, 
    isPlaying, 
    isLoading,
    currentTime, 
    duration, 
    volume,
    isMinimized,
    pause, 
    resume, 
    stop, 
    setVolume,
    seek,
    toggleMinimize
  } = useMeditationStore();

  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  if (!currentTrack && !isLoading) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className={`fixed z-50 ${
          isMinimized 
            ? 'bottom-4 right-4' 
            : 'bottom-0 left-0 right-0'
        }`}
      >
        {isMinimized ? (
          // Minimized floating player
          <motion.div
            layout
            className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full p-3 shadow-2xl cursor-pointer flex items-center gap-3"
            onClick={toggleMinimize}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <div className="flex gap-0.5">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-white rounded-full"
                      animate={{ height: [8, 16, 8] }}
                      transition={{ 
                        duration: 0.5, 
                        repeat: Infinity, 
                        delay: i * 0.1 
                      }}
                    />
                  ))}
                </div>
              ) : (
                <Leaf className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="text-white pr-2">
              <p className="text-sm font-medium truncate max-w-[120px]">
                {currentTrack?.title}
              </p>
            </div>
          </motion.div>
        ) : (
          // Full player bar
          <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-2xl">
            {/* Progress bar */}
            <div 
              className="h-1 bg-white/20 cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                seek(percent * duration);
              }}
            >
              <motion.div 
                className="h-full bg-white"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="px-4 py-3 flex items-center gap-4">
              {/* Track info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                  {isLoading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Leaf className="w-6 h-6 text-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">
                    {currentTrack?.title || "Loading..."}
                  </p>
                  <p className="text-white/70 text-sm">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {/* Play/Pause */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 text-white"
                  onClick={isPlaying ? pause : resume}
                  disabled={isLoading}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5" />
                  )}
                </Button>

                {/* Volume */}
                <div 
                  className="relative"
                  onMouseEnter={() => setShowVolumeSlider(true)}
                  onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-10 h-10 rounded-full hover:bg-white/20 text-white"
                    onClick={() => setVolume(volume > 0 ? 0 : 0.7)}
                  >
                    {volume > 0 ? (
                      <Volume2 className="w-5 h-5" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )}
                  </Button>
                  
                  <AnimatePresence>
                    {showVolumeSlider && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 bg-gray-900 rounded-lg shadow-xl"
                      >
                        <Slider
                          orientation="vertical"
                          value={[volume * 100]}
                          max={100}
                          step={1}
                          onValueChange={(value) => setVolume(value[0] / 100)}
                          className="h-24"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Minimize */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-10 h-10 rounded-full hover:bg-white/20 text-white"
                  onClick={toggleMinimize}
                >
                  <Minimize2 className="w-5 h-5" />
                </Button>

                {/* Close */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-10 h-10 rounded-full hover:bg-white/20 text-white"
                  onClick={stop}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}