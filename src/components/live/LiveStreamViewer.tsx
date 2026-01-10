import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Video, Users, Send, X, Play, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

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

interface LiveStreamViewerProps {
  storeId: string;
  storeName: string;
  primaryColor: string;
  onClose?: () => void;
  isExpanded?: boolean;
  onExpand?: () => void;
}

export function LiveStreamViewer({
  storeId,
  storeName,
  primaryColor,
  onClose,
  isExpanded = false,
  onExpand,
}: LiveStreamViewerProps) {
  const [stream, setStream] = useState<LiveStream | null>(null);
  const [messages, setMessages] = useState<LiveStreamMessage[]>([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [newMessage, setNewMessage] = useState("");
  const [viewerName, setViewerName] = useState(() => {
    return localStorage.getItem("viewer_name") || "";
  });
  const [showNameInput, setShowNameInput] = useState(!viewerName);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch active stream
  useEffect(() => {
    const fetchStream = async () => {
      const { data } = await supabase
        .from("live_streams")
        .select("*")
        .eq("store_id", storeId)
        .eq("status", "live")
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setStream(data as LiveStream);
        setViewerCount(data.viewer_count || 0);
      }
    };

    fetchStream();
  }, [storeId]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!stream?.id) return;

    const channel = supabase
      .channel(`viewer_stream_${stream.id}`)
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
            setStream(null);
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

  if (!stream) return null;

  // Mini floating indicator
  if (!isExpanded) {
    return (
      <button
        onClick={onExpand}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all animate-pulse"
      >
        <span className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
          </span>
          <Video className="w-5 h-5" />
        </span>
        <span className="font-medium">{storeName} is LIVE!</span>
        <Play className="w-4 h-4" />
      </button>
    );
  }

  // Expanded viewer
  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto h-full flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 px-3 py-1 bg-red-500 text-white text-sm font-medium rounded-full animate-pulse">
              <span className="w-2 h-2 bg-white rounded-full" />
              LIVE
            </span>
            <h1 className="text-xl font-bold text-foreground">{stream.title}</h1>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="w-4 h-4" />
              <span className="text-sm">{viewerCount}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex-1 grid lg:grid-cols-3 gap-4 overflow-hidden">
          {/* Video Section - For demo, show placeholder since we're not doing actual WebRTC relay */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="relative flex-1 bg-black rounded-xl overflow-hidden min-h-[300px] flex items-center justify-center">
              <div className="text-center text-white p-6">
                <Video className="w-20 h-20 mx-auto mb-4 opacity-50" />
                <h2 className="text-2xl font-bold mb-2">{storeName} is Live!</h2>
                <p className="text-white/70 max-w-md">
                  The seller is currently broadcasting live. Join the chat to interact!
                </p>
                <div
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{ backgroundColor: `${primaryColor}30` }}
                >
                  <span className="relative flex h-3 w-3">
                    <span
                      className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                      style={{ backgroundColor: primaryColor }}
                    ></span>
                    <span
                      className="relative inline-flex rounded-full h-3 w-3"
                      style={{ backgroundColor: primaryColor }}
                    ></span>
                  </span>
                  <span style={{ color: primaryColor }}>Live Session Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="flex flex-col bg-card rounded-xl border border-border overflow-hidden">
            <div className="py-3 px-4 border-b flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Live Chat</span>
            </div>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-3">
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
              <form onSubmit={handleSetName} className="p-3 border-t space-y-2">
                <Input
                  value={viewerName}
                  onChange={(e) => setViewerName(e.target.value)}
                  placeholder="Enter your name to chat..."
                  className="w-full"
                />
                <Button type="submit" className="w-full" style={{ backgroundColor: primaryColor }}>
                  Join Chat
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSendMessage} className="p-3 border-t flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Send a message..."
                  className="flex-1"
                />
                <Button type="submit" size="icon" style={{ backgroundColor: primaryColor }}>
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
