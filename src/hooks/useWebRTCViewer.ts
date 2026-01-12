import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useWebRTCViewer(streamId: string | null) {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState>("new");
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([]);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const viewerIdRef = useRef<string>(crypto.randomUUID());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch ICE servers on mount
  useEffect(() => {
    const fetchIceServers = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("get-turn-credentials");
        if (error) throw error;
        setIceServers(data.iceServers || []);
      } catch (err) {
        console.error("Failed to fetch ICE servers:", err);
        setIceServers([{ urls: "stun:stun.l.google.com:19302" }]);
      }
    };
    fetchIceServers();
  }, []);

  // Connect to broadcaster
  const connect = useCallback(async () => {
    if (!streamId || iceServers.length === 0) return;

    const viewerId = viewerIdRef.current;

    // Send join signal to broadcaster
    await supabase.from("live_stream_signals").insert([{
      stream_id: streamId,
      viewer_id: viewerId,
      signal_type: "join",
      signal_data: { timestamp: Date.now() },
    }]);

    // Subscribe to signals for this viewer
    const channel = supabase
      .channel(`viewer_${streamId}_${viewerId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_stream_signals",
          filter: `stream_id=eq.${streamId}`,
        },
        async (payload) => {
          const signal = payload.new as {
            viewer_id: string;
            signal_type: string;
            signal_data: any;
          };

          // Only process signals meant for this viewer
          if (signal.viewer_id !== viewerId) return;

          if (signal.signal_type === "offer") {
            await handleOffer(signal.signal_data);
          } else if (signal.signal_type === "ice-candidate" && signal.signal_data.from === "broadcaster") {
            await handleIceCandidate(signal.signal_data.candidate);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;
  }, [streamId, iceServers]);

  // Handle offer from broadcaster
  const handleOffer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (!streamId || iceServers.length === 0) return;

    try {
      const pc = new RTCPeerConnection({ iceServers });
      pcRef.current = pc;

      // Handle incoming tracks
      pc.ontrack = (event) => {
        console.log("Received remote track:", event.track.kind);
        if (event.streams[0]) {
          setRemoteStream(event.streams[0]);
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = async (event) => {
        if (event.candidate) {
          await supabase.from("live_stream_signals").insert([{
            stream_id: streamId,
            viewer_id: viewerIdRef.current,
            signal_type: "ice-candidate",
            signal_data: JSON.parse(JSON.stringify({ candidate: event.candidate.toJSON(), from: "viewer" })),
          }]);
        }
      };

      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState);
        console.log("Viewer connection state:", pc.connectionState);
      };

      // Set offer and create answer
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Send answer to broadcaster
      await supabase.from("live_stream_signals").insert([{
        stream_id: streamId,
        viewer_id: viewerIdRef.current,
        signal_type: "answer",
        signal_data: { sdp: answer.sdp, type: answer.type },
      }]);
    } catch (err) {
      console.error("Error handling offer:", err);
    }
  }, [streamId, iceServers]);

  // Handle ICE candidate from broadcaster
  const handleIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!pcRef.current) return;

    try {
      await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }, []);

  // Disconnect
  const disconnect = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (channelRef.current) {
      channelRef.current.unsubscribe();
    }
    setRemoteStream(null);
    setConnectionState("new");
  }, []);

  // Auto-connect when streamId and iceServers are available
  useEffect(() => {
    if (streamId && iceServers.length > 0) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [streamId, iceServers, connect, disconnect]);

  return {
    remoteStream,
    connectionState,
    connect,
    disconnect,
    viewerId: viewerIdRef.current,
  };
}
