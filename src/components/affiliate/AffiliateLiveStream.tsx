import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Video, VideoOff, Mic, MicOff, Send, SwitchCamera, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface AffiliateLiveStreamProps {
  affiliateId: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
}

interface ChatMessage {
  id: string;
  sender_name: string;
  message: string;
  created_at: string;
}

export function AffiliateLiveStream({ affiliateId }: AffiliateLiveStreamProps) {
  const [isLive, setIsLive] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">("user");
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [title, setTitle] = useState("Live Product Showcase");
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Fetch products for showcase
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, price, images")
        .eq("is_active", true)
        .limit(20);
      
      if (data) setProducts(data);
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (videoRef.current && mediaStream) {
      videoRef.current.srcObject = mediaStream;
    }
  }, [mediaStream]);

  const startLive = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: 1280, height: 720 },
        audio: true,
      });

      setMediaStream(stream);
      setIsLive(true);
      toast.success("You're live! Start showcasing products.");
    } catch (error) {
      console.error("Error starting live:", error);
      toast.error("Could not access camera. Please check permissions.");
    }
  };

  const stopLive = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    setIsLive(false);
    toast.success("Live stream ended");
  };

  const switchCamera = async () => {
    if (!mediaStream) return;

    const newFacing = cameraFacing === "user" ? "environment" : "user";

    try {
      const currentVideoTrack = mediaStream.getVideoTracks()[0];
      if (currentVideoTrack) currentVideoTrack.stop();

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacing, width: 1280, height: 720 },
        audio: false,
      });

      const newVideoTrack = newStream.getVideoTracks()[0];
      mediaStream.removeTrack(currentVideoTrack);
      mediaStream.addTrack(newVideoTrack);

      setCameraFacing(newFacing);
      toast.success(`Switched to ${newFacing === "user" ? "front" : "back"} camera`);
    } catch (error) {
      console.error("Error switching camera:", error);
      toast.error("Could not switch camera");
    }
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

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      sender_name: "You (Affiliate)",
      message: newMessage,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, message]);
    setNewMessage("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Go Live</h2>
        <p className="text-muted-foreground">
          Start a live session to showcase products and engage with viewers
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video Preview */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-video bg-black">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {!isLive && (
                <div className="absolute inset-0 flex items-center justify-center bg-secondary/90">
                  <div className="text-center p-6">
                    <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Ready to go live?</h3>
                    <p className="text-muted-foreground mb-4 max-w-sm">
                      Start showcasing products to your audience and earn commissions!
                    </p>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Stream title..."
                      className="mb-4 max-w-xs mx-auto"
                    />
                    <Button onClick={startLive} size="lg" className="bg-red-500 hover:bg-red-600">
                      <Video className="w-5 h-5 mr-2" />
                      Go Live
                    </Button>
                  </div>
                </div>
              )}

              {isLive && (
                <>
                  <Badge className="absolute top-4 left-4 bg-red-500 animate-pulse">
                    LIVE
                  </Badge>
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
                      className="rounded-full text-white"
                      onClick={switchCamera}
                    >
                      <SwitchCamera className="w-5 h-5" />
                    </Button>
                    <div className="w-px h-6 bg-white/20" />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-400"
                      onClick={stopLive}
                    >
                      End
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Products to Showcase */}
          {isLive && (
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Products to Showcase</CardTitle>
                <CardDescription>Select products to display affiliate links</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {products.slice(0, 8).map((product) => (
                    <button
                      key={product.id}
                      onClick={() => toggleProductSelection(product.id)}
                      className={`flex-shrink-0 w-20 p-2 rounded-lg border-2 transition-colors ${
                        selectedProducts.includes(product.id)
                          ? "border-primary bg-primary/10"
                          : "border-muted hover:border-muted-foreground"
                      }`}
                    >
                      <div className="aspect-square bg-muted rounded mb-1 overflow-hidden">
                        {product.images?.[0] && (
                          <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <p className="text-xs truncate">{product.name}</p>
                      <p className="text-xs font-semibold">₹{product.price}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Chat Section */}
        <Card className="flex flex-col h-[500px]">
          <CardHeader className="py-3 border-b">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="w-4 h-4" />
              Live Chat
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <ScrollArea className="flex-1 p-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm py-8">
                  {isLive ? "Messages will appear here" : "Start streaming to enable chat"}
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div key={msg.id} className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{msg.sender_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{msg.message}</p>
                    </div>
                  ))}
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
  );
}
