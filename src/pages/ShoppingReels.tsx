import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  X, 
  Heart, 
  MessageCircle, 
  Share2, 
  Volume2, 
  VolumeX,
  ShoppingBag,
  ChevronUp,
  ChevronDown,
  Play,
  Radio,
  Loader2,
  ShoppingCart,
  Tag,
  ExternalLink,
  Users,
  Send,
  Video
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface LiveStreamMessage {
  id: string;
  sender_name: string;
  message: string;
  created_at: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[] | null;
  description: string | null;
}

interface ReelItem {
  id: string;
  title: string | null;
  description: string | null;
  video_url: string;
  view_count: number;
  like_count: number;
  created_at: string;
  store_id: string;
  product_ids: string[] | null;
  store?: {
    name: string;
    slug: string;
    logo_url: string | null;
    primary_color: string | null;
  };
  products?: Product[];
  is_live?: boolean;
}

export default function ShoppingReels() {
  const navigate = useNavigate();
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [likedReels, setLikedReels] = useState<Set<string>>(new Set());
  const [showProducts, setShowProducts] = useState(false);
  const [showLiveChat, setShowLiveChat] = useState(false);
  const [liveMessages, setLiveMessages] = useState<LiveStreamMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [viewerName, setViewerName] = useState(() => localStorage.getItem("viewer_name") || "");
  const [showNameInput, setShowNameInput] = useState(!viewerName);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement }>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCartStore();

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      // Fetch uploaded reels with store info
      const { data: reelsData, error: reelsError } = await supabase
        .from("store_reels")
        .select(`
          *,
          stores:store_id (
            name,
            slug,
            logo_url,
            primary_color
          )
        `)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(50);

      if (reelsError) throw reelsError;

      // Fetch live streams
      const { data: liveData, error: liveError } = await supabase
        .from("live_streams")
        .select(`
          id,
          title,
          store_id,
          viewer_count,
          created_at,
          stores:store_id (
            name,
            slug,
            logo_url,
            primary_color
          )
        `)
        .eq("status", "live")
        .order("viewer_count", { ascending: false });

      if (liveError) throw liveError;

      // Transform live streams into reel format
      const liveReels: ReelItem[] = (liveData || []).map((live: any) => ({
        id: `live-${live.id}`,
        title: live.title,
        description: "Live Now!",
        video_url: "",
        view_count: live.viewer_count || 0,
        like_count: 0,
        created_at: live.created_at,
        store_id: live.store_id,
        product_ids: null,
        store: live.stores,
        is_live: true,
      }));

      // Transform reels data and fetch products for each
      const uploadedReels: ReelItem[] = await Promise.all(
        (reelsData || []).map(async (reel: any) => {
          let products: Product[] = [];
          
          if (reel.product_ids && reel.product_ids.length > 0) {
            const { data: productData } = await supabase
              .from("products")
              .select("id, name, price, images, description")
              .in("id", reel.product_ids);
            
            products = productData || [];
          }

          return {
            ...reel,
            store: reel.stores,
            products,
            is_live: false,
          };
        })
      );

      // Combine: live streams first, then uploaded reels
      setReels([...liveReels, ...uploadedReels]);
    } catch (error) {
      console.error("Error fetching reels:", error);
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to live stream messages when viewing a live reel
  useEffect(() => {
    const currentReel = reels[currentIndex];
    if (!currentReel?.is_live) return;

    const streamId = currentReel.id.replace("live-", "");
    
    // Fetch existing messages
    supabase
      .from("live_stream_messages")
      .select("*")
      .eq("stream_id", streamId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setLiveMessages(data as LiveStreamMessage[]);
      });

    // Subscribe to new messages
    const channel = supabase
      .channel(`reel_stream_${streamId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_stream_messages",
          filter: `stream_id=eq.${streamId}`,
        },
        (payload) => {
          setLiveMessages((prev) => [...prev, payload.new as LiveStreamMessage]);
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [currentIndex, reels]);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveMessages]);

  const handleSendLiveMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentReel = reels[currentIndex];
    if (!newMessage.trim() || !viewerName.trim() || !currentReel?.is_live) return;

    const streamId = currentReel.id.replace("live-", "");
    localStorage.setItem("viewer_name", viewerName);

    await supabase.from("live_stream_messages").insert({
      stream_id: streamId,
      sender_name: viewerName,
      message: newMessage,
    });

    setNewMessage("");
  };

  const handleSetViewerName = (e: React.FormEvent) => {
    e.preventDefault();
    if (viewerName.trim()) {
      localStorage.setItem("viewer_name", viewerName);
      setShowNameInput(false);
    }
  };

  const incrementViewCount = async (reelId: string) => {
    if (reelId.startsWith("live-")) return;
    
    try {
      const currentReel = reels.find(r => r.id === reelId);
      await supabase
        .from("store_reels")
        .update({ view_count: (currentReel?.view_count || 0) + 1 })
        .eq("id", reelId);
    } catch (error) {
      console.error("Error incrementing view count:", error);
    }
  };

  const goToReel = useCallback((index: number) => {
    if (index < 0 || index >= reels.length) return;
    
    // Pause current video
    const currentReel = reels[currentIndex];
    if (currentReel && !currentReel.is_live) {
      const currentVideo = videoRefs.current[currentReel.id];
      currentVideo?.pause();
    }

    setCurrentIndex(index);
    setShowProducts(false);
    setShowLiveChat(false);
    setLiveMessages([]);
    // Play new video
    const newReel = reels[index];
    if (newReel && !newReel.is_live) {
      setTimeout(() => {
        const newVideo = videoRefs.current[newReel.id];
        if (newVideo) {
          newVideo.currentTime = 0;
          newVideo.play().catch(() => {});
          incrementViewCount(newReel.id);
        }
      }, 100);
    }
  }, [currentIndex, reels]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      goToReel(currentIndex - 1);
    } else if (e.key === "ArrowDown") {
      goToReel(currentIndex + 1);
    }
  }, [currentIndex, goToReel]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToReel(currentIndex + 1);
      } else {
        goToReel(currentIndex - 1);
      }
    }
  };

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY > 0) {
      goToReel(currentIndex + 1);
    } else {
      goToReel(currentIndex - 1);
    }
  }, [currentIndex, goToReel]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      return () => container.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  // Auto-play first video when loaded
  useEffect(() => {
    if (reels.length > 0 && !reels[0].is_live) {
      const firstVideo = videoRefs.current[reels[0].id];
      if (firstVideo) {
        firstVideo.play().catch(() => {});
        incrementViewCount(reels[0].id);
      }
    }
  }, [reels]);

  const handleLike = (reelId: string) => {
    setLikedReels(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reelId)) {
        newSet.delete(reelId);
      } else {
        newSet.add(reelId);
      }
      return newSet;
    });
  };

  const handleShare = async (reel: ReelItem) => {
    const storeSlug = reel.store?.slug;
    // Use path-based URL which works with current SSL setup
    const url = storeSlug ? `${window.location.origin}/${storeSlug}` : window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: reel.title || "Check out this reel!",
          text: reel.description || "Amazing products on GrowGlobal",
          url,
        });
      } catch (error) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success("Link copied!");
    }
  };

  const visitStore = (reel: ReelItem) => {
    if (reel.store?.slug) {
      // Use path-based routing which works with current SSL setup
      navigate(`/${reel.store.slug}`);
    }
  };

  const handleAddToCart = (product: Product, reel: ReelItem) => {
    const storeSlug = reel.store?.slug;
    if (!storeSlug) {
      toast.error("Store not found");
      return;
    }
    
    addItem(storeSlug, {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0],
    });
    toast.success(`${product.name} added to cart!`);
  };

  const viewProduct = (product: Product, reel: ReelItem) => {
    if (reel.store?.slug) {
      // Use path-based routing
      navigate(`/${reel.store.slug}/product/${product.id}`);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white">
        <Play className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl font-medium">No reels yet</p>
        <p className="text-white/60 mt-2">Check back soon for amazing shopping videos!</p>
        <Button 
          variant="outline" 
          className="mt-6 text-white border-white/30 hover:bg-white/10"
          onClick={() => navigate("/")}
        >
          Go Home
        </Button>
      </div>
    );
  }

  const currentReel = reels[currentIndex];
  const hasProducts = currentReel?.products && currentReel.products.length > 0;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 bg-black overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 left-4 z-50 text-white hover:bg-white/20"
        onClick={() => navigate("/")}
      >
        <X className="w-6 h-6" />
      </Button>

      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
        <h1 className="text-white font-bold text-lg">Shopping Reels</h1>
      </div>

      {/* Navigation arrows (desktop) */}
      <div className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-50 flex-col gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => goToReel(currentIndex - 1)}
          disabled={currentIndex === 0}
        >
          <ChevronUp className="w-6 h-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20 disabled:opacity-30"
          onClick={() => goToReel(currentIndex + 1)}
          disabled={currentIndex === reels.length - 1}
        >
          <ChevronDown className="w-6 h-6" />
        </Button>
      </div>

      {/* Reels container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentReel.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {currentReel.is_live ? (
            // Live stream embedded viewer - Interactive chat experience
            <div className="w-full h-full flex flex-col">
              {/* Live stream visual with animated background */}
              <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                {/* Animated gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 via-black to-purple-900/40" />
                <div className="absolute inset-0">
                  <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-red-500/10 rounded-full blur-3xl animate-pulse" />
                  <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700" />
                </div>
                
                {/* Content */}
                <div className="relative text-center text-white p-6 z-10">
                  {/* Live broadcasting animation */}
                  <div className="relative inline-block mb-8">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-500/30 to-red-600/20 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-2 border-red-500/50 animate-ping" />
                      <div className="absolute inset-2 rounded-full border border-red-400/30 animate-pulse" />
                      <Video className="w-16 h-16 text-red-400" />
                    </div>
                  </div>
                  
                  <h2 className="text-3xl font-bold mb-2">{currentReel.title}</h2>
                  <p className="text-white/70 mb-4 text-lg">by {currentReel.store?.name}</p>
                  
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                      <Users className="w-5 h-5 text-green-400" />
                      <span className="font-semibold">{currentReel.view_count}</span>
                      <span className="text-white/60">watching</span>
                    </span>
                  </div>
                  
                  <p className="text-white/60 text-sm max-w-md mx-auto mb-6">
                    The seller is broadcasting live! Join the chat to interact and ask questions about products.
                  </p>
                  
                  {/* CTA button to open chat */}
                  {!showLiveChat && (
                    <Button
                      onClick={() => setShowLiveChat(true)}
                      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold px-8 py-3 rounded-full shadow-lg shadow-red-500/25"
                    >
                      <MessageCircle className="w-5 h-5 mr-2" />
                      Join Live Chat
                    </Button>
                  )}
                </div>
              </div>

              {/* Floating chat toggle when chat is open */}
              {showLiveChat && (
                <Button
                  className="absolute bottom-28 left-4 z-50 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm"
                  onClick={() => setShowLiveChat(false)}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Hide Chat
                </Button>
              )}
            </div>
          ) : (
            // Video reel
            <video
              ref={(el) => { if (el) videoRefs.current[currentReel.id] = el; }}
              src={currentReel.video_url}
              className="w-full h-full object-contain"
              loop
              playsInline
              muted={isMuted}
              onClick={() => {
                const video = videoRefs.current[currentReel.id];
                if (video) {
                  video.paused ? video.play() : video.pause();
                }
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Live indicator */}
      {currentReel.is_live && (
        <div className="absolute top-16 left-4 z-50 flex items-center gap-2 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
          LIVE
        </div>
      )}

      {/* Live chat panel */}
      <AnimatePresence>
        {showLiveChat && currentReel.is_live && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute top-16 right-0 bottom-20 w-80 z-50 bg-black/80 backdrop-blur-sm rounded-l-xl overflow-hidden flex flex-col"
          >
            <div className="py-3 px-4 border-b border-white/20 flex items-center justify-between">
              <span className="text-sm font-medium text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Live Chat
              </span>
              <Button variant="ghost" size="icon" className="text-white h-8 w-8" onClick={() => setShowLiveChat(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <ScrollArea className="flex-1 p-3">
              <div className="space-y-3">
                {liveMessages.length === 0 ? (
                  <p className="text-white/50 text-sm text-center py-4">No messages yet. Be the first to chat!</p>
                ) : (
                  liveMessages.map((msg) => (
                    <div key={msg.id} className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{msg.sender_name}</span>
                        <span className="text-xs text-white/50">
                          {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-white/80">{msg.message}</p>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {showNameInput ? (
              <form onSubmit={handleSetViewerName} className="p-3 border-t border-white/20 space-y-2">
                <Input
                  value={viewerName}
                  onChange={(e) => setViewerName(e.target.value)}
                  placeholder="Enter your name to chat..."
                  className="w-full bg-white/10 border-white/20 text-white placeholder:text-white/50"
                />
                <Button type="submit" className="w-full bg-red-500 hover:bg-red-600">
                  Join Chat
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSendLiveMessage} className="p-3 border-t border-white/20 flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Send a message..."
                  className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                />
                <Button type="submit" size="icon" className="bg-red-500 hover:bg-red-600">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product tag indicator */}
      {hasProducts && !showProducts && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute bottom-32 left-4 z-50 flex items-center gap-2 bg-white/90 text-black text-sm font-medium px-4 py-2 rounded-full shadow-lg"
          onClick={() => setShowProducts(true)}
        >
          <Tag className="w-4 h-4" />
          View {currentReel.products?.length} Product{(currentReel.products?.length || 0) > 1 ? "s" : ""}
        </motion.button>
      )}

      {/* Products panel */}
      <AnimatePresence>
        {showProducts && hasProducts && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl max-h-[60vh] overflow-hidden"
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Products in this Reel
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setShowProducts(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto max-h-[calc(60vh-60px)]">
              {currentReel.products?.map((product) => (
                <Card key={product.id} className="p-3 flex gap-3">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{product.name}</h4>
                    <p className="text-lg font-bold text-primary mt-1">
                      ${product.price.toFixed(2)}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => viewProduct(product, currentReel)}
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        View
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleAddToCart(product, currentReel)}
                      >
                        <ShoppingCart className="w-3 h-3 mr-1" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
              
              {/* Visit store button */}
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => visitStore(currentReel)}
              >
                Visit {currentReel.store?.name || "Store"}
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions sidebar */}
      <div className="absolute right-4 bottom-24 z-40 flex flex-col items-center gap-6">
        {/* Store avatar */}
        <button 
          className="w-12 h-12 rounded-full border-2 border-white overflow-hidden"
          onClick={() => visitStore(currentReel)}
        >
          {currentReel.store?.logo_url ? (
            <img 
              src={currentReel.store.logo_url} 
              alt={currentReel.store.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div 
              className="w-full h-full flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: currentReel.store?.primary_color || "#8B5CF6" }}
            >
              {currentReel.store?.name?.charAt(0) || "S"}
            </div>
          )}
        </button>

        {/* Products */}
        {hasProducts && (
          <button 
            className="flex flex-col items-center"
            onClick={() => setShowProducts(true)}
          >
            <div className="relative">
              <ShoppingBag className="w-8 h-8 text-white" />
              <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {currentReel.products?.length}
              </span>
            </div>
            <span className="text-white text-xs mt-1">Shop</span>
          </button>
        )}

        {/* Like */}
        <button 
          className="flex flex-col items-center"
          onClick={() => handleLike(currentReel.id)}
        >
          <Heart 
            className={`w-8 h-8 ${likedReels.has(currentReel.id) ? "fill-red-500 text-red-500" : "text-white"}`}
          />
          <span className="text-white text-xs mt-1">
            {currentReel.like_count + (likedReels.has(currentReel.id) ? 1 : 0)}
          </span>
        </button>

        {/* Comment */}
        <button className="flex flex-col items-center">
          <MessageCircle className="w-8 h-8 text-white" />
          <span className="text-white text-xs mt-1">0</span>
        </button>

        {/* Share */}
        <button 
          className="flex flex-col items-center"
          onClick={() => handleShare(currentReel)}
        >
          <Share2 className="w-8 h-8 text-white" />
          <span className="text-white text-xs mt-1">Share</span>
        </button>

        {/* Mute toggle */}
        {!currentReel.is_live && (
          <button 
            className="flex flex-col items-center"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX className="w-8 h-8 text-white" />
            ) : (
              <Volume2 className="w-8 h-8 text-white" />
            )}
          </button>
        )}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-4 left-4 right-20 z-40">
        <button 
          className="flex items-center gap-2 mb-2"
          onClick={() => visitStore(currentReel)}
        >
          <span className="text-white font-bold">@{currentReel.store?.slug || "store"}</span>
          <ShoppingBag className="w-4 h-4 text-white" />
        </button>
        {currentReel.title && (
          <p className="text-white font-medium">{currentReel.title}</p>
        )}
        {currentReel.description && (
          <p className="text-white/80 text-sm mt-1 line-clamp-2">{currentReel.description}</p>
        )}
      </div>

      {/* Progress indicators */}
      <div className="absolute bottom-0 left-0 right-0 z-40 flex gap-1 p-2">
        {reels.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index === currentIndex ? "bg-white" : "bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
