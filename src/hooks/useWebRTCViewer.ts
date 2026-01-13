import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useWebRTCViewer(streamId: string | null) {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<string>("new");
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([]);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const viewerIdRef = useRef<string>(crypto.randomUUID());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const hasConnectedRef = useRef(false);
  const iceServersLoadedRef = useRef(false);

  // Fetch ICE servers on mount
  useEffect(() => {
    const fetchIceServers = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("get-turn-credentials");
        if (error) throw error;
        const servers = data?.iceServers || [{ urls: "stun:stun.l.google.com:19302" }];
        setIceServers(servers);
        iceServersLoadedRef.current = true;
      } catch (err) {
        console.error("Failed to fetch ICE servers:", err);
        setIceServers([{ urls: "stun:stun.l.google.com:19302" }]);
        iceServersLoadedRef.current = true;
      }
    };
    fetchIceServers();
  }, []);

  // Handle offer from broadcaster
  const handleOffer = useCallback(async (offer: RTCSessionDescriptionInit, servers: RTCIceServer[]) => {
    if (!streamId || servers.length === 0) return;

    try {
      // Close existing connection if any
      if (pcRef.current) {
        pcRef.current.close();
      }

      const pc = new RTCPeerConnection({ iceServers: servers });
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

      pc.oniceconnectionstatechange = () => {
        console.log("ICE connection state:", pc.iceConnectionState);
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

      console.log("Sent answer to broadcaster");
    } catch (err) {
      console.error("Error handling offer:", err);
    }
  }, [streamId]);

  // Handle ICE candidate from broadcaster
  const handleIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!pcRef.current) {
      console.log("No peer connection for ICE candidate");
      return;
    }

    try {
      await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }, []);

  // Connect to broadcaster - main effect
  useEffect(() => {
    if (!streamId || iceServers.length === 0 || hasConnectedRef.current) return;

    const viewerId = viewerIdRef.current;
    hasConnectedRef.current = true;

    console.log("Viewer connecting to stream:", streamId, "as", viewerId);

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

          console.log("Viewer received signal:", signal.signal_type);

          if (signal.signal_type === "offer") {
            await handleOffer(signal.signal_data, iceServers);
          } else if (signal.signal_type === "ice-candidate" && signal.signal_data?.from === "broadcaster") {
            await handleIceCandidate(signal.signal_data.candidate);
          }
        }
      )
      .subscribe(async (status) => {
        console.log("Viewer channel status:", status);
        
        if (status === "SUBSCRIBED") {
          // Send join signal to broadcaster after subscription is confirmed
          console.log("Sending join signal to broadcaster");
          await supabase.from("live_stream_signals").insert([{
            stream_id: streamId,
            viewer_id: viewerId,
            signal_type: "join",
            signal_data: { timestamp: Date.now() },
          }]);
        }
      });

    channelRef.current = channel;

    return () => {
      console.log("Viewer disconnecting");
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
      setRemoteStream(null);
      setConnectionState("new");
      hasConnectedRef.current = false;
    };
  }, [streamId, iceServers, handleOffer, handleIceCandidate]);

  // Retry connection function
  const retryConnection = useCallback(async () => {
    if (!streamId || iceServers.length === 0) return;

    console.log("Retrying connection...");
    
    // Send another join signal
    await supabase.from("live_stream_signals").insert([{
      stream_id: streamId,
      viewer_id: viewerIdRef.current,
      signal_type: "join",
      signal_data: { timestamp: Date.now(), retry: true },
    }]);
  }, [streamId, iceServers]);

  return {
    remoteStream,
    connectionState,
    retryConnection,
    viewerId: viewerIdRef.current,
  };
}
