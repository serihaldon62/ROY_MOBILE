import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { StoreUrlBanner } from "@/components/layout/StoreUrlBanner";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload, 
  Video, 
  Trash2, 
  Play, 
  Pause,
  Eye,
  ArrowLeft,
  Loader2,
  Tag,
  Package,
  X,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { useStoreData } from "@/hooks/useStoreData";

interface Reel {
  id: string;
  title: string | null;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  view_count: number;
  like_count: number;
  is_active: boolean;
  created_at: string;
  product_ids: string[] | null;
  moderation_status: string | null;
  quality_score: number | null;
  safety_score: number | null;
  positivity_score: number | null;
  overall_score: number | null;
  moderation_notes: string | null;
  rejection_reason: string | null;
  moderated_at: string | null;
}

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[] | null;
}

export default function StoreReels() {
  const navigate = useNavigate();
  const { store, loading: storeLoading } = useStoreData();
  const [reels, setReels] = useState<Reel[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement }>({});

  useEffect(() => {
    if (store?.id) {
      fetchReels();
      fetchProducts();
    }
  }, [store?.id]);

  const fetchReels = async () => {
    if (!store?.id) return;
    
    try {
      const { data, error } = await supabase
        .from("store_reels")
        .select("*")
        .eq("store_id", store.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReels((data || []) as Reel[]);
    } catch (error) {
      console.error("Error fetching reels:", error);
      toast.error("Failed to load reels");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (!store?.id) return;
    
    try {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, images")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("video/")) {
        toast.error("Please select a video file");
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Video must be under 100MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProductIds(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleUpload = async () => {
    if (!selectedFile || !store?.id) return;

    setUploading(true);
    try {
      // Upload video to storage
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${store.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from("reel-videos")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("reel-videos")
        .getPublicUrl(fileName);

      // Create reel record with product tags
      const { data: insertData, error: insertError } = await supabase
        .from("store_reels")
        .insert({
          store_id: store.id,
          title: title || null,
          description: description || null,
          video_url: urlData.publicUrl,
          product_ids: selectedProductIds.length > 0 ? selectedProductIds : null,
          moderation_status: 'pending',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      toast.success("Reel uploaded! AI moderation in progress...");
      
      // Trigger AI moderation
      if (insertData) {
        triggerModeration(insertData.id, urlData.publicUrl, title, description);
      }
      
      setTitle("");
      setDescription("");
      setSelectedFile(null);
      setSelectedProductIds([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      fetchReels();
    } catch (error) {
      console.error("Error uploading reel:", error);
      toast.error("Failed to upload reel");
    } finally {
      setUploading(false);
    }
  };

  const triggerModeration = async (reelId: string, videoUrl: string, reelTitle: string | null, reelDescription: string | null) => {
    try {
      const { data, error } = await supabase.functions.invoke('moderate-reel', {
        body: {
          reel_id: reelId,
          video_url: videoUrl,
          title: reelTitle,
          description: reelDescription
        }
      });

      if (error) throw error;

      if (data?.result?.moderation_status === 'approved') {
        toast.success("Reel approved! It's now visible in Shopping Reels.");
      } else if (data?.result?.moderation_status === 'rejected') {
        toast.error(`Reel not approved: ${data.result.rejection_reason || 'Content guidelines not met'}`);
      } else {
        toast.info("Reel under review. We'll notify you once moderation is complete.");
      }
      
      fetchReels();
    } catch (error) {
      console.error("Moderation error:", error);
      // Don't show error toast - moderation can be retried
    }
  };

  const retryModeration = async (reel: Reel) => {
    toast.info("Re-submitting for moderation...");
    await triggerModeration(reel.id, reel.video_url, reel.title, reel.description);
  };

  const getModerationBadge = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500 text-white">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'under_review':
        return <Badge variant="secondary">Under Review</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const handleDelete = async (reelId: string) => {
    try {
      const { error } = await supabase
        .from("store_reels")
        .delete()
        .eq("id", reelId);

      if (error) throw error;

      setReels(reels.filter(r => r.id !== reelId));
      toast.success("Reel deleted");
    } catch (error) {
      console.error("Error deleting reel:", error);
      toast.error("Failed to delete reel");
    }
  };

  const togglePlay = (reelId: string) => {
    const video = videoRefs.current[reelId];
    if (!video) return;

    if (playingId === reelId) {
      video.pause();
      setPlayingId(null);
    } else {
      // Pause all other videos
      Object.values(videoRefs.current).forEach(v => v.pause());
      video.play();
      setPlayingId(reelId);
    }
  };

  const getProductNames = (productIds: string[] | null) => {
    if (!productIds || productIds.length === 0) return [];
    return products.filter(p => productIds.includes(p.id)).map(p => p.name);
  };

  if (storeLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />
      
      <div className="flex-1">
        {store?.slug && store?.id && (
          <StoreUrlBanner 
            storeSlug={store.slug} 
            storeId={store.id}
            isPublished={store.is_published}
          />
        )}
        
        <main className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Store Reels</h1>
              <p className="text-muted-foreground">Upload videos and tag products for shoppable content</p>
            </div>
          </div>

          {/* Upload Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload New Reel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Title (optional)</label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Give your reel a catchy title"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Description (optional)</label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what's in your reel"
                      rows={3}
                    />
                  </div>
                  
                  {/* Product Tagging */}
                  <div>
                    <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      Tag Products
                    </label>
                    
                    {selectedProductIds.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {selectedProductIds.map(id => {
                          const product = products.find(p => p.id === id);
                          return product ? (
                            <Badge key={id} variant="secondary" className="flex items-center gap-1">
                              {product.name}
                              <X 
                                className="w-3 h-3 cursor-pointer" 
                                onClick={() => toggleProductSelection(id)}
                              />
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowProductPicker(!showProductPicker)}
                      className="w-full"
                    >
                      <Package className="w-4 h-4 mr-2" />
                      {selectedProductIds.length > 0 
                        ? `${selectedProductIds.length} product(s) tagged` 
                        : "Select products to tag"}
                    </Button>
                    
                    {showProductPicker && (
                      <Card className="mt-2">
                        <ScrollArea className="h-48">
                          <div className="p-3 space-y-2">
                            {products.length === 0 ? (
                              <p className="text-sm text-muted-foreground text-center py-4">
                                No products available. Add products first.
                              </p>
                            ) : (
                              products.map(product => (
                                <div 
                                  key={product.id}
                                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer"
                                  onClick={() => toggleProductSelection(product.id)}
                                >
                                  <Checkbox 
                                    checked={selectedProductIds.includes(product.id)}
                                    onCheckedChange={() => toggleProductSelection(product.id)}
                                  />
                                  {product.images?.[0] ? (
                                    <img 
                                      src={product.images[0]} 
                                      alt={product.name}
                                      className="w-10 h-10 rounded object-cover"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                                      <Package className="w-5 h-5 text-muted-foreground" />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{product.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      ${product.price.toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </ScrollArea>
                      </Card>
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Video File</label>
                    <div 
                      className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <Video className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                      {selectedFile ? (
                        <p className="text-sm text-foreground">{selectedFile.name}</p>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground">Click to select a video</p>
                          <p className="text-xs text-muted-foreground mt-1">Max 100MB</p>
                        </>
                      )}
                    </div>
                  </div>
                  <Button 
                    onClick={handleUpload} 
                    disabled={!selectedFile || uploading}
                    className="w-full"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Reel
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reels Grid */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Your Reels ({reels.length})</h2>
            {reels.length === 0 ? (
              <Card className="p-8 text-center">
                <Video className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No reels yet. Upload your first video above!</p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {reels.map((reel) => (
                  <Card key={reel.id} className="overflow-hidden group">
                    <div className="relative aspect-[9/16] bg-black">
                      <video
                        ref={(el) => { if (el) videoRefs.current[reel.id] = el; }}
                        src={reel.video_url}
                        className="w-full h-full object-cover"
                        loop
                        playsInline
                        muted
                        onEnded={() => setPlayingId(null)}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="rounded-full"
                          onClick={() => togglePlay(reel.id)}
                        >
                          {playingId === reel.id ? (
                            <Pause className="w-5 h-5" />
                          ) : (
                            <Play className="w-5 h-5" />
                          )}
                        </Button>
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDelete(reel.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      {reel.product_ids && reel.product_ids.length > 0 && (
                        <div className="absolute bottom-2 left-2">
                          <Badge variant="secondary" className="bg-black/60 text-white border-0">
                            <Tag className="w-3 h-3 mr-1" />
                            {reel.product_ids.length} product{reel.product_ids.length > 1 ? "s" : ""}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-sm truncate flex-1">
                          {reel.title || "Untitled Reel"}
                        </p>
                        {getModerationBadge(reel.moderation_status)}
                      </div>
                      
                      {/* Moderation scores */}
                      {reel.moderation_status && reel.moderation_status !== 'pending' && reel.overall_score !== null && (
                        <div className="mb-2 p-2 bg-muted/50 rounded text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span>Overall Score</span>
                            <span className="font-semibold">{reel.overall_score}/100</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1 text-[10px] text-muted-foreground">
                            <div className="flex flex-col items-center">
                              <span>Quality</span>
                              <span className="font-medium text-foreground">{reel.quality_score || 0}</span>
                            </div>
                            <div className="flex flex-col items-center">
                              <span>Safety</span>
                              <span className="font-medium text-foreground">{reel.safety_score || 0}</span>
                            </div>
                            <div className="flex flex-col items-center">
                              <span>Positivity</span>
                              <span className="font-medium text-foreground">{reel.positivity_score || 0}</span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Rejection reason */}
                      {reel.moderation_status === 'rejected' && reel.rejection_reason && (
                        <div className="mb-2 p-2 bg-destructive/10 rounded text-xs text-destructive">
                          {reel.rejection_reason}
                        </div>
                      )}
                      
                      {/* Retry moderation for pending/rejected */}
                      {(reel.moderation_status === 'pending' || reel.moderation_status === 'rejected') && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full mb-2 text-xs"
                          onClick={() => retryModeration(reel)}
                        >
                          <RefreshCw className="w-3 h-3 mr-1" />
                          {reel.moderation_status === 'pending' ? 'Run Moderation' : 'Retry Moderation'}
                        </Button>
                      )}
                      
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {reel.view_count}
                        </span>
                        <span>
                          {new Date(reel.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {reel.product_ids && reel.product_ids.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {getProductNames(reel.product_ids).slice(0, 2).map((name, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {name}
                            </Badge>
                          ))}
                          {(reel.product_ids?.length || 0) > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{(reel.product_ids?.length || 0) - 2} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
