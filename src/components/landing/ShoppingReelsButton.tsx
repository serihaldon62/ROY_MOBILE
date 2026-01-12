import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Play, Radio } from "lucide-react";
import { motion } from "framer-motion";

export const ShoppingReelsButton = () => {
  const navigate = useNavigate();
  const [hasLive, setHasLive] = useState(false);
  const [reelCount, setReelCount] = useState(0);

  useEffect(() => {
    checkContent();
    
    // Subscribe to live stream changes
    const channel = supabase
      .channel("reels-check")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_streams" },
        () => checkContent()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const checkContent = async () => {
    // Check for live streams
    const { count: liveCount } = await supabase
      .from("live_streams")
      .select("*", { count: "exact", head: true })
      .eq("status", "live");

    setHasLive((liveCount || 0) > 0);

    // Check for reels
    const { count } = await supabase
      .from("store_reels")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true);

    setReelCount(count || 0);
  };

  if (reelCount === 0 && !hasLive) return null;

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate("/reels")}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg hover:shadow-xl transition-shadow"
    >
      {hasLive ? (
        <>
          <Radio className="w-5 h-5 animate-pulse" />
          <span className="font-medium">Shopping Reels</span>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
        </>
      ) : (
        <>
          <Play className="w-5 h-5" />
          <span className="font-medium">Shopping Reels</span>
          {reelCount > 0 && (
            <span className="bg-white/20 text-xs font-bold px-2 py-0.5 rounded-full">
              {reelCount}
            </span>
          )}
        </>
      )}
    </motion.button>
  );
};
