import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PeerConnection {
  pc: RTCPeerConnection;
  viewerId: string;
}

export function useWebRTCBroadcaster(streamId: string | null, mediaStream: MediaStream | null) {
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([]);
  const peersRef = useRef<Map<string, PeerConnection>>(new Map());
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
        // Fallback to STUN only
        setIceServers([{ urls: "stun:stun.l.google.com:19302" }]);
      }
    };
    fetchIceServers();
  }, []);

  // Create peer connection for a viewer
  const createPeerConnection = useCallback(async (viewerId: string): Promise<RTCPeerConnection | null> => {
    if (!streamId || !mediaStream || iceServers.length === 0) return null;

    try {
      const pc = new RTCPeerConnection({ iceServers });

      // Add all tracks from our stream
      mediaStream.getTracks().forEach(track => {
        pc.addTrack(track, mediaStream);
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
        if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
          removePeer(viewerId);
        }
      };

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      await supabase.from("live_stream_signals").insert([{
        stream_id: streamId,
        viewer_id: viewerId,
        signal_type: "offer",
        signal_data: { sdp: offer.sdp, type: offer.type },
      }]);

      peersRef.current.set(viewerId, { pc, viewerId });
      return pc;
    } catch (err) {
      console.error("Error creating peer connection:", err);
      return null;
    }
  }, [streamId, mediaStream, iceServers]);

  // Handle incoming answer from viewer
  const handleAnswer = useCallback(async (viewerId: string, answer: RTCSessionDescriptionInit) => {
    const peer = peersRef.current.get(viewerId);
    if (!peer) return;

    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (err) {
      console.error("Error setting remote description:", err);
    }
  }, []);

  // Handle incoming ICE candidate from viewer
  const handleIceCandidate = useCallback(async (viewerId: string, candidate: RTCIceCandidateInit) => {
    const peer = peersRef.current.get(viewerId);
    if (!peer) return;

    try {
      await peer.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }, []);

  // Remove peer connection
  const removePeer = useCallback((viewerId: string) => {
    const peer = peersRef.current.get(viewerId);
    if (peer) {
      peer.pc.close();
      peersRef.current.delete(viewerId);
    }
  }, []);

  // Subscribe to signaling channel
  useEffect(() => {
    if (!streamId) return;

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

          // Only process signals from viewers (answers and their ICE candidates)
          if (signal.signal_type === "answer") {
            await handleAnswer(signal.viewer_id, signal.signal_data);
          } else if (signal.signal_type === "ice-candidate" && signal.signal_data.from === "viewer") {
            await handleIceCandidate(signal.viewer_id, signal.signal_data.candidate);
          } else if (signal.signal_type === "join") {
            // New viewer joined - create peer connection and send offer
            console.log("New viewer joined:", signal.viewer_id);
            await createPeerConnection(signal.viewer_id);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [streamId, createPeerConnection, handleAnswer, handleIceCandidate]);

  // Cleanup all peers
  const cleanup = useCallback(() => {
    peersRef.current.forEach(peer => {
      peer.pc.close();
    });
    peersRef.current.clear();
    
    if (channelRef.current) {
      channelRef.current.unsubscribe();
    }
  }, []);

  return {
    createPeerConnection,
    removePeer,
    cleanup,
    peerCount: peersRef.current.size,
  };
}
