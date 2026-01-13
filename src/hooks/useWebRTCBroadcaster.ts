import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PeerConnection {
  pc: RTCPeerConnection;
  viewerId: string;
}

export function useWebRTCBroadcaster(streamId: string | null, mediaStream: MediaStream | null) {
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([]);
  const [peerCount, setPeerCount] = useState(0);
  const peersRef = useRef<Map<string, PeerConnection>>(new Map());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const iceServersRef = useRef<RTCIceServer[]>([]);

  // Keep refs in sync
  useEffect(() => {
    mediaStreamRef.current = mediaStream;
  }, [mediaStream]);

  useEffect(() => {
    iceServersRef.current = iceServers;
  }, [iceServers]);

  // Fetch ICE servers on mount
  useEffect(() => {
    const fetchIceServers = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("get-turn-credentials");
        if (error) throw error;
        const servers = data?.iceServers || [{ urls: "stun:stun.l.google.com:19302" }];
        setIceServers(servers);
        iceServersRef.current = servers;
      } catch (err) {
        console.error("Failed to fetch ICE servers:", err);
        const fallback = [{ urls: "stun:stun.l.google.com:19302" }];
        setIceServers(fallback);
        iceServersRef.current = fallback;
      }
    };
    fetchIceServers();
  }, []);

  // Create peer connection for a viewer
  const createPeerConnection = useCallback(async (viewerId: string): Promise<RTCPeerConnection | null> => {
    const currentStream = mediaStreamRef.current;
    const currentIceServers = iceServersRef.current;
    
    if (!streamId || !currentStream || currentIceServers.length === 0) {
      console.log("Cannot create peer connection:", { 
        streamId: !!streamId, 
        hasStream: !!currentStream, 
        iceServers: currentIceServers.length 
      });
      return null;
    }

    // Check if we already have a connection for this viewer
    if (peersRef.current.has(viewerId)) {
      console.log("Already have connection for viewer:", viewerId);
      return peersRef.current.get(viewerId)!.pc;
    }

    try {
      console.log("Creating peer connection for viewer:", viewerId);
      const pc = new RTCPeerConnection({ iceServers: currentIceServers });

      // Add all tracks from our stream
      currentStream.getTracks().forEach(track => {
        console.log("Adding track to peer:", track.kind);
        pc.addTrack(track, currentStream);
      });

      // Handle ICE candidates - send to viewer
      pc.onicecandidate = async (event) => {
        if (event.candidate) {
          await supabase.from("live_stream_signals").insert([{
            stream_id: streamId,
            viewer_id: viewerId,
            signal_type: "ice-candidate",
            signal_data: JSON.parse(JSON.stringify({ candidate: event.candidate.toJSON(), from: "broadcaster" })),
          }]);
        }
      };

      pc.onconnectionstatechange = () => {
        console.log(`Peer ${viewerId} connection state:`, pc.connectionState);
        if (pc.connectionState === "failed" || pc.connectionState === "disconnected" || pc.connectionState === "closed") {
          peersRef.current.delete(viewerId);
          setPeerCount(peersRef.current.size);
        } else if (pc.connectionState === "connected") {
          setPeerCount(peersRef.current.size);
        }
      };

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      console.log("Sending offer to viewer:", viewerId);
      await supabase.from("live_stream_signals").insert([{
        stream_id: streamId,
        viewer_id: viewerId,
        signal_type: "offer",
        signal_data: { sdp: offer.sdp, type: offer.type },
      }]);

      peersRef.current.set(viewerId, { pc, viewerId });
      setPeerCount(peersRef.current.size);
      return pc;
    } catch (err) {
      console.error("Error creating peer connection:", err);
      return null;
    }
  }, [streamId]);

  // Handle incoming answer from viewer
  const handleAnswer = useCallback(async (viewerId: string, answer: RTCSessionDescriptionInit) => {
    const peer = peersRef.current.get(viewerId);
    if (!peer) {
      console.log("No peer found for answer from:", viewerId);
      return;
    }

    try {
      console.log("Setting remote description from viewer:", viewerId);
      await peer.pc.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (err) {
      console.error("Error setting remote description:", err);
    }
  }, []);

  // Handle incoming ICE candidate from viewer
  const handleIceCandidate = useCallback(async (viewerId: string, candidate: RTCIceCandidateInit) => {
    const peer = peersRef.current.get(viewerId);
    if (!peer) {
      console.log("No peer found for ICE candidate from:", viewerId);
      return;
    }

    try {
      await peer.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }, []);

  // Subscribe to signaling channel
  useEffect(() => {
    if (!streamId) return;

    console.log("Broadcaster subscribing to signals for stream:", streamId);

    const channel = supabase
      .channel(`broadcaster_${streamId}`)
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

          console.log("Broadcaster received signal:", signal.signal_type, "from viewer:", signal.viewer_id);

          // Only process signals from viewers
          if (signal.signal_type === "answer") {
            await handleAnswer(signal.viewer_id, signal.signal_data);
          } else if (signal.signal_type === "ice-candidate" && signal.signal_data?.from === "viewer") {
            await handleIceCandidate(signal.viewer_id, signal.signal_data.candidate);
          } else if (signal.signal_type === "join") {
            // New viewer joined - create peer connection and send offer
            console.log("New viewer joined:", signal.viewer_id);
            await createPeerConnection(signal.viewer_id);
          }
        }
      )
      .subscribe((status) => {
        console.log("Broadcaster channel status:", status);
      });

    channelRef.current = channel;

    return () => {
      console.log("Broadcaster unsubscribing from signals");
      channel.unsubscribe();
    };
  }, [streamId, createPeerConnection, handleAnswer, handleIceCandidate]);

  // Cleanup all peers
  const cleanup = useCallback(() => {
    console.log("Cleaning up broadcaster connections");
    peersRef.current.forEach(peer => {
      peer.pc.close();
    });
    peersRef.current.clear();
    setPeerCount(0);
    
    if (channelRef.current) {
      channelRef.current.unsubscribe();
      channelRef.current = null;
    }
  }, []);

  return {
    createPeerConnection,
    cleanup,
    peerCount,
  };
}
