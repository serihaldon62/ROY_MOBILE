import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  ArrowRight, 
  Store, 
  FileSpreadsheet, 
  Globe, 
  Loader2,
  Upload,
  CheckCircle2,
  ExternalLink,
  Lock,
  CreditCard,
  Instagram,
  Facebook,
  Image,
  Video,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type MigrationSource = 'holvi' | 'custom' | 'excel' | 'instagram' | 'facebook';
type ImportAs = 'products' | 'reels' | 'both';

interface MigrationOption {
  id: MigrationSource;
  title: string;
  description: string;
  icon: React.ReactNode;
  isSocial?: boolean;
}

interface ScrapedProduct {
  name: string;
  description: string;
  price: number;
  image_url: string;
}

interface SocialMediaItem {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp: string;
  permalink?: string;
}

interface SocialProfile {
  name: string;
  username: string;
  bio?: string;
  profile_picture_url?: string;
  followers_count?: string;
}

const Migrate = () => {
  const { store, loading, onboardingPercentage } = useStoreData();
  const { t, formatPrice } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<'select' | 'details' | 'preview' | 'processing' | 'complete'>('select');
  const [selectedSource, setSelectedSource] = useState<MigrationSource | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [scrapedProducts, setScrapedProducts] = useState<ScrapedProduct[]>([]);
  
  // Social media migration state
  const [socialMedia, setSocialMedia] = useState<SocialMediaItem[]>([]);
  const [socialProfile, setSocialProfile] = useState<SocialProfile | null>(null);
  const [importAs, setImportAs] = useState<ImportAs>('both');
  const [productsCreated, setProductsCreated] = useState(0);
  const [reelsCreated, setReelsCreated] = useState(0);
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const IMPORT_FEE = 99;
  const VISIBLE_PRODUCTS = 5;

  const migrationOptions: MigrationOption[] = [
    {
      id: 'instagram',
      title: t('migrateInstagram'),
      description: t('migrateInstagramDesc'),
      icon: <Instagram className="w-8 h-8" />,
      isSocial: true,
    },
    {
      id: 'facebook',
      title: t('migrateFacebook'),
      description: t('migrateFacebookDesc'),
      icon: <Facebook className="w-8 h-8" />,
      isSocial: true,
    },
    {
      id: 'holvi',
      title: t('migrateHolvi'),
      description: t('migrateHolviDesc'),
      icon: <Store className="w-8 h-8" />,
    },
    {
      id: 'custom',
      title: t('migrateCustomStore'),
      description: t('migrateCustomStoreDesc'),
      icon: <Globe className="w-8 h-8" />,
    },
    {
      id: 'excel',
      title: t('migrateExcel'),
      description: t('migrateExcelDesc'),
      icon: <FileSpreadsheet className="w-8 h-8" />,
    },
  ];

  const handleSourceSelect = async (source: MigrationSource) => {
    setSelectedSource(source);
    setStep('details');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setExcelFile(file);
    }
  };

  // Fetch connected Meta accounts on mount and after OAuth redirect
  useEffect(() => {
    const fetchConnectedAccounts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: accounts } = await supabase
        .from('social_ad_accounts')
        .select('*')
        .eq('user_id', user.id)
        .eq('platform', 'meta')
        .eq('is_active', true);

      if (accounts && accounts.length > 0) {
        setConnectedAccounts(accounts);
        setSelectedAccountId(accounts[0].id);
      }
    };

    fetchConnectedAccounts();

    // Check for OAuth success redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get('meta_connected') === 'true') {
      toast({
        title: "Account Connected!",
        description: "Your Meta account has been connected successfully.",
      });
      window.history.replaceState({}, '', '/migrate');
      fetchConnectedAccounts();
    }
  }, []);

  const handleConnectMeta = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Please sign in to connect your account",
      });
      return;
    }

    setIsConnecting(true);

    try {
      // Use the existing Meta OAuth flow
      const META_APP_ID = '1088789686293498'; // From secrets
      const redirectUri = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/meta-oauth-callback`;
      const state = btoa(JSON.stringify({ 
        user_id: user.id, 
        store_id: store?.id,
        redirect_to: 'migrate'
      }));

      // Request permissions for reading media
      const scopes = [
        'instagram_basic',
        'instagram_content_publish',
        'pages_show_list',
        'pages_read_engagement',
        'business_management',
      ].join(',');

      const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
        `client_id=${META_APP_ID}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${scopes}&` +
        `state=${state}&` +
        `response_type=code`;

      // Open in top-level window to avoid iframe restrictions
      window.open(authUrl, '_top');
    } catch (error) {
      console.error('Meta connect error:', error);
      setIsConnecting(false);
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Failed to connect to Meta",
      });
    }
  };

  const handleFetchSocialMedia = async () => {
    if (!selectedAccountId || !selectedSource) return;

    setIsLoadingPreview(true);

    try {
      const { data, error } = await supabase.functions.invoke('fetch-social-media', {
        body: {
          platform: selectedSource,
          adAccountId: selectedAccountId,
          limit: 50,
        },
      });

      if (error) throw error;

      if (data?.media && data.media.length > 0) {
        setSocialMedia(data.media);
        setSocialProfile(data.profile);
        setStep('preview');
      } else {
        toast({
          variant: "destructive",
          title: t('error'),
          description: 'No media found. Make sure your account has public content.',
        });
      }
    } catch (error: any) {
      console.error('Fetch social media error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || 'Failed to fetch media',
      });
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleImportSocialMedia = async () => {
    if (!store?.id || !selectedSource || socialMedia.length === 0) return;

    setIsProcessing(true);
    setStep('processing');

    try {
      const { data, error } = await supabase.functions.invoke('import-social-media', {
        body: {
          storeId: store.id,
          platform: selectedSource,
          media: socialMedia,
          importAs,
        },
      });

      if (error) throw error;

      setProductsCreated(data.products_created || 0);
      setReelsCreated(data.reels_created || 0);
      setImportedCount((data.products_created || 0) + (data.reels_created || 0));
      setStep('complete');

      toast({
        title: t('migrateSocialImportSuccess'),
        description: `${data.products_created} products, ${data.reels_created} reels created`,
      });
    } catch (error: any) {
      console.error('Import error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || t('migrateFailed'),
      });
      setStep('preview');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePreviewProducts = async () => {
    if (!sourceUrl.trim()) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Please enter a valid URL",
      });
      return;
    }

    setIsLoadingPreview(true);

    try {
      const { data, error } = await supabase.functions.invoke('scrape-store-products', {
        body: { 
          url: sourceUrl,
          source_type: selectedSource,
          store_id: store?.id,
          preview_only: true
        },
      });

      if (error) throw error;

      if (data?.products && data.products.length > 0) {
        setScrapedProducts(data.products);
        setStep('preview');
      } else {
        toast({
          variant: "destructive",
          title: t('error'),
          description: t('noProductsFound'),
        });
      }
    } catch (error: any) {
      console.error('Preview error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || t('migrateFailed'),
      });
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handlePayAndImport = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Please sign in to continue",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Create Stripe checkout session for the import fee
      const { data: checkoutData, error: checkoutError } = await supabase.functions.invoke('create-stripe-checkout', {
        body: {
          orderId: `migrate-${Date.now()}`,
          storeId: store?.id || 'platform',
          storeName: 'GrowGlobal Migration',
          items: [{
            name: t('migrateImportFee'),
            price: IMPORT_FEE,
            quantity: 1,
          }],
          customerEmail: user.email,
          customerName: user.user_metadata?.full_name || 'Customer',
          successUrl: `${window.location.origin}/migrate?success=true&url=${encodeURIComponent(sourceUrl)}&source=${selectedSource}`,
          cancelUrl: `${window.location.origin}/migrate?cancelled=true`,
          metadata: {
            type: 'migration_fee',
            source_url: sourceUrl,
            source_type: selectedSource,
            store_id: store?.id,
          }
        },
      });

      if (checkoutError) throw checkoutError;

      if (checkoutData?.url) {
        window.location.href = checkoutData.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || t('paymentFailed'),
      });
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    if (!selectedSource) return;
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Please sign in to continue",
      });
      return;
    }

    setIsProcessing(true);
    setStep('processing');

    try {
      if (selectedSource === 'excel') {
        // Upload file and create request for admin
        if (!excelFile) {
          throw new Error("Please select an Excel file");
        }

        const fileExt = excelFile.name.split('.').pop();
        const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('migration-files')
          .upload(filePath, excelFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('migration-files')
          .getPublicUrl(filePath);

        // Create migration request for admin
        const { error: requestError } = await supabase
          .from('migration_requests')
          .insert({
            user_id: user.id,
            store_id: store?.id || null,
            request_type: 'excel',
            file_url: urlData.publicUrl,
            file_name: excelFile.name,
            status: 'pending',
            payment_status: 'unpaid',
            payment_amount: 100,
          });

        if (requestError) throw requestError;

        setStep('complete');
        toast({
          title: t('migrateExcelReceived'),
          description: t('migrateExcelReceivedDesc'),
        });
      } else {
        // For Holvi/custom store, call the scrape function to actually import
        if (!sourceUrl.trim()) {
          throw new Error("Please enter a valid URL");
        }

        const { data, error } = await supabase.functions.invoke('scrape-store-products', {
          body: { 
            url: sourceUrl,
            source_type: selectedSource,
            store_id: store?.id,
            preview_only: false
          },
        });

        if (error) throw error;

        // Create migration request record
        await supabase
          .from('migration_requests')
          .insert({
            user_id: user.id,
            store_id: store?.id || null,
            request_type: selectedSource,
            source_url: sourceUrl,
            status: 'completed',
            payment_status: 'paid',
            payment_amount: IMPORT_FEE,
          });

        setImportedCount(data?.products_imported || 0);
        setStep('complete');
        toast({
          title: t('migrateSuccess'),
          description: `${data?.products_imported || 0} ${t('productsImported')}`,
        });
      }
    } catch (error: any) {
      console.error('Migration error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || t('migrateFailed'),
      });
      setStep('preview');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle success redirect from Stripe
  useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      const url = params.get('url');
      const source = params.get('source') as MigrationSource;
      if (url && source) {
        setSourceUrl(decodeURIComponent(url));
        setSelectedSource(source);
        // Clear URL params
        window.history.replaceState({}, '', '/migrate');
        // Trigger import
        setTimeout(() => {
          handleImport();
        }, 500);
      }
    }
  });

  const renderProductCard = (product: ScrapedProduct, index: number, isMasked: boolean) => (
    <div 
      key={index}
      className={`relative border border-border rounded-xl overflow-hidden transition-all ${
        isMasked ? 'opacity-40 blur-[2px]' : ''
      }`}
    >
      <div className="aspect-square bg-muted">
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <Store className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="p-3">
        <h4 className="font-medium text-foreground text-sm line-clamp-2">{product.name}</h4>
        <p className="text-primary font-semibold mt-1">
          {formatPrice(product.price)}
        </p>
      </div>
      {isMasked && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Lock className="w-8 h-8 text-muted-foreground" />
        </div>
      )}
    </div>
  );

  const renderStepContent = () => {
    switch (step) {
      case 'select':
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-foreground mb-2">{t('migrateTitle')}</h1>
              <p className="text-muted-foreground">{t('migrateSubtitle')}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {migrationOptions.map((option) => (
                <Card 
                  key={option.id}
                  className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 ${
                    selectedSource === option.id ? 'border-primary ring-2 ring-primary/20' : ''
                  }`}
                  onClick={() => handleSourceSelect(option.id)}
                >
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                      {option.icon}
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{option.title}</h3>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'details':
        // Social media migration flow - OAuth based
        if (selectedSource === 'instagram' || selectedSource === 'facebook') {
          return (
            <div className="max-w-lg mx-auto space-y-6">
              <Button variant="ghost" onClick={() => setStep('select')} className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('back')}
              </Button>

              <div className="text-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                  selectedSource === 'instagram' 
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white' 
                    : 'bg-blue-600 text-white'
                }`}>
                  {selectedSource === 'instagram' ? (
                    <Instagram className="w-8 h-8" />
                  ) : (
                    <Facebook className="w-8 h-8" />
                  )}
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">
                  {selectedSource === 'instagram' ? 'Import from Instagram' : 'Import from Facebook'}
                </h2>
                <p className="text-muted-foreground">
                  Connect your account to import your media library
                </p>
              </div>

              {/* Connection Status */}
              {connectedAccounts.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                      <ExternalLink className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">Connect Your Account</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Securely connect your {selectedSource === 'instagram' ? 'Instagram Business' : 'Facebook Page'} to import your media
                    </p>
                    <Button 
                      onClick={handleConnectMeta}
                      disabled={isConnecting}
                      className={selectedSource === 'instagram' 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600' 
                        : 'bg-blue-600 hover:bg-blue-700'
                      }
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          {selectedSource === 'instagram' ? <Instagram className="w-4 h-4 mr-2" /> : <Facebook className="w-4 h-4 mr-2" />}
                          Connect {selectedSource === 'instagram' ? 'Instagram' : 'Facebook'}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-green-500/50 bg-green-500/5">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">Account Connected</p>
                        <p className="text-sm text-muted-foreground">{connectedAccounts[0]?.account_name || 'Meta Account'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {connectedAccounts.length > 0 && (
                <>
                  <div className="space-y-3">
                    <Label>{t('migrateSocialImportAs')}</Label>
                    <RadioGroup value={importAs} onValueChange={(v) => setImportAs(v as ImportAs)}>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <RadioGroupItem value="products" id="products" />
                        <Label htmlFor="products" className="flex items-center gap-2 cursor-pointer flex-1">
                          <Image className="w-4 h-4 text-muted-foreground" />
                          {t('migrateSocialAsProducts')}
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <RadioGroupItem value="reels" id="reels" />
                        <Label htmlFor="reels" className="flex items-center gap-2 cursor-pointer flex-1">
                          <Video className="w-4 h-4 text-muted-foreground" />
                          {t('migrateSocialAsReels')}
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                        <RadioGroupItem value="both" id="both" />
                        <Label htmlFor="both" className="flex items-center gap-2 cursor-pointer flex-1">
                          <Layers className="w-4 h-4 text-muted-foreground" />
                          {t('migrateSocialAsBoth')}
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <Button 
                    className="w-full" 
                    variant="hero" 
                    onClick={handleFetchSocialMedia}
                    disabled={isLoadingPreview}
                  >
                    {isLoadingPreview ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t('migrateSocialFetching')}
                      </>
                    ) : (
                      <>
                        Fetch Media
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </>
              )}

              <p className="text-xs text-center text-muted-foreground">
                {selectedSource === 'instagram' 
                  ? 'Requires an Instagram Business or Creator account connected to a Facebook Page'
                  : 'Requires admin access to your Facebook Page'
                }
              </p>
            </div>
          );
        }

        return (
          <div className="max-w-lg mx-auto space-y-6">
            <Button variant="ghost" onClick={() => setStep('select')} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>

            {selectedSource === 'excel' ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <FileSpreadsheet className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">{t('migrateExcelUpload')}</h2>
                  <p className="text-muted-foreground">{t('migrateExcelUploadDesc')}</p>
                </div>

                <div className="space-y-4">
                  <Label htmlFor="excel-file">{t('selectFile')}</Label>
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                    <input
                      id="excel-file"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {excelFile ? (
                      <div className="space-y-2">
                        <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto" />
                        <p className="font-medium text-foreground">{excelFile.name}</p>
                        <Button variant="ghost" size="sm" onClick={() => setExcelFile(null)}>
                          {t('removeFile')}
                        </Button>
                      </div>
                    ) : (
                      <label htmlFor="excel-file" className="cursor-pointer">
                        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">{t('dragDropOrClick')}</p>
                        <p className="text-xs text-muted-foreground mt-1">Excel (.xlsx, .xls) or CSV</p>
                      </label>
                    )}
                  </div>
                </div>

                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground mb-2">{t('migrateExcelFeeTitle')}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{t('migrateExcelFeeDesc')}</p>
                    <p className="text-2xl font-bold text-primary">€100 <span className="text-sm font-normal text-muted-foreground">{t('oneTimeSetupFee')}</span></p>
                  </CardContent>
                </Card>

                <Button 
                  className="w-full" 
                  variant="hero" 
                  onClick={handleImport}
                  disabled={!excelFile || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('uploading')}
                    </>
                  ) : (
                    <>
                      {t('submitRequest')}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    {selectedSource === 'holvi' ? <Store className="w-8 h-8 text-primary" /> : <Globe className="w-8 h-8 text-primary" />}
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    {selectedSource === 'holvi' ? t('migrateHolviImport') : t('migrateCustomImport')}
                  </h2>
                  <p className="text-muted-foreground">{t('migrateUrlDesc')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="source-url">{t('storeUrl')}</Label>
                  <Input
                    id="source-url"
                    placeholder={selectedSource === 'holvi' ? 'https://holvi.com/shop/yourstore' : 'https://yourstore.com'}
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                  />
                </div>

                <Button 
                  className="w-full" 
                  variant="hero" 
                  onClick={handlePreviewProducts}
                  disabled={!sourceUrl.trim() || isLoadingPreview}
                >
                  {isLoadingPreview ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('scanningProducts')}
                    </>
                  ) : (
                    <>
                      {t('previewProducts')}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        );

      case 'preview':
        // Social media preview
        if ((selectedSource === 'instagram' || selectedSource === 'facebook') && socialMedia.length > 0) {
          const imageCount = socialMedia.filter(m => m.media_type === 'IMAGE' || m.media_type === 'CAROUSEL_ALBUM').length;
          const videoCount = socialMedia.filter(m => m.media_type === 'VIDEO').length;
          
          return (
            <div className="max-w-4xl mx-auto space-y-6">
              <Button variant="ghost" onClick={() => setStep('details')} className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('back')}
              </Button>

              <div className="text-center mb-6">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                  selectedSource === 'instagram' 
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white' 
                    : 'bg-blue-600 text-white'
                }`}>
                  {selectedSource === 'instagram' ? (
                    <Instagram className="w-8 h-8" />
                  ) : (
                    <Facebook className="w-8 h-8" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-foreground">
                  {t('migrateSocialMediaFound').replace('{count}', socialMedia.length.toString())}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {t('migrateSocialImagesFound')
                    .replace('{images}', imageCount.toString())
                    .replace('{videos}', videoCount.toString())}
                </p>
                {socialProfile && (
                  <div className="flex items-center justify-center gap-3 mt-4">
                    {socialProfile.profile_picture_url && (
                      <img 
                        src={socialProfile.profile_picture_url} 
                        alt={socialProfile.name}
                        className="w-10 h-10 rounded-full"
                      />
                    )}
                    <div className="text-left">
                      <p className="font-medium text-foreground">{socialProfile.name}</p>
                      <p className="text-sm text-muted-foreground">@{socialProfile.username}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Media Grid Preview */}
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {socialMedia.slice(0, 24).map((item, index) => (
                  <div 
                    key={item.id}
                    className="aspect-square bg-muted rounded-lg overflow-hidden relative"
                  >
                    <img 
                      src={item.thumbnail_url || item.media_url}
                      alt={item.caption || `Media ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder.svg';
                      }}
                    />
                    {item.media_type === 'VIDEO' && (
                      <div className="absolute top-1 right-1 bg-black/60 rounded px-1.5 py-0.5">
                        <Video className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {socialMedia.length > 24 && (
                <p className="text-center text-muted-foreground text-sm">
                  +{socialMedia.length - 24} more items
                </p>
              )}

              {/* Free Import Card */}
              <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20 mt-8">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-xl text-foreground mb-1">{t('migrateSocialFreeImport')}</h3>
                      <p className="text-sm text-muted-foreground">{t('migrateSocialFreeImportDesc')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-green-600">FREE</p>
                    </div>
                  </div>

                  <div className="border-t border-border/50 my-4 pt-4">
                    <ul className="text-sm text-muted-foreground space-y-2">
                      {(importAs === 'products' || importAs === 'both') && (
                        <li className="flex items-center gap-2">
                          <Image className="w-4 h-4 text-green-500" />
                          {imageCount} images → Product catalog (as drafts)
                        </li>
                      )}
                      {(importAs === 'reels' || importAs === 'both') && (
                        <li className="flex items-center gap-2">
                          <Video className="w-4 h-4 text-green-500" />
                          {videoCount} videos → Store reels (pending moderation)
                        </li>
                      )}
                    </ul>
                  </div>

                  <Button 
                    className="w-full" 
                    variant="hero"
                    size="lg"
                    onClick={handleImportSocialMedia}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t('processing')}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        {t('migrateSocialImport')}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          );
        }

        // Standard product preview
        const visibleProducts = scrapedProducts.slice(0, VISIBLE_PRODUCTS);
        const hiddenProducts = scrapedProducts.slice(VISIBLE_PRODUCTS);
        
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => setStep('details')} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                {t('productsFound')}
              </h2>
              {selectedSource === 'holvi' && (
                <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-left">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Note:</strong> This is a partial preview of your products. Your store may have more items that aren't shown here. 
                    Once you complete the payment, our team will personally get in touch with you to complete the full migration end-to-end, 
                    ensuring all your products are imported correctly.
                  </p>
                </div>
              )}
            </div>

            {/* Visible Products */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleProducts.map((product, index) => 
                renderProductCard(product, index, false)
              )}
            </div>

            {/* Hidden/Masked Products */}
            {hiddenProducts.length > 0 && (
              <div className="relative">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {hiddenProducts.slice(0, 5).map((product, index) => 
                    renderProductCard(product, index + VISIBLE_PRODUCTS, true)
                  )}
                </div>
                
                {hiddenProducts.length > 5 && (
                  <div className="text-center py-4 text-muted-foreground">
                    <Lock className="w-5 h-5 inline-block mr-2" />
                    {t('andMoreProducts').replace('{count}', (hiddenProducts.length - 5).toString())}
                  </div>
                )}
              </div>
            )}

            {/* Payment Card */}
            <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20 mt-8">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-xl text-foreground mb-1">{t('migrateImportFee')}</h3>
                    <p className="text-sm text-muted-foreground">{t('migrateImportFeeDesc')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">€{IMPORT_FEE}</p>
                    <p className="text-xs text-muted-foreground">{t('oneTimePayment')}</p>
                  </div>
                </div>

                <div className="border-t border-border/50 my-4 pt-4">
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {t('importAllProducts').replace('{count}', scrapedProducts.length.toString())}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {t('includesImages')}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {t('instantImport')}
                    </li>
                  </ul>
                </div>

                <Button 
                  className="w-full" 
                  variant="hero"
                  size="lg"
                  onClick={handlePayAndImport}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('processing')}
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      {t('payAndImport')}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case 'processing':
        return (
          <div className="max-w-md mx-auto text-center py-12">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
            <h2 className="text-xl font-bold text-foreground mb-2">
              {selectedSource === 'excel' ? t('uploadingFile') : t('importingProducts')}
            </h2>
            <p className="text-muted-foreground">{t('pleaseWait')}</p>
          </div>
        );

      case 'complete':
        const isSocialImport = selectedSource === 'instagram' || selectedSource === 'facebook';
        
        return (
          <div className="max-w-md mx-auto text-center py-12">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            {selectedSource === 'excel' ? (
              <>
                <h2 className="text-2xl font-bold text-foreground mb-2">{t('migrateExcelReceived')}</h2>
                <p className="text-muted-foreground mb-6">{t('migrateExcelReceivedDesc')}</p>
                <Card className="bg-accent/10 border-accent/20 mb-6">
                  <CardContent className="p-4 text-left">
                    <p className="text-sm text-muted-foreground">{t('migrateExcelNextSteps')}</p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                      <li>{t('migrateExcelStep1')}</li>
                      <li>{t('migrateExcelStep2')}</li>
                      <li>{t('migrateExcelStep3')}</li>
                    </ul>
                  </CardContent>
                </Card>
              </>
            ) : isSocialImport ? (
              <>
                <h2 className="text-2xl font-bold text-foreground mb-2">{t('migrateSocialImportSuccess')}</h2>
                <div className="space-y-2 mb-6">
                  {productsCreated > 0 && (
                    <p className="text-muted-foreground flex items-center justify-center gap-2">
                      <Image className="w-4 h-4" />
                      {t('migrateSocialProductsCreated').replace('{count}', productsCreated.toString())}
                    </p>
                  )}
                  {reelsCreated > 0 && (
                    <p className="text-muted-foreground flex items-center justify-center gap-2">
                      <Video className="w-4 h-4" />
                      {t('migrateSocialReelsCreated').replace('{count}', reelsCreated.toString())}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Products are saved as drafts. Set prices and activate them in Products.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-foreground mb-2">{t('migrateSuccess')}</h2>
                <p className="text-muted-foreground mb-2">
                  {importedCount} {t('productsImported')}
                </p>
                <p className="text-sm text-muted-foreground mb-6">{t('migrateSuccessDesc')}</p>
              </>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="outline" onClick={() => navigate('/products')}>
                {t('viewProducts')}
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
              {isSocialImport && reelsCreated > 0 && (
                <Button variant="outline" onClick={() => navigate('/reels')}>
                  {t('viewReels')}
                  <Video className="w-4 h-4 ml-2" />
                </Button>
              )}
              <Button variant="hero" onClick={() => navigate('/dashboard')}>
                {t('goToDashboard')}
              </Button>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">{t('migrate')}</h1>
              <p className="text-sm text-muted-foreground">{t('migrateSubtitle')}</p>
            </div>
            <LanguageSelector variant="outline" showLabel />
          </div>
        </header>

        <div className="p-4 md:p-8">
          {renderStepContent()}
        </div>
      </main>
    </div>
  );
};

export default Migrate;
