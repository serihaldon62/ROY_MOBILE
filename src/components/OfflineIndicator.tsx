import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import { WifiOff, Wifi, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export const OfflineIndicator = () => {
  const { isOffline, wasOffline, isOnline } = useOfflineStatus();
  const [showBackOnline, setShowBackOnline] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOffline) {
      setIsVisible(true);
      setShowBackOnline(false);
    } else if (wasOffline && isOnline) {
      setShowBackOnline(true);
      // Hide after 3 seconds
      const timer = setTimeout(() => {
        setShowBackOnline(false);
        setIsVisible(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOffline, wasOffline, isOnline]);

  if (!isVisible && !showBackOnline) return null;

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-3 rounded-full shadow-lg flex items-center gap-3 transition-all duration-300 animate-slide-up",
        isOffline
          ? "bg-destructive text-destructive-foreground"
          : "bg-primary text-primary-foreground"
      )}
    >
      {isOffline ? (
        <>
          <WifiOff className="w-4 h-4" />
          <span className="text-sm font-medium">You're offline</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs hover:bg-white/20"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Retry
          </Button>
        </>
      ) : (
        <>
          <Wifi className="w-4 h-4" />
          <span className="text-sm font-medium">Back online!</span>
        </>
      )}
    </div>
  );
};
