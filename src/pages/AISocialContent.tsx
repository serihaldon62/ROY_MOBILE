import { useState, useEffect } from "react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useProducts } from "@/hooks/useProducts";
import { useSocialContent } from "@/hooks/useSocialContent";
import { useSocialAds } from "@/hooks/useSocialAds";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { 
  Video, 
  Sparkles, 
  Calendar as CalendarIcon, 
  Facebook, 
  Instagram, 
  Clock, 
  Coins, 
  Plus,
  Play,
  Share2,
  Trash2,
  Download,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function AISocialContent() {
  const { store, loading: storeLoading } = useStoreData();
  const productsQuery = useProducts(store?.id || null);
  const products = productsQuery.data;
  const productsLoading = productsQuery.isLoading;
  const { 
    videos, 
    scheduledPosts, 
    videoCredits, 
    isLoading: contentLoading,
    generateVideo,
    schedulePost,
    cancelScheduledPost,
    deleteVideo,
    postNow,
    refetch,
  } = useSocialContent();
  const { adAccounts, connectMetaAccount } = useSocialAds();

  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [promptText, setPromptText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedVideoForPost, setSelectedVideoForPost] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState<Date>();
  const [scheduleTime, setScheduleTime] = useState("12:00");
  const [schedulePlatform, setSchedulePlatform] = useState<"facebook" | "instagram">("instagram");
  const [scheduleCaption, setScheduleCaption] = useState("");
  const [scheduleHashtags, setScheduleHashtags] = useState("");
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [showVideoDialog, setShowVideoDialog] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);

  const selectedProductData = products?.find(p => p.id === selectedProduct);
  const metaAccount = adAccounts.find(a => a.platform === 'meta' && a.is_active);

  const handleGenerateVideo = async () => {
    if (!selectedProductData) {
      toast.error("Please select a product first");
      return;
    }

    if (!promptText.trim()) {
      toast.error("Please describe how you want the video to look");
      return;
    }

    if (videoCredits < 20) {
      toast.error("You need at least 20 video credits to generate a video");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateVideo({
        productId: selectedProductData.id,
        productImageUrl: selectedProductData.images?.[0] || "",
        title: videoTitle || selectedProductData.name,
        description: videoDescription || selectedProductData.description || "",
        promptText,
      });

      if (result) {
        setVideoTitle("");
        setVideoDescription("");
        setPromptText("");
        setSelectedProduct("");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSchedulePost = async () => {
    if (!selectedVideoForPost || !scheduleDate) {
      toast.error("Please select a video and date");
      return;
    }

    const scheduledFor = new Date(scheduleDate);
    const [hours, minutes] = scheduleTime.split(":").map(Number);
    scheduledFor.setHours(hours, minutes, 0, 0);

    if (scheduledFor <= new Date()) {
      toast.error("Please select a future date and time");
      return;
    }

    const hashtags = scheduleHashtags
      .split(/[,\s]+/)
      .map(tag => tag.replace(/^#/, "").trim())
      .filter(Boolean);

    await schedulePost({
      videoId: selectedVideoForPost,
      platform: schedulePlatform,
      scheduledFor: scheduledFor.toISOString(),
      caption: scheduleCaption,
      hashtags,
      adAccountId: metaAccount?.id,
    });

    setShowScheduleDialog(false);
    setSelectedVideoForPost(null);
    setScheduleCaption("");
    setScheduleHashtags("");
  };

  const handlePostNow = async (videoId: string, platform: "facebook" | "instagram") => {
    if (!metaAccount) {
      toast.error("Please connect your Meta account first");
      return;
    }

    await postNow({
      videoId,
      platform,
      adAccountId: metaAccount.id,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/10 text-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case "generating":
        return <Badge className="bg-blue-500/10 text-blue-500"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Generating</Badge>;
      case "failed":
        return <Badge className="bg-red-500/10 text-red-500"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      case "scheduled":
        return <Badge className="bg-yellow-500/10 text-yellow-500"><Clock className="w-3 h-3 mr-1" />Scheduled</Badge>;
      case "posted":
        return <Badge className="bg-green-500/10 text-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Posted</Badge>;
      case "cancelled":
        return <Badge className="bg-muted text-muted-foreground"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge className="bg-muted text-muted-foreground"><AlertCircle className="w-3 h-3 mr-1" />{status}</Badge>;
    }
  };

  if (storeLoading || productsLoading || contentLoading) {
    return (
      <div className="min-h-screen bg-background flex">
        <DashboardSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar
        onboardingCompleted={store?.onboarding_completed || false}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />
      
      <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8 overflow-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground flex items-center gap-2">
              <Video className="w-7 h-7 text-primary" />
              AI Social Content
            </h1>
            <p className="text-muted-foreground mt-1">
              Create stunning video ads from your product images
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Card className="px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Video Credits</p>
                  <p className="text-lg font-bold text-foreground">{videoCredits}</p>
                </div>
              </div>
            </Card>
            <Button asChild variant="outline">
              <Link to="/buy-video-credits">
                <Plus className="w-4 h-4 mr-2" />
                Buy Credits
              </Link>
            </Button>
          </div>
        </div>

        {/* Meta Connection Status */}
        {!metaAccount && (
          <Card className="mb-6 border-yellow-500/30 bg-yellow-500/5">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="font-medium text-foreground">Connect Meta Account</p>
                  <p className="text-sm text-muted-foreground">
                    Connect your Facebook & Instagram to post directly
                  </p>
                </div>
              </div>
              <Button onClick={connectMetaAccount} variant="outline">
                <Facebook className="w-4 h-4 mr-2" />
                Connect Meta
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="create" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="create">Create</TabsTrigger>
            <TabsTrigger value="videos">My Videos ({videos.length})</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled ({scheduledPosts.filter(p => p.status === 'scheduled').length})</TabsTrigger>
          </TabsList>

          {/* Create Tab */}
          <TabsContent value="create" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Create Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Create Video Ad
                  </CardTitle>
                  <CardDescription>
                    Select a product and describe your video vision. Costs 20 credits.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Product</Label>
                    <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products?.filter(p => p.images && p.images.length > 0).map(product => (
                          <SelectItem key={product.id} value={product.id}>
                            <div className="flex items-center gap-2">
                              {product.images?.[0] && (
                                <img 
                                  src={product.images[0]} 
                                  alt="" 
                                  className="w-6 h-6 rounded object-cover"
                                />
                              )}
                              {product.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {products?.filter(p => p.images && p.images.length > 0).length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No products with images found. <Link to="/products" className="text-primary hover:underline">Add products</Link> first.
                      </p>
                    )}
                  </div>

                  {selectedProductData && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex gap-3">
                        {selectedProductData.images?.[0] && (
                          <img 
                            src={selectedProductData.images[0]} 
                            alt={selectedProductData.name}
                            className="w-20 h-20 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{selectedProductData.name}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {selectedProductData.description}
                          </p>
                          <p className="text-sm font-medium text-primary mt-1">
                            ${selectedProductData.price}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="title">Video Title (optional)</Label>
                    <Input
                      id="title"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="Leave blank to use product name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prompt">Describe Your Video *</Label>
                    <Textarea
                      id="prompt"
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      placeholder="E.g., 'Show the product with a smooth 360° rotation, elegant lighting, and a subtle zoom-in at the end. Add sparkle effects.'"
                      className="min-h-[100px]"
                    />
                  </div>

                  <Button 
                    onClick={handleGenerateVideo}
                    disabled={!selectedProduct || !promptText.trim() || isGenerating || videoCredits < 20}
                    className="w-full"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating Video...
                      </>
                    ) : (
                      <>
                        <Video className="w-4 h-4 mr-2" />
                        Generate Video (20 credits)
                      </>
                    )}
                  </Button>

                  {videoCredits < 20 && (
                    <p className="text-sm text-red-500 text-center">
                      Insufficient credits. <Link to="/buy-video-credits" className="underline">Buy more</Link>
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Preview/Tips */}
              <Card>
                <CardHeader>
                  <CardTitle>Tips for Great Videos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                      <ImageIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Use High-Quality Images</p>
                        <p className="text-sm text-muted-foreground">Clear product photos work best for video generation</p>
                      </div>
                    </div>
                    <div className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                      <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Be Specific in Prompts</p>
                        <p className="text-sm text-muted-foreground">Describe camera movements, effects, and mood</p>
                      </div>
                    </div>
                    <div className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                      <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Perfect for Social</p>
                        <p className="text-sm text-muted-foreground">Videos are optimized for Instagram Reels & Facebook</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-2">Example prompts:</p>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>"Smooth zoom-in with soft light rays highlighting the product"</li>
                      <li>"360° rotation on a marble surface with elegant shadows"</li>
                      <li>"Product floating with subtle particle effects and dramatic lighting"</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos">
            {videos.length === 0 ? (
              <Card className="p-8 text-center">
                <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No videos yet</h3>
                <p className="text-muted-foreground mb-4">Create your first video ad to get started</p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.map(video => (
                  <Card key={video.id} className="overflow-hidden">
                    <div className="aspect-video bg-muted relative group">
                      {playingVideoId === video.id && video.video_url ? (
                        // Check if it's a video file or just an image
                        video.video_url.match(/\.(mp4|webm|mov|ogg)$/i) ? (
                          <video 
                            src={video.video_url}
                            className="w-full h-full object-cover"
                            autoPlay
                            controls
                            onEnded={() => setPlayingVideoId(null)}
                          />
                        ) : (
                          // It's an image, show expanded view with download option
                          <div className="relative w-full h-full">
                            <img 
                              src={video.video_url} 
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 p-4">
                              <div className="text-center text-white max-w-[90%]">
                                <Sparkles className="w-8 h-8 mx-auto mb-2 text-primary" />
                                <p className="text-sm font-medium mb-1">AI-Enhanced Preview</p>
                                <p className="text-xs text-white/70 mb-3 line-clamp-2">
                                  {video.prompt_text}
                                </p>
                                <div className="flex gap-2 justify-center">
                                  <Button 
                                    size="sm" 
                                    variant="secondary"
                                    onClick={() => {
                                      const link = document.createElement('a');
                                      link.href = video.video_url || '';
                                      link.download = `${video.title}.png`;
                                      link.target = '_blank';
                                      link.click();
                                    }}
                                  >
                                    <Download className="w-3 h-3 mr-1" />
                                    Download
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                                    onClick={() => setPlayingVideoId(null)}
                                  >
                                    Close
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      ) : (
                        <>
                          {video.thumbnail_url ? (
                            <img 
                              src={video.thumbnail_url} 
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Video className="w-12 h-12 text-muted-foreground" />
                            </div>
                          )}
                          {video.status === "completed" && video.video_url && (
                            <Button 
                              size="icon" 
                              className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-primary/90 hover:bg-primary opacity-80 group-hover:opacity-100 transition-opacity"
                              onClick={() => setPlayingVideoId(video.id)}
                            >
                              <Play className="w-5 h-5" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-medium line-clamp-1">{video.title}</h3>
                        {getStatusBadge(video.status)}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {video.prompt_text}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(video.created_at), "MMM d, yyyy")}
                        </p>
                        <div className="flex gap-1">
                          {video.status === "completed" && (
                            <>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8"
                                onClick={() => {
                                  setSelectedVideoForPost(video.id);
                                  setShowScheduleDialog(true);
                                }}
                              >
                                <CalendarIcon className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8"
                                onClick={() => handlePostNow(video.id, "instagram")}
                              >
                                <Instagram className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8"
                                onClick={() => handlePostNow(video.id, "facebook")}
                              >
                                <Facebook className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => deleteVideo(video.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Scheduled Tab */}
          <TabsContent value="scheduled">
            {scheduledPosts.filter(p => p.status !== 'cancelled').length === 0 ? (
              <Card className="p-8 text-center">
                <CalendarIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No scheduled posts</h3>
                <p className="text-muted-foreground mb-4">Schedule your videos to post automatically</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {scheduledPosts.filter(p => p.status !== 'cancelled').map(post => {
                  const video = videos.find(v => v.id === post.video_id);
                  return (
                    <Card key={post.id} className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden shrink-0">
                          {video?.thumbnail_url ? (
                            <img 
                              src={video.thumbnail_url} 
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Video className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {post.platform === "instagram" ? (
                              <Instagram className="w-4 h-4 text-pink-500" />
                            ) : (
                              <Facebook className="w-4 h-4 text-blue-500" />
                            )}
                            <span className="font-medium">{video?.title || "Video"}</span>
                            {getStatusBadge(post.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <CalendarIcon className="w-3 h-3 inline mr-1" />
                            {format(new Date(post.scheduled_for), "MMM d, yyyy 'at' h:mm a")}
                          </p>
                          {post.caption && (
                            <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                              {post.caption}
                            </p>
                          )}
                        </div>
                        {post.status === 'scheduled' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => cancelScheduledPost(post.id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Schedule Dialog */}
        <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule Post</DialogTitle>
              <DialogDescription>
                Choose when and where to post this video
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Platform</Label>
                <div className="flex gap-2">
                  <Button
                    variant={schedulePlatform === "instagram" ? "default" : "outline"}
                    onClick={() => setSchedulePlatform("instagram")}
                    className="flex-1"
                  >
                    <Instagram className="w-4 h-4 mr-2" />
                    Instagram
                  </Button>
                  <Button
                    variant={schedulePlatform === "facebook" ? "default" : "outline"}
                    onClick={() => setSchedulePlatform("facebook")}
                    className="flex-1"
                  >
                    <Facebook className="w-4 h-4 mr-2" />
                    Facebook
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {scheduleDate ? format(scheduleDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={scheduleDate}
                      onSelect={setScheduleDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Caption</Label>
                <Textarea
                  value={scheduleCaption}
                  onChange={(e) => setScheduleCaption(e.target.value)}
                  placeholder="Write your caption..."
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <Label>Hashtags</Label>
                <Input
                  value={scheduleHashtags}
                  onChange={(e) => setScheduleHashtags(e.target.value)}
                  placeholder="#marketing #sale #newproduct"
                />
              </div>

              <Button onClick={handleSchedulePost} className="w-full">
                <CalendarIcon className="w-4 h-4 mr-2" />
                Schedule Post
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
