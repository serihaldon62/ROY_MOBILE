import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Megaphone, 
  Facebook, 
  Instagram, 
  Plus, 
  Sparkles, 
  Image as ImageIcon, 
  FileText, 
  Target, 
  DollarSign,
  Play,
  Pause,
  Trash2,
  Settings,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle,
  Link2
} from "lucide-react";
import { useSocialAds, SocialAdCampaign } from "@/hooks/useSocialAds";
import { useStoreData } from "@/hooks/useStoreData";
import { useProducts } from "@/hooks/useProducts";

export default function SocialAds() {
  const [searchParams] = useSearchParams();
  const { adAccounts, campaigns, isLoading, connectMetaAccount, createCampaign, updateCampaign, deleteCampaign, generateAdContent, generateAdImage, publishCampaign } = useSocialAds();
  const { store } = useStoreData();
  const productsQuery = useProducts(store?.id || '');
  const products = productsQuery.data || [];
  
  const [isCreating, setIsCreating] = useState(false);
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  
  // Campaign form state
  const [campaignForm, setCampaignForm] = useState<{
    name: string;
    objective: string;
    budgetAmount: number;
    budgetType: 'daily' | 'lifetime';
    startDate: string;
    endDate: string;
  }>({
    name: "",
    objective: "traffic",
    budgetAmount: 20,
    budgetType: "daily",
    startDate: "",
    endDate: "",
  });
  
  // AI generated content state
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [selectedVariation, setSelectedVariation] = useState(0);

  // Handle OAuth callback
  useEffect(() => {
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const accountName = searchParams.get('account');
    
    if (success) {
      toast.success(`Connected to ${accountName || 'Meta Ads'} successfully!`);
    } else if (error) {
      const errorMessages: Record<string, string> = {
        missing_params: 'Missing OAuth parameters',
        invalid_state: 'Invalid session state',
        token_exchange_failed: 'Failed to exchange token',
        no_ad_accounts: 'No ad accounts found in your Meta Business account',
        storage_failed: 'Failed to save account connection',
        unknown: 'An unknown error occurred',
      };
      toast.error(errorMessages[error] || 'Failed to connect Meta account');
    }
  }, [searchParams]);

  const handleGenerateContent = async () => {
    const product = products.find(p => p.id === selectedProduct);
    if (!product) {
      toast.error('Please select a product first');
      return;
    }

    setIsGeneratingContent(true);
    try {
      const content = await generateAdContent({
        productName: product.name,
        productDescription: product.description || undefined,
        productPrice: product.price,
        storeName: store?.name || 'My Store',
        objective: campaignForm.objective,
        tone: 'professional',
      });
      
      if (content) {
        setGeneratedContent(content);
        toast.success('Ad content generated!');
      }
    } finally {
      setIsGeneratingContent(false);
    }
  };

  const handleGenerateImage = async () => {
    const product = products.find(p => p.id === selectedProduct);
    if (!product) {
      toast.error('Please select a product first');
      return;
    }

    setIsGeneratingImage(true);
    try {
      const result = await generateAdImage({
        productName: product.name,
        productDescription: product.description || undefined,
        storeName: store?.name || 'My Store',
        style: 'professional',
        format: 'square',
      });
      
      if (result?.imageUrl) {
        setGeneratedImage(result.imageUrl);
        toast.success('Ad image generated!');
      }
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleCreateCampaign = async () => {
    if (!campaignForm.name) {
      toast.error('Please enter a campaign name');
      return;
    }

    setIsCreating(true);
    try {
      const variation = generatedContent?.variations?.[selectedVariation];
      
      const campaign = await createCampaign({
        platform: 'meta',
        name: campaignForm.name,
        objective: campaignForm.objective,
        budget_amount: campaignForm.budgetAmount,
        budget_type: campaignForm.budgetType,
        start_date: campaignForm.startDate || null,
        end_date: campaignForm.endDate || null,
        targeting: generatedContent?.targeting || {},
        ad_creative: {
          primaryText: variation?.primaryText || '',
          headline: variation?.headline || '',
          description: variation?.description || '',
          callToAction: variation?.callToAction || 'LEARN_MORE',
          imageUrl: generatedImage || '',
        },
        ai_generated_content: generatedContent || {},
      });

      if (campaign) {
        setShowCreateDialog(false);
        resetForm();
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handlePublishCampaign = async (campaign: SocialAdCampaign) => {
    if (adAccounts.length === 0) {
      toast.error('Please connect a Meta ad account first');
      return;
    }

    const result = await publishCampaign(campaign.id, adAccounts[0].id);
    if (result?.success) {
      toast.success('Campaign published to Meta Ads!');
    }
  };

  const resetForm = () => {
    setCampaignForm({
      name: "",
      objective: "traffic",
      budgetAmount: 20,
      budgetType: "daily",
      startDate: "",
      endDate: "",
    });
    setGeneratedContent(null);
    setGeneratedImage(null);
    setSelectedProduct("");
    setSelectedVariation(0);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
      draft: { variant: "secondary", icon: FileText },
      pending: { variant: "outline", icon: Loader2 },
      active: { variant: "default", icon: Play },
      paused: { variant: "secondary", icon: Pause },
      completed: { variant: "outline", icon: CheckCircle },
      failed: { variant: "destructive", icon: AlertCircle },
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex">
        <DashboardSidebar />
        <main className="flex-1 p-6 lg:p-8 pt-20 lg:pt-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      
      <main className="flex-1 p-6 lg:p-8 pt-20 lg:pt-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold flex items-center gap-2">
                <Megaphone className="w-8 h-8 text-primary" />
                Social Ads
              </h1>
              <p className="text-muted-foreground mt-1">
                Create, manage, and publish ads to Meta platforms
              </p>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Create Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Ad Campaign</DialogTitle>
                  <DialogDescription>
                    Use AI to generate compelling ad content and publish to Meta
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs defaultValue="setup" className="mt-4">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="setup">1. Setup</TabsTrigger>
                    <TabsTrigger value="content">2. Content</TabsTrigger>
                    <TabsTrigger value="image">3. Image</TabsTrigger>
                    <TabsTrigger value="review">4. Review</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="setup" className="space-y-4 mt-4">
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label>Campaign Name</Label>
                        <Input 
                          placeholder="Summer Sale Campaign"
                          value={campaignForm.name}
                          onChange={(e) => setCampaignForm(f => ({ ...f, name: e.target.value }))}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Select Product</Label>
                        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a product to promote" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {product.name} - ${product.price}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Campaign Objective</Label>
                        <Select 
                          value={campaignForm.objective} 
                          onValueChange={(v) => setCampaignForm(f => ({ ...f, objective: v }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="awareness">Brand Awareness</SelectItem>
                            <SelectItem value="traffic">Website Traffic</SelectItem>
                            <SelectItem value="engagement">Engagement</SelectItem>
                            <SelectItem value="leads">Lead Generation</SelectItem>
                            <SelectItem value="sales">Sales</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Daily Budget ($)</Label>
                          <Input 
                            type="number"
                            min={1}
                            value={campaignForm.budgetAmount}
                            onChange={(e) => setCampaignForm(f => ({ ...f, budgetAmount: Number(e.target.value) }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Budget Type</Label>
                          <Select 
                            value={campaignForm.budgetType} 
                            onValueChange={(v: 'daily' | 'lifetime') => setCampaignForm(f => ({ ...f, budgetType: v }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="lifetime">Lifetime</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Start Date (Optional)</Label>
                          <Input 
                            type="date"
                            value={campaignForm.startDate}
                            onChange={(e) => setCampaignForm(f => ({ ...f, startDate: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>End Date (Optional)</Label>
                          <Input 
                            type="date"
                            value={campaignForm.endDate}
                            onChange={(e) => setCampaignForm(f => ({ ...f, endDate: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="content" className="space-y-4 mt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">AI-Generated Ad Copy</h3>
                        <p className="text-sm text-muted-foreground">
                          Generate compelling ad copy optimized for your objective
                        </p>
                      </div>
                      <Button 
                        onClick={handleGenerateContent}
                        disabled={!selectedProduct || isGeneratingContent}
                        className="gap-2"
                      >
                        {isGeneratingContent ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        Generate Copy
                      </Button>
                    </div>
                    
                    {generatedContent?.variations && (
                      <div className="space-y-4">
                        <Label>Select a Variation</Label>
                        <div className="grid gap-4">
                          {generatedContent.variations.map((variation: any, index: number) => (
                            <Card 
                              key={index}
                              className={`cursor-pointer transition-all ${
                                selectedVariation === index 
                                  ? 'border-primary ring-2 ring-primary/20' 
                                  : 'hover:border-primary/50'
                              }`}
                              onClick={() => setSelectedVariation(index)}
                            >
                              <CardContent className="p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                  <Badge variant="outline">Variation {index + 1}</Badge>
                                  <Badge>{variation.callToAction}</Badge>
                                </div>
                                <p className="text-sm">{variation.primaryText}</p>
                                <p className="font-semibold">{variation.headline}</p>
                                <p className="text-sm text-muted-foreground">{variation.description}</p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                        
                        {generatedContent.targeting && (
                          <Card>
                            <CardHeader className="py-3">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <Target className="w-4 h-4" />
                                AI Targeting Suggestions
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="py-2">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Age Range:</span>
                                  <span className="ml-2">
                                    {generatedContent.targeting.ageRange?.min} - {generatedContent.targeting.ageRange?.max}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Interests:</span>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {generatedContent.targeting.interests?.slice(0, 3).map((interest: string, i: number) => (
                                      <Badge key={i} variant="secondary" className="text-xs">{interest}</Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                        
                        {generatedContent.budgetRecommendation && (
                          <Card>
                            <CardHeader className="py-3">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <DollarSign className="w-4 h-4" />
                                Budget Recommendation
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="py-2">
                              <p className="text-sm">
                                <span className="font-semibold text-lg">
                                  ${generatedContent.budgetRecommendation.daily}
                                </span>
                                /day
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {generatedContent.budgetRecommendation.rationale}
                              </p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    )}
                    
                    {!generatedContent && !isGeneratingContent && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="w-12 h-12 text-muted-foreground/50 mb-4" />
                        <p className="text-muted-foreground">
                          Select a product and click "Generate Copy" to create ad content
                        </p>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="image" className="space-y-4 mt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">AI-Generated Ad Image</h3>
                        <p className="text-sm text-muted-foreground">
                          Create a professional ad image for your campaign
                        </p>
                      </div>
                      <Button 
                        onClick={handleGenerateImage}
                        disabled={!selectedProduct || isGeneratingImage}
                        className="gap-2"
                      >
                        {isGeneratingImage ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ImageIcon className="w-4 h-4" />
                        )}
                        Generate Image
                      </Button>
                    </div>
                    
                    {generatedImage && (
                      <div className="flex justify-center">
                        <div className="relative max-w-md">
                          <img 
                            src={generatedImage} 
                            alt="Generated ad" 
                            className="rounded-lg border shadow-lg"
                          />
                          <Badge className="absolute top-2 right-2">AI Generated</Badge>
                        </div>
                      </div>
                    )}
                    
                    {!generatedImage && !isGeneratingImage && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <ImageIcon className="w-12 h-12 text-muted-foreground/50 mb-4" />
                        <p className="text-muted-foreground">
                          Click "Generate Image" to create an ad image for your product
                        </p>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="review" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Campaign Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-muted-foreground">Campaign Name</Label>
                            <p className="font-medium">{campaignForm.name || 'Not set'}</p>
                          </div>
                          <div>
                            <Label className="text-muted-foreground">Objective</Label>
                            <p className="font-medium capitalize">{campaignForm.objective}</p>
                          </div>
                          <div>
                            <Label className="text-muted-foreground">Budget</Label>
                            <p className="font-medium">
                              ${campaignForm.budgetAmount}/{campaignForm.budgetType}
                            </p>
                          </div>
                          <div>
                            <Label className="text-muted-foreground">Product</Label>
                            <p className="font-medium">
                              {products.find(p => p.id === selectedProduct)?.name || 'Not selected'}
                            </p>
                          </div>
                        </div>
                        
                        {generatedContent?.variations?.[selectedVariation] && (
                          <div className="border-t pt-4 mt-4">
                            <Label className="text-muted-foreground">Ad Preview</Label>
                            <div className="mt-2 p-4 bg-muted/50 rounded-lg space-y-2">
                              <p>{generatedContent.variations[selectedVariation].primaryText}</p>
                              <p className="font-bold">{generatedContent.variations[selectedVariation].headline}</p>
                              <p className="text-sm text-muted-foreground">
                                {generatedContent.variations[selectedVariation].description}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {generatedImage && (
                          <div className="border-t pt-4 mt-4">
                            <Label className="text-muted-foreground">Ad Image</Label>
                            <img 
                              src={generatedImage} 
                              alt="Ad preview" 
                              className="mt-2 w-48 h-48 object-cover rounded-lg"
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                    
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleCreateCampaign}
                        disabled={!campaignForm.name || isCreating}
                        className="gap-2"
                      >
                        {isCreating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        Create Campaign
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          {/* Connected Accounts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="w-5 h-5" />
                Connected Ad Accounts
              </CardTitle>
              <CardDescription>
                Connect your social media ad accounts to publish campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {adAccounts.length > 0 ? (
                <div className="space-y-3">
                  {adAccounts.map((account) => (
                    <div 
                      key={account.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                          <Facebook className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-medium">{account.account_name || 'Meta Ads Account'}</p>
                          <p className="text-sm text-muted-foreground">
                            ID: {account.account_id}
                          </p>
                        </div>
                      </div>
                      <Badge variant={account.is_active ? 'default' : 'secondary'}>
                        {account.is_active ? 'Connected' : 'Inactive'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                    <Facebook className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">No Ad Accounts Connected</h3>
                  <p className="text-muted-foreground mb-4">
                    Connect your Meta Business account to start running ads
                  </p>
                  <Button onClick={connectMetaAccount} className="gap-2">
                    <Facebook className="w-4 h-4" />
                    Connect Meta Ads
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Campaigns */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="w-5 h-5" />
                Your Campaigns
              </CardTitle>
              <CardDescription>
                Manage and monitor your ad campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {campaigns.length > 0 ? (
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <div 
                      key={campaign.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                          <Megaphone className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{campaign.name}</p>
                            {getStatusBadge(campaign.status)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                            <span className="capitalize">{campaign.objective}</span>
                            <span>•</span>
                            <span>
                              ${campaign.budget_amount}/{campaign.budget_type}
                            </span>
                            {campaign.platform_campaign_id && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Facebook className="w-3 h-3" />
                                  Published
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {campaign.status === 'draft' && adAccounts.length > 0 && (
                          <Button 
                            size="sm" 
                            onClick={() => handlePublishCampaign(campaign)}
                            className="gap-1"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Publish
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => deleteCampaign(campaign.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                    <Megaphone className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">No Campaigns Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first ad campaign to start promoting your products
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Create Campaign
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
