import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Video, VideoOff, Mic, MicOff, Users, Send, X, SwitchCamera, Link2, CheckCircle, Copy } from "lucide-react";
import { useLiveStream } from "@/hooks/useLiveStream";
import { useWebRTCBroadcaster } from "@/hooks/useWebRTCBroadcaster";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface LiveStreamBroadcasterProps {
  storeId: string;
  storeName: string;
  onClose: () => void;
}


export function LiveStreamBroadcaster({ storeId, storeName, onClose }: LiveStreamBroadcasterProps) {
  const {
    isLive,
    stream,
    messages,
    viewerCount,
    mediaStream,
    cameraFacing,
    startBroadcast,
    stopBroadcast,
    switchCamera,
    sendMessage,
  } = useLiveStream(storeId);

  // WebRTC broadcaster for real video streaming
  const { cleanup: cleanupWebRTC } = useWebRTCBroadcaster(stream?.id || null, mediaStream);

  const [title, setTitle] = useState("Live Shopping Session");
  const [newMessage, setNewMessage] = useState("");
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [linkCopied, setLinkCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate shareable link
  const shareableLink = stream?.id 
    ? `${window.location.origin}/live/${stream.id}` 
    : null;

  const copyShareLink = async () => {
    if (!shareableLink) return;
    try {
      await navigator.clipboard.writeText(shareableLink);
      setLinkCopied(true);
      toast.success("Link copied! Share it with your audience.");
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  // Attach stream to video element
  useEffect(() => {
    if (videoRef.current && mediaStream) {
      videoRef.current.srcObject = mediaStream;
    }
  }, [mediaStream]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStart = async () => {
    await startBroadcast(title);
  };

  const handleStop = async () => {
    cleanupWebRTC();
    await stopBroadcast();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await sendMessage(storeName, newMessage);
    setNewMessage("");
  };

  const toggleVideo = () => {
    if (mediaStream) {
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (mediaStream) {
      const audioTrack = mediaStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto h-full flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {isLive && (
              <span className="flex items-center gap-2 px-3 py-1 bg-red-500 text-white text-sm font-medium rounded-full animate-pulse">
                <span className="w-2 h-2 bg-white rounded-full" />
                LIVE
              </span>
            )}
            <h1 className="text-xl font-bold text-foreground">
              {isLive ? stream?.title : "Start Live Selling"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {isLive && shareableLink && (
              <Button
                variant="outline"
                size="sm"
                onClick={copyShareLink}
                className="gap-2"
              >
                {linkCopied ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    Copy Stream Link
                  </>
                )}
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 grid lg:grid-cols-3 gap-4 overflow-hidden">
          {/* Video Section */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="relative flex-1 bg-black rounded-xl overflow-hidden min-h-[300px]">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {!isLive && (
                <div className="absolute inset-0 flex items-center justify-center bg-secondary/80">
                  <div className="text-center p-6">
                    <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h2 className="text-xl font-semibold text-foreground mb-2">
                      Ready to go live?
                    </h2>
                    <p className="text-muted-foreground mb-4 max-w-sm">
                      Start your live shopping session and connect with your customers in real-time.
                    </p>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Stream title..."
                      className="mb-4 max-w-xs mx-auto"
                    />
                    <Button onClick={handleStart} size="lg" className="bg-red-500 hover:bg-red-600 text-white">
                      <Video className="w-5 h-5 mr-2" />
                      Go Live
                    </Button>
                  </div>
                </div>
              )}

              {/* Live Controls Overlay */}
              {isLive && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`rounded-full ${!isVideoEnabled ? "bg-red-500/20 text-red-500" : "text-white"}`}
                    onClick={toggleVideo}
                  >
                    {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`rounded-full ${!isAudioEnabled ? "bg-red-500/20 text-red-500" : "text-white"}`}
                    onClick={toggleAudio}
                  >
                    {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-white hover:bg-white/20"
                    onClick={switchCamera}
                    title={`Switch to ${cameraFacing === "user" ? "back" : "front"} camera`}
                  >
                    <SwitchCamera className="w-5 h-5" />
                  </Button>
                  <div className="w-px h-6 bg-white/20" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-400 hover:bg-red-500/20"
                    onClick={handleStop}
                  >
                    End Stream
                  </Button>
                </div>
              )}

              {/* Viewer Count */}
              {isLive && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1">
                  <Users className="w-4 h-4 text-white" />
                  <span className="text-sm text-white font-medium">{viewerCount}</span>
                </div>
              )}
            </div>
          </div>

          {/* Chat Section */}
          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="py-3 border-b">
              <CardTitle className="text-sm font-medium">Live Chat</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
              <ScrollArea className="flex-1 p-4">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    {isLive ? "No messages yet. Chat will appear here." : "Start streaming to enable chat."}
                  </div>
                ) : (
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
                )}
              </ScrollArea>

              {isLive && (
                <form onSubmit={handleSendMessage} className="p-3 border-t flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Send a message..."
                    className="flex-1"
                  />
                  <Button type="submit" size="icon">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
