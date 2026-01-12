import { useState, useEffect } from "react";
import { Video, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LiveStreamViewer } from "./LiveStreamViewer";

interface LiveIndicatorProps {
  storeId: string;
  storeName: string;
  primaryColor: string;
}

export function LiveIndicator({ storeId, storeName, primaryColor }: LiveIndicatorProps) {
  const [isLive, setIsLive] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Check if store is live (with stale stream cleanup)
  useEffect(() => {
    const checkLiveStatus = async () => {
      // First, clean up any stale live streams older than 4 hours
      const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
      await supabase
        .from("live_streams")
        .update({ status: "ended", ended_at: new Date().toISOString() })
        .eq("store_id", storeId)
        .eq("status", "live")
        .lt("started_at", fourHoursAgo);

      // Then check for active streams
      const { data } = await supabase
        .from("live_streams")
        .select("id, started_at")
        .eq("store_id", storeId)
        .eq("status", "live")
        .gte("started_at", fourHoursAgo)
        .limit(1)
        .maybeSingle();

      setIsLive(!!data);
    };

    checkLiveStatus();

    // Subscribe to live stream changes
    const channel = supabase
      .channel(`store_live_${storeId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_streams",
          filter: `store_id=eq.${storeId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT" && (payload.new as any).status === "live") {
            setIsLive(true);
          } else if (payload.eventType === "UPDATE" && (payload.new as any).status === "ended") {
            setIsLive(false);
            setIsExpanded(false);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [storeId]);

  if (!isLive) return null;

  if (isExpanded) {
    return (
      <LiveStreamViewer
        storeId={storeId}
        storeName={storeName}
        primaryColor={primaryColor}
        isExpanded={true}
        onClose={() => setIsExpanded(false)}
      />
    );
  }

  return (
    <button
      onClick={() => setIsExpanded(true)}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all group"
    >
      <span className="flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
        <Video className="w-5 h-5" />
      </span>
      <span className="font-medium">{storeName} is LIVE!</span>
      <Play className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
}
