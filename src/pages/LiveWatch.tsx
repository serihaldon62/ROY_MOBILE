import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Video, Users, Send, Store, MessageCircle, Share2, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { useWebRTCViewer } from "@/hooks/useWebRTCViewer";
import { Helmet } from "react-helmet-async";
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
}

interface StoreInfo {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  primary_color: string | null;
}

export default function LiveWatch() {
  const { streamId } = useParams<{ streamId: string }>();
  const [stream, setStream] = useState<LiveStream | null>(null);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [messages, setMessages] = useState<LiveStreamMessage[]>([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [newMessage, setNewMessage] = useState("");
  const [viewerName, setViewerName] = useState(() => {
    return localStorage.getItem("viewer_name") || "";
  });
  const [showNameInput, setShowNameInput] = useState(!viewerName);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // WebRTC viewer for real video streaming
  const { remoteStream, connectionState } = useWebRTCViewer(streamId || null);

  // Attach remote stream to video element
  useEffect(() => {
    if (videoRef.current && remoteStream) {
      videoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Fetch stream and store info
  useEffect(() => {
    const fetchData = async () => {
      if (!streamId) {
        setError("Stream not found");
        setLoading(false);
        return;
      }

      const { data: streamData, error: streamError } = await supabase
        .from("live_streams")
        .select("*")
        .eq("id", streamId)
        .single();

      if (streamError || !streamData) {
        setError("Stream not found or has ended");
        setLoading(false);
        return;
      }

      setStream(streamData as LiveStream);
      setViewerCount(streamData.viewer_count || 0);

      // Increment viewer count
      await supabase
        .from("live_streams")
        .update({ viewer_count: (streamData.viewer_count || 0) + 1 })
        .eq("id", streamId);

      // Fetch store info
      const { data: storeData } = await supabase
        .from("stores")
        .select("id, name, slug, logo_url, primary_color")
        .eq("id", streamData.store_id)
        .single();

      if (storeData) {
        setStore(storeData as StoreInfo);
      }

      setLoading(false);
    };

    fetchData();

    // Cleanup: decrement viewer count on unmount
    return () => {
      if (streamId && stream) {
        supabase
          .from("live_streams")
          .update({ viewer_count: Math.max(0, viewerCount - 1) })
          .eq("id", streamId);
      }
    };
  }, [streamId]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!stream?.id) return;

    const channel = supabase
      .channel(`public_stream_${stream.id}`)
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
            setStream({ ...stream, status: "ended" });
          }
        }
      )
      .subscribe();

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

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !viewerName.trim() || !stream?.id) return;

    localStorage.setItem("viewer_name", viewerName);

    await supabase.from("live_stream_messages").insert({
      stream_id: stream.id,
      sender_name: viewerName,
      message: newMessage,
    });

    setNewMessage("");
  };

  const handleSetName = (e: React.FormEvent) => {
    e.preventDefault();
    if (viewerName.trim()) {
      localStorage.setItem("viewer_name", viewerName);
      setShowNameInput(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: stream?.title || "Live Stream",
          text: `Watch ${store?.name}'s live stream!`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const primaryColor = store?.primary_color || "#6366f1";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading stream...</p>
        </div>
      </div>
    );
  }

  if (error || !stream) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Helmet>
          <title>Stream Not Found</title>
        </Helmet>
        <div className="text-center p-6">
          <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Stream Not Found</h1>
          <p className="text-muted-foreground mb-6">{error || "This stream may have ended or doesn't exist."}</p>
          <Link to="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (stream.status === "ended") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Helmet>
          <title>Stream Ended - {store?.name}</title>
        </Helmet>
        <div className="text-center p-6">
          <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Stream Ended</h1>
          <p className="text-muted-foreground mb-6">This live stream has ended. Thanks for watching!</p>
          {store && (
            <Link to={`/${store.slug}`}>
              <Button style={{ backgroundColor: primaryColor }}>
                <Store className="w-4 h-4 mr-2" />
                Visit {store.name}'s Store
              </Button>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{stream.title} - {store?.name} Live</title>
        <meta name="description" content={`Watch ${store?.name}'s live stream: ${stream.title}`} />
      </Helmet>

      <div className="container mx-auto h-screen flex flex-col p-2 sm:p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 sm:mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 bg-red-500 text-white text-xs sm:text-sm font-medium rounded-full animate-pulse">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full" />
              LIVE
            </span>
            {store?.logo_url && (
              <img src={store.logo_url} alt={store.name} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover" />
            )}
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold text-foreground truncate">{stream.title}</h1>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{store?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="w-4 h-4" />
              <span className="text-sm">{viewerCount}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
              {copied ? <CheckCircle className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? "Copied!" : "Share"}</span>
            </Button>
            {store && (
              <Link to={`/${store.slug}`}>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Store className="w-4 h-4" />
                  <span className="hidden sm:inline">Store</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="flex-1 grid lg:grid-cols-3 gap-3 sm:gap-4 overflow-hidden min-h-0">
          {/* Video Section */}
          <div className="lg:col-span-2 flex flex-col min-h-0">
            <div className="relative flex-1 bg-black rounded-xl overflow-hidden min-h-[200px] sm:min-h-[300px] flex items-center justify-center">
              {remoteStream ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-white p-4 sm:p-6">
                  <Video className="w-12 h-12 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 opacity-50" />
                  <h2 className="text-lg sm:text-2xl font-bold mb-2">{store?.name} is Live!</h2>
                  <p className="text-white/70 text-sm sm:text-base max-w-md">
                    {connectionState === "connecting" 
                      ? "Connecting to stream..." 
                      : "Join the chat to interact with the seller!"}
                  </p>
                  <div
                    className="mt-3 sm:mt-4 inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm"
                    style={{ backgroundColor: `${primaryColor}30` }}
                  >
                    <span className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3">
                      <span
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                        style={{ backgroundColor: primaryColor }}
                      />
                      <span
                        className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3"
                        style={{ backgroundColor: primaryColor }}
                      />
                    </span>
                    <span style={{ color: primaryColor }}>Live Session Active</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chat Section */}
          <div className="flex flex-col bg-card rounded-xl border border-border overflow-hidden min-h-[250px] lg:min-h-0">
            <div className="py-2.5 sm:py-3 px-3 sm:px-4 border-b flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Live Chat</span>
            </div>

            <ScrollArea className="flex-1 p-3 sm:p-4">
              <div className="space-y-2.5 sm:space-y-3">
                {messages.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-8">
                    No messages yet. Be the first to chat!
                  </p>
                )}
                {messages.map((msg) => (
                  <div key={msg.id} className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{msg.sender_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{msg.message}</p>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {showNameInput ? (
              <form onSubmit={handleSetName} className="p-2.5 sm:p-3 border-t space-y-2">
                <Input
                  value={viewerName}
                  onChange={(e) => setViewerName(e.target.value)}
                  placeholder="Enter your name to chat..."
                  className="w-full min-h-[44px]"
                />
                <Button type="submit" className="w-full min-h-[44px]" style={{ backgroundColor: primaryColor }}>
                  Join Chat
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSendMessage} className="p-2.5 sm:p-3 border-t flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Send a message..."
                  className="flex-1 min-h-[44px]"
                />
                <Button type="submit" size="icon" className="min-h-[44px] min-w-[44px]" style={{ backgroundColor: primaryColor }}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
