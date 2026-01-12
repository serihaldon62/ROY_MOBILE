import { RefreshCw, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PullToRefreshIndicatorProps {
  isRefreshing: boolean;
  pullProgress: number;
  style?: React.CSSProperties;
  className?: string;
}

export const PullToRefreshIndicator = ({
  isRefreshing,
  pullProgress,
  style,
  className,
}: PullToRefreshIndicatorProps) => {
  if (pullProgress === 0 && !isRefreshing) return null;

  return (
    <div
      className={cn(
        "absolute left-1/2 -translate-x-1/2 z-50 pointer-events-none",
        className
      )}
      style={{
        top: 80, // Below sticky header
        ...style,
      }}
    >
      <div className="w-10 h-10 rounded-full bg-background shadow-lg border border-border flex items-center justify-center">
        {isRefreshing ? (
          <Loader2 className="w-5 h-5 text-primary animate-spin" />
        ) : (
          <RefreshCw 
            className={cn(
              "w-5 h-5 text-muted-foreground transition-colors",
              pullProgress >= 1 && "text-primary"
            )} 
          />
        )}
      </div>
    </div>
  );
};
