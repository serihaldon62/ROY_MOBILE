import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  X, 
  Heart, 
  MessageCircle, 
  Share2, 
  Volume2, 
  VolumeX,
  ShoppingBag,
  Play,
  Loader2,
  ShoppingCart,
  Tag,
  ExternalLink,
  Pause,
  Radio,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { LiveVideoPlayer } from "@/components/live/LiveVideoPlayer";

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
  // Live stream specific fields
  isLive?: boolean;
  viewer_count?: number;
}

export default function ShoppingReels() {
  const navigate = useNavigate();
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [likedReels, setLikedReels] = useState<Set<string>>(new Set());
  const [showProducts, setShowProducts] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playingStates, setPlayingStates] = useState<{ [key: string]: boolean }>({});
  const [liveConnectionStates, setLiveConnectionStates] = useState<{ [key: string]: string }>({});
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement }>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const { addItem } = useCartStore();

  useEffect(() => {
    fetchReels();
    
    // Subscribe to live stream changes
    const channel = supabase
      .channel('reels-live-streams')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_streams',
          filter: 'status=eq.live'
        },
        () => {
          // Refresh when live streams change
          fetchReels();
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchReels = async () => {
    try {
      // Fetch live streams first (they get priority)
      const { data: liveStreams, error: liveError } = await supabase
        .from("live_streams")
        .select(`
          id,
          title,
          viewer_count,
          created_at,
          store_id,
          stores:store_id (
            name,
            slug,
            logo_url,
            primary_color
          )
        `)
        .eq("status", "live")
        .order("viewer_count", { ascending: false });

      if (liveError) {
        console.error("Error fetching live streams:", liveError);
      }

      // Transform live streams to reel format
      const liveReels: ReelItem[] = (liveStreams || []).map((stream: any) => ({
        id: stream.id,
        title: stream.title || "Live Now!",
        description: `${stream.stores?.name || 'Store'} is live! Join the stream.`,
        video_url: "", // Not used for live streams
        view_count: stream.viewer_count || 0,
        like_count: 0,
        created_at: stream.created_at,
        store_id: stream.store_id,
        product_ids: null,
        store: stream.stores,
        products: [],
        isLive: true,
        viewer_count: stream.viewer_count || 0,
      }));

      // Fetch only APPROVED uploaded reels with store info (AI moderated for quality)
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
        .eq("moderation_status", "approved") // Only show AI-approved reels
        .order("overall_score", { ascending: false }) // Best quality first
        .order("created_at", { ascending: false })
        .limit(50);

      if (reelsError) throw reelsError;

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
            isLive: false,
          };
        })
      );

      // Combine: Live streams first, then uploaded reels
      setReels([...liveReels, ...uploadedReels]);
    } catch (error) {
      console.error("Error fetching reels:", error);
    } finally {
      setLoading(false);
    }
  };

  // Setup IntersectionObserver for snap detection and auto-play
  useEffect(() => {
    if (reels.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const reelId = entry.target.getAttribute("data-reel-id");
          const isLive = entry.target.getAttribute("data-is-live") === "true";
          if (!reelId) return;

          // Skip observer logic for live streams (they handle their own playback)
          if (isLive) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
              const index = reels.findIndex(r => r.id === reelId);
              setCurrentIndex(index);
            }
            return;
          }

          const video = videoRefs.current[reelId];
          
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            // This reel is now visible - play it
            const index = reels.findIndex(r => r.id === reelId);
            setCurrentIndex(index);
            
            if (video) {
              video.currentTime = 0;
              video.play().catch(() => {});
              setPlayingStates(prev => ({ ...prev, [reelId]: true }));
              incrementViewCount(reelId);
            }
          } else {
            // This reel is not visible - pause it
            if (video) {
              video.pause();
              setPlayingStates(prev => ({ ...prev, [reelId]: false }));
            }
          }
        });
      },
      {
        root: containerRef.current,
        threshold: 0.5,
      }
    );

    // Observe all reel containers
    const reelElements = document.querySelectorAll("[data-reel-id]");
    reelElements.forEach((el) => observerRef.current?.observe(el));

    return () => {
      observerRef.current?.disconnect();
    };
  }, [reels]);

  const incrementViewCount = async (reelId: string) => {
    try {
      const currentReel = reels.find(r => r.id === reelId);
      if (currentReel?.isLive) return; // Don't increment for live streams
      
      await supabase
        .from("store_reels")
        .update({ view_count: (currentReel?.view_count || 0) + 1 })
        .eq("id", reelId);
    } catch (error) {
      console.error("Error incrementing view count:", error);
    }
  };

  const togglePlayPause = (reelId: string) => {
    const video = videoRefs.current[reelId];
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setPlayingStates(prev => ({ ...prev, [reelId]: true }));
    } else {
      video.pause();
      setPlayingStates(prev => ({ ...prev, [reelId]: false }));
    }
  };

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
    let url: string;
    
    if (reel.isLive) {
      url = `${window.location.origin}/live/${reel.id}`;
    } else {
      const storeSlug = reel.store?.slug;
      url = storeSlug ? `${window.location.origin}/${storeSlug}` : window.location.href;
    }
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: reel.isLive ? `${reel.store?.name} is LIVE!` : (reel.title || "Check out this reel!"),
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
      navigate(`/${reel.store.slug}`);
    }
  };

  const openLiveStream = (reel: ReelItem) => {
    if (reel.isLive) {
      navigate(`/live/${reel.id}`);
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
      navigate(`/${reel.store.slug}/product/${product.id}`);
    }
  };

  const handleLiveConnectionChange = (reelId: string, state: string) => {
    setLiveConnectionStates(prev => ({ ...prev, [reelId]: state }));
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
    <div className="fixed inset-0 bg-black">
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
        <h1 className="text-white font-bold text-lg">Reels</h1>
      </div>

      {/* Instagram-style vertical scroll container */}
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{ scrollSnapType: "y mandatory" }}
      >
        {reels.map((reel, index) => (
          <div
            key={reel.id}
            data-reel-id={reel.id}
            data-is-live={reel.isLive ? "true" : "false"}
            className="h-full w-full snap-start snap-always relative flex items-center justify-center"
            style={{ scrollSnapAlign: "start" }}
          >
            {/* Live Stream Video */}
            {reel.isLive ? (
              <>
                <LiveVideoPlayer 
                  streamId={reel.id}
                  storeName={reel.store?.name || "Store"}
                  onConnectionChange={(state) => handleLiveConnectionChange(reel.id, state)}
                />
                
                {/* LIVE badge */}
                <div className="absolute top-16 left-3 z-40 flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">
                    <Radio className="w-3 h-3" />
                    LIVE
                  </div>
                  <div className="flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                    <Users className="w-3 h-3" />
                    {reel.viewer_count || 0}
                  </div>
                </div>

                {/* Tap to open full stream */}
                <button 
                  className="absolute inset-0 z-30"
                  onClick={() => openLiveStream(reel)}
                  aria-label="Open live stream"
                />
              </>
            ) : (
              <>
                {/* Regular Video */}
                <video
                  ref={(el) => { if (el) videoRefs.current[reel.id] = el; }}
                  src={reel.video_url}
                  className="absolute inset-0 w-full h-full object-cover"
                  loop
                  playsInline
                  muted={isMuted}
                  onClick={() => togglePlayPause(reel.id)}
                />

                {/* Play/Pause indicator overlay */}
                {!playingStates[reel.id] && (
                  <div 
                    className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
                    onClick={() => togglePlayPause(reel.id)}
                  >
                    <div className="w-20 h-20 rounded-full bg-black/50 flex items-center justify-center">
                      <Play className="w-10 h-10 text-white ml-1" />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Actions sidebar */}
            <div className="absolute right-3 bottom-28 z-40 flex flex-col items-center gap-5">
              {/* Store avatar */}
              <button 
                className="w-12 h-12 rounded-full border-2 border-white overflow-hidden"
                onClick={() => visitStore(reel)}
              >
                {reel.store?.logo_url ? (
                  <img 
                    src={reel.store.logo_url} 
                    alt={reel.store.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div 
                    className="w-full h-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: reel.store?.primary_color || "#8B5CF6" }}
                  >
                    {reel.store?.name?.charAt(0) || "S"}
                  </div>
                )}
              </button>

              {/* Like */}
              <button 
                className="flex flex-col items-center"
                onClick={() => handleLike(reel.id)}
              >
                <Heart 
                  className={`w-7 h-7 ${likedReels.has(reel.id) ? "fill-red-500 text-red-500" : "text-white"}`}
                />
                <span className="text-white text-xs mt-1">
                  {reel.like_count + (likedReels.has(reel.id) ? 1 : 0)}
                </span>
              </button>

              {/* Comment */}
              <button className="flex flex-col items-center">
                <MessageCircle className="w-7 h-7 text-white" />
                <span className="text-white text-xs mt-1">0</span>
              </button>

              {/* Share */}
              <button 
                className="flex flex-col items-center"
                onClick={() => handleShare(reel)}
              >
                <Share2 className="w-7 h-7 text-white" />
              </button>

              {/* Products - only for regular reels */}
              {!reel.isLive && reel.products && reel.products.length > 0 && (
                <button 
                  className="flex flex-col items-center"
                  onClick={() => {
                    setCurrentIndex(index);
                    setShowProducts(true);
                  }}
                >
                  <div className="relative">
                    <ShoppingBag className="w-7 h-7 text-white" />
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {reel.products.length}
                    </span>
                  </div>
                </button>
              )}

              {/* Mute toggle - only for regular reels */}
              {!reel.isLive && (
                <button 
                  className="flex flex-col items-center"
                  onClick={() => setIsMuted(!isMuted)}
                >
                  {isMuted ? (
                    <VolumeX className="w-7 h-7 text-white" />
                  ) : (
                    <Volume2 className="w-7 h-7 text-white" />
                  )}
                </button>
              )}

              {/* Open in full page - only for live streams */}
              {reel.isLive && (
                <button 
                  className="flex flex-col items-center"
                  onClick={() => openLiveStream(reel)}
                >
                  <ExternalLink className="w-7 h-7 text-white" />
                  <span className="text-white text-xs mt-1">Open</span>
                </button>
              )}
            </div>

            {/* Bottom info */}
            <div className="absolute bottom-6 left-3 right-16 z-40">
              <button 
                className="flex items-center gap-2 mb-2"
                onClick={() => visitStore(reel)}
              >
                <span className="text-white font-semibold text-sm">@{reel.store?.slug || "store"}</span>
                {reel.isLive && (
                  <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">LIVE</span>
                )}
              </button>
              {reel.title && (
                <p className="text-white font-medium text-sm">{reel.title}</p>
              )}
              {reel.description && (
                <p className="text-white/80 text-xs mt-1 line-clamp-2">{reel.description}</p>
              )}
              
              {/* Product tag preview - only for regular reels */}
              {!reel.isLive && reel.products && reel.products.length > 0 && (
                <button
                  className="mt-3 flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full"
                  onClick={() => {
                    setCurrentIndex(index);
                    setShowProducts(true);
                  }}
                >
                  <Tag className="w-3 h-3" />
                  View Products
                </button>
              )}

              {/* Join live button */}
              {reel.isLive && (
                <button
                  className="mt-3 flex items-center gap-2 bg-red-600 text-white text-xs font-medium px-4 py-2 rounded-full"
                  onClick={() => openLiveStream(reel)}
                >
                  <Radio className="w-3 h-3" />
                  Join Live Stream
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Products panel */}
      <AnimatePresence>
        {showProducts && hasProducts && !currentReel?.isLive && (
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
                        Add
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
