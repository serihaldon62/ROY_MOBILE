import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { 
  X, 
  Heart, 
  MessageCircle, 
  Share2, 
  Volume2, 
  VolumeX,
  ShoppingBag,
  ChevronUp,
  ChevronDown,
  Play,
  Radio,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ReelItem {
  id: string;
  title: string | null;
  description: string | null;
  video_url: string;
  view_count: number;
  like_count: number;
  created_at: string;
  store_id: string;
  store?: {
    name: string;
    slug: string;
    logo_url: string | null;
    primary_color: string | null;
  };
  is_live?: boolean;
}

export default function ShoppingReels() {
  const navigate = useNavigate();
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [likedReels, setLikedReels] = useState<Set<string>>(new Set());
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement }>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      // Fetch uploaded reels with store info
      const { data: reelsData, error: reelsError } = await supabase
        .from("store_reels")
        .select(`
          *,
          stores:store_id (
            name,
            slug,
            logo_url,
            primary_color
          )
        `)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(50);

      if (reelsError) throw reelsError;

      // Fetch live streams
      const { data: liveData, error: liveError } = await supabase
        .from("live_streams")
        .select(`
          id,
          title,
          store_id,
          viewer_count,
          created_at,
          stores:store_id (
            name,
            slug,
            logo_url,
            primary_color
          )
        `)
        .eq("status", "live")
        .order("viewer_count", { ascending: false });

      if (liveError) throw liveError;

      // Transform live streams into reel format (they'll show as "LIVE" indicators)
      const liveReels: ReelItem[] = (liveData || []).map((live: any) => ({
        id: `live-${live.id}`,
        title: live.title,
        description: "Live Now!",
        video_url: "", // Live streams don't have a static URL
        view_count: live.viewer_count || 0,
        like_count: 0,
        created_at: live.created_at,
        store_id: live.store_id,
        store: live.stores,
        is_live: true,
      }));

      // Transform reels data
      const uploadedReels: ReelItem[] = (reelsData || []).map((reel: any) => ({
        ...reel,
        store: reel.stores,
        is_live: false,
      }));

      // Combine: live streams first, then uploaded reels
      setReels([...liveReels, ...uploadedReels]);
    } catch (error) {
      console.error("Error fetching reels:", error);
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async (reelId: string) => {
    if (reelId.startsWith("live-")) return; // Don't track views for live streams
    
    try {
      const currentReel = reels.find(r => r.id === reelId);
      await supabase
        .from("store_reels")
        .update({ view_count: (currentReel?.view_count || 0) + 1 })
        .eq("id", reelId);
    } catch (error) {
      console.error("Error incrementing view count:", error);
    }
  };

  const goToReel = useCallback((index: number) => {
    if (index < 0 || index >= reels.length) return;
    
    // Pause current video
    const currentReel = reels[currentIndex];
    if (currentReel && !currentReel.is_live) {
      const currentVideo = videoRefs.current[currentReel.id];
      currentVideo?.pause();
    }

    setCurrentIndex(index);
    
    // Play new video
    const newReel = reels[index];
    if (newReel && !newReel.is_live) {
      setTimeout(() => {
        const newVideo = videoRefs.current[newReel.id];
        if (newVideo) {
          newVideo.currentTime = 0;
          newVideo.play().catch(() => {});
          incrementViewCount(newReel.id);
        }
      }, 100);
    }
  }, [currentIndex, reels]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      goToReel(currentIndex - 1);
    } else if (e.key === "ArrowDown") {
      goToReel(currentIndex + 1);
    }
  }, [currentIndex, goToReel]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToReel(currentIndex + 1);
      } else {
        goToReel(currentIndex - 1);
      }
    }
  };

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY > 0) {
      goToReel(currentIndex + 1);
    } else {
      goToReel(currentIndex - 1);
    }
  }, [currentIndex, goToReel]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      return () => container.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  // Auto-play first video when loaded
  useEffect(() => {
    if (reels.length > 0 && !reels[0].is_live) {
      const firstVideo = videoRefs.current[reels[0].id];
      if (firstVideo) {
        firstVideo.play().catch(() => {});
        incrementViewCount(reels[0].id);
      }
    }
  }, [reels]);

  const handleLike = (reelId: string) => {
    setLikedReels(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reelId)) {
        newSet.delete(reelId);
      } else {
        newSet.add(reelId);
      }
      return newSet;
    });
  };

  const handleShare = async (reel: ReelItem) => {
    const storeSlug = reel.store?.slug;
    const url = storeSlug ? `https://${storeSlug}.growglobal.cloud` : window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: reel.title || "Check out this reel!",
          text: reel.description || "Amazing products on GrowGlobal",
          url,
        });
      } catch (error) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  const visitStore = (reel: ReelItem) => {
    if (reel.store?.slug) {
      window.open(`https://${reel.store.slug}.growglobal.cloud`, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white">
        <Play className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl font-medium">No reels yet</p>
        <p className="text-white/60 mt-2">Check back soon for amazing shopping videos!</p>
        <Button 
          variant="outline" 
          className="mt-6 text-white border-white/30 hover:bg-white/10"
          onClick={() => navigate("/")}
        >
          Go Home
        </Button>
      </div>
    );
  }

  const currentReel = reels[currentIndex];

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 left-4 z-50 text-white hover:bg-white/20"
        onClick={() => navigate("/")}
      >
        <X className="w-6 h-6" />
      </Button>

      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
        <h1 className="text-white font-bold text-lg">Shopping Reels</h1>
      </div>

      {/* Navigation arrows (desktop) */}
      <div className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-50 flex-col gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => goToReel(currentIndex - 1)}
          disabled={currentIndex === 0}
        >
          <ChevronUp className="w-6 h-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => goToReel(currentIndex + 1)}
          disabled={currentIndex === reels.length - 1}
        >
          <ChevronDown className="w-6 h-6" />
        </Button>
      </div>

      {/* Reels container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentReel.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {currentReel.is_live ? (
            // Live stream placeholder
            <div className="w-full h-full flex flex-col items-center justify-center text-white">
              <div className="relative">
                <Radio className="w-20 h-20 animate-pulse text-red-500" />
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
                  LIVE
                </div>
              </div>
              <p className="text-2xl font-bold mt-6">{currentReel.title}</p>
              <p className="text-white/60 mt-2">{currentReel.store?.name}</p>
              <Button
                className="mt-6 bg-red-500 hover:bg-red-600"
                onClick={() => visitStore(currentReel)}
              >
                Watch Live Stream
              </Button>
            </div>
          ) : (
            // Video reel
            <video
              ref={(el) => { if (el) videoRefs.current[currentReel.id] = el; }}
              src={currentReel.video_url}
              className="w-full h-full object-contain"
              loop
              playsInline
              muted={isMuted}
              onClick={() => {
                const video = videoRefs.current[currentReel.id];
                if (video) {
                  video.paused ? video.play() : video.pause();
                }
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Live indicator */}
      {currentReel.is_live && (
        <div className="absolute top-16 left-4 z-50 flex items-center gap-2 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
          LIVE
        </div>
      )}

      {/* Actions sidebar */}
      <div className="absolute right-4 bottom-24 z-50 flex flex-col items-center gap-6">
        {/* Store avatar */}
        <button 
          className="w-12 h-12 rounded-full border-2 border-white overflow-hidden"
          onClick={() => visitStore(currentReel)}
        >
          {currentReel.store?.logo_url ? (
            <img 
              src={currentReel.store.logo_url} 
              alt={currentReel.store.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div 
              className="w-full h-full flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: currentReel.store?.primary_color || "#8B5CF6" }}
            >
              {currentReel.store?.name?.charAt(0) || "S"}
            </div>
          )}
        </button>

        {/* Like */}
        <button 
          className="flex flex-col items-center"
          onClick={() => handleLike(currentReel.id)}
        >
          <Heart 
            className={`w-8 h-8 ${likedReels.has(currentReel.id) ? "fill-red-500 text-red-500" : "text-white"}`}
          />
          <span className="text-white text-xs mt-1">
            {currentReel.like_count + (likedReels.has(currentReel.id) ? 1 : 0)}
          </span>
        </button>

        {/* Comment */}
        <button className="flex flex-col items-center">
          <MessageCircle className="w-8 h-8 text-white" />
          <span className="text-white text-xs mt-1">0</span>
        </button>

        {/* Share */}
        <button 
          className="flex flex-col items-center"
          onClick={() => handleShare(currentReel)}
        >
          <Share2 className="w-8 h-8 text-white" />
          <span className="text-white text-xs mt-1">Share</span>
        </button>

        {/* Mute toggle */}
        {!currentReel.is_live && (
          <button 
            className="flex flex-col items-center"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX className="w-8 h-8 text-white" />
            ) : (
              <Volume2 className="w-8 h-8 text-white" />
            )}
          </button>
        )}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-4 left-4 right-20 z-50">
        <button 
          className="flex items-center gap-2 mb-2"
          onClick={() => visitStore(currentReel)}
        >
          <span className="text-white font-bold">@{currentReel.store?.slug || "store"}</span>
          <ShoppingBag className="w-4 h-4 text-white" />
        </button>
        {currentReel.title && (
          <p className="text-white font-medium">{currentReel.title}</p>
        )}
        {currentReel.description && (
          <p className="text-white/80 text-sm mt-1 line-clamp-2">{currentReel.description}</p>
        )}
      </div>

      {/* Progress indicators */}
      <div className="absolute bottom-0 left-0 right-0 z-50 flex gap-1 p-2">
        {reels.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index === currentIndex ? "bg-white" : "bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
