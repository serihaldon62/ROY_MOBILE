import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface LiveStreamMessage {
  id: string;
  sender_name: string;
  message: string;
  created_at: string;
}

interface LiveStream {
  id: string;
  store_id: string;
  title: string;
  status: "live" | "ended";
  viewer_count: number;
  started_at: string;
  ended_at: string | null;
}

export type CameraFacing = "user" | "environment";

export function useLiveStream(storeId: string | null) {
  const [isLive, setIsLive] = useState(false);
  const [stream, setStream] = useState<LiveStream | null>(null);
  const [messages, setMessages] = useState<LiveStreamMessage[]>([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>("user");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch active stream for store
  const fetchActiveStream = useCallback(async () => {
    if (!storeId) return null;

    const { data, error } = await supabase
      .from("live_streams")
      .select("*")
      .eq("store_id", storeId)
      .eq("status", "live")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error fetching stream:", error);
      return null;
    }

    if (data) {
      setStream(data as LiveStream);
      setIsLive(true);
      setViewerCount(data.viewer_count || 0);
    }

    return data as LiveStream | null;
  }, [storeId]);

  // Start broadcasting (for sellers)
  const startBroadcast = useCallback(async (title: string = "Live Shopping Session", facing: CameraFacing = "user") => {
    if (!storeId) {
      toast.error("Store not found");
      return false;
    }

    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: 1280, height: 720 },
        audio: true,
      });

      setMediaStream(stream);
      setCameraFacing(facing);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Create live stream record
      const { data, error } = await supabase
        .from("live_streams")
        .insert({
          store_id: storeId,
          title,
          status: "live",
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating stream:", error);
        toast.error("Failed to start live stream");
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      setStream(data as LiveStream);
      setIsLive(true);
      toast.success("You are now live!");

      return true;
    } catch (error) {
      console.error("Error starting broadcast:", error);
      toast.error("Could not access camera. Please check permissions.");
      return false;
    }
  }, [storeId]);

  // Switch camera facing
  const switchCamera = useCallback(async () => {
    if (!mediaStream) return;
    
    const newFacing: CameraFacing = cameraFacing === "user" ? "environment" : "user";
    
    try {
      // Stop current video track
      const currentVideoTrack = mediaStream.getVideoTracks()[0];
      if (currentVideoTrack) {
        currentVideoTrack.stop();
      }
      
      // Get new video stream with different facing mode
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacing, width: 1280, height: 720 },
        audio: false,
      });
      
      const newVideoTrack = newStream.getVideoTracks()[0];
      
      // Replace video track in existing stream
      mediaStream.removeTrack(currentVideoTrack);
      mediaStream.addTrack(newVideoTrack);
      
      setCameraFacing(newFacing);
      toast.success(`Switched to ${newFacing === "user" ? "front" : "back"} camera`);
    } catch (error) {
      console.error("Error switching camera:", error);
      toast.error("Could not switch camera");
    }
  }, [mediaStream, cameraFacing]);

  // Stop broadcasting
  const stopBroadcast = useCallback(async () => {
    if (!stream?.id) return;

    // Stop media tracks
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      setMediaStream(null);
    }

    // Update stream status
    await supabase
      .from("live_streams")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", stream.id);

    // Close peer connections
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();

    setIsLive(false);
    setStream(null);
    toast.success("Live stream ended");
  }, [stream, mediaStream]);

  // Send chat message
  const sendMessage = useCallback(async (senderName: string, message: string) => {
    if (!stream?.id) return;

    const { error } = await supabase
      .from("live_stream_messages")
      .insert({
        stream_id: stream.id,
        sender_name: senderName,
        message,
      });

    if (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    }
  }, [stream]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!stream?.id) return;

    // Subscribe to messages
    const channel = supabase
      .channel(`stream_${stream.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_stream_messages",
          filter: `stream_id=eq.${stream.id}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as LiveStreamMessage]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "live_streams",
          filter: `id=eq.${stream.id}`,
        },
        (payload) => {
          const updated = payload.new as LiveStream;
          setViewerCount(updated.viewer_count || 0);
          if (updated.status === "ended") {
            setIsLive(false);
            setStream(null);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    // Fetch existing messages
    supabase
      .from("live_stream_messages")
      .select("*")
      .eq("stream_id", stream.id)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setMessages(data as LiveStreamMessage[]);
      });

    return () => {
      channel.unsubscribe();
    };
  }, [stream?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
      if (channelRef.current) {
        channelRef.current.unsubscribe();
      }
    };
  }, [mediaStream]);

  return {
    isLive,
    stream,
    messages,
    viewerCount,
    mediaStream,
    videoRef,
    cameraFacing,
    startBroadcast,
    stopBroadcast,
    switchCamera,
    sendMessage,
    fetchActiveStream,
  };
}
