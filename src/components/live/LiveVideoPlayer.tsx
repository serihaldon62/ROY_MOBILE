import { useEffect, useRef, useState } from "react";
import { useWebRTCViewer } from "@/hooks/useWebRTCViewer";
import { Video, Loader2, WifiOff } from "lucide-react";

interface LiveVideoPlayerProps {
  streamId: string;
  storeName: string;
  onConnectionChange?: (state: RTCPeerConnectionState) => void;
}

export function LiveVideoPlayer({ streamId, storeName, onConnectionChange }: LiveVideoPlayerProps) {
  const { remoteStream, connectionState } = useWebRTCViewer(streamId);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Attach remote stream to video element
  useEffect(() => {
    if (videoRef.current && remoteStream) {
      videoRef.current.srcObject = remoteStream;
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(console.error);
    }
  }, [remoteStream]);

  // Notify parent of connection state changes
  useEffect(() => {
    onConnectionChange?.(connectionState);
  }, [connectionState, onConnectionChange]);

  const isConnecting = connectionState === "connecting" || connectionState === "new";
  const isConnected = connectionState === "connected";
  const isFailed = connectionState === "failed" || connectionState === "disconnected";

  return (
    <div className="w-full h-full relative bg-black">
      {/* Video element - always rendered but may not have stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isConnected && isPlaying ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Loading state */}
      {isConnecting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-red-900/60 via-black to-purple-900/60">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-red-400 animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-red-500/30 animate-ping" />
          </div>
          <p className="mt-6 text-white text-lg font-medium">Connecting to {storeName}...</p>
          <p className="mt-2 text-white/60 text-sm">Establishing live video connection</p>
        </div>
      )}

      {/* Failed state */}
      {isFailed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900/80 via-black to-gray-900/80">
          <WifiOff className="w-16 h-16 text-red-400 mb-4" />
          <p className="text-white text-lg font-medium">Connection Lost</p>
          <p className="mt-2 text-white/60 text-sm max-w-xs text-center">
            Unable to connect to the live stream. The broadcaster may have ended the session.
          </p>
        </div>
      )}

      {/* Waiting for stream state */}
      {isConnected && !isPlaying && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-red-900/40 via-black to-purple-900/40">
          <Video className="w-16 h-16 text-white/50 mb-4" />
          <p className="text-white text-lg font-medium">Waiting for video...</p>
          <p className="mt-2 text-white/60 text-sm">Connected, receiving stream</p>
        </div>
      )}
    </div>
  );
}
