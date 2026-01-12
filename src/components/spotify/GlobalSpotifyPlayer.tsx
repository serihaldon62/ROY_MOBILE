import { motion, AnimatePresence } from "framer-motion";
import { X, Minimize2, Maximize2, Music, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpotifyStore } from "@/stores/spotifyStore";

export function GlobalSpotifyPlayer() {
  const { 
    currentTrack, 
    isVisible,
    isMinimized,
    stop, 
    toggleMinimize 
  } = useSpotifyStore();

  if (!isVisible || !currentTrack) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        className={`fixed z-50 ${
          isMinimized 
            ? 'top-4 right-4' 
            : 'top-4 right-4'
        }`}
      >
        {isMinimized ? (
          // Minimized floating player - small compact view
          <motion.div
            layout
            className="bg-[#1DB954] rounded-full shadow-2xl cursor-pointer flex items-center gap-2 pr-3 hover:shadow-[0_0_20px_rgba(29,185,84,0.4)] transition-shadow"
            whileHover={{ scale: 1.02 }}
          >
            {/* Mini Spotify embed */}
            <div className="relative w-12 h-12 rounded-full overflow-hidden">
              <iframe
                src={currentTrack.embedUrl.replace('?', '?theme=0&view=coverart&')}
                width="48"
                height="48"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="border-0 rounded-full scale-[3] origin-center pointer-events-none"
                style={{ 
                  clipPath: 'circle(24px at center)',
                }}
              />
              {/* Overlay for visual indicator */}
              <div className="absolute inset-0 bg-[#1DB954]/20 flex items-center justify-center rounded-full">
                <div className="flex gap-0.5">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-white rounded-full"
                      animate={{ height: [6, 14, 6] }}
                      transition={{ 
                        duration: 0.5, 
                        repeat: Infinity, 
                        delay: i * 0.15 
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            
            <div className="text-white max-w-[100px]">
              <p className="text-xs font-medium truncate">
                {currentTrack.name}
              </p>
              {currentTrack.artist && (
                <p className="text-[10px] text-white/70 truncate">
                  {currentTrack.artist}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="w-7 h-7 rounded-full hover:bg-white/20 text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMinimize();
                }}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="w-7 h-7 rounded-full hover:bg-white/20 text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  stop();
                }}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        ) : (
          // Expanded player
          <motion.div
            layout
            className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden w-[320px]"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-[#1DB954] text-white">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4" />
                <span className="text-sm font-medium">Now Playing</span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-7 h-7 rounded-full hover:bg-white/20 text-white"
                  onClick={toggleMinimize}
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-7 h-7 rounded-full hover:bg-white/20 text-white"
                  onClick={stop}
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {/* Spotify Embed */}
            <div className="relative">
              <iframe
                src={currentTrack.embedUrl}
                width="100%"
                height="152"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="border-0"
              />
            </div>

            {/* Footer with open in Spotify link */}
            <div className="px-3 py-2 bg-muted/50 flex items-center justify-between">
              <span className="text-xs text-muted-foreground truncate flex-1">
                {currentTrack.name}
              </span>
              <a
                href={`https://open.spotify.com/${currentTrack.type}/${currentTrack.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#1DB954] hover:underline flex items-center gap-1"
              >
                Open in Spotify
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
