import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Sparkles, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useWallet } from "@/hooks/useWallet";
import { BusinessTypeStep } from "./steps/BusinessTypeStep";
import { NicheStep } from "./steps/NicheStep";
import { CatalogStep } from "./steps/CatalogStep";
import { PaymentStep } from "./steps/PaymentStep";
import { DeliveryStep } from "./steps/DeliveryStep";
import { InvoiceStep } from "./steps/InvoiceStep";
import { GSTStep } from "./steps/GSTStep";
import { BrandingStep } from "./steps/BrandingStep";
import { SocialConnectionsStep } from "./steps/SocialConnectionsStep";
import { BusinessAddressStep } from "./steps/BusinessAddressStep";
import { ReviewStep } from "./steps/ReviewStep";
import { AuthDialog } from "./AuthDialog";

export interface OnboardingData {
  businessType: string;
  businessName: string;
  niche: string[];
  catalogMethod: string;
  catalogFile?: File;
  paymentMethods: string[];
  stripeConnected: boolean;
  codEnabled: boolean;
  deliveryPartners: string[];
  selfDelivery: boolean;
  deliveryZones: string[];
  invoiceAutoGenerate: boolean;
  invoicePrefix: string;
  invoiceFooter: string;
  gstRegistered: boolean;
  gstNumber: string;
  hsnCodes: boolean;
  logo?: File;
  logoUrl?: string;
  primaryColor: string;
  storeName: string;
  tagline: string;
  // Social connections
  whatsappCommunityLink: string;
  instagramHandle: string;
  facebookPageId: string;
  webhookUrl: string;
  // Business address
  businessStreetAddress: string;
  businessCity: string;
  businessState: string;
  businessPostalCode: string;
  businessCountry: string;
  businessLatitude?: number;
  businessLongitude?: number;
  businessRegistrationNumber: string;
  businessRegistrationType: string;
  showOnMarketplace: boolean;
}

const STEPS = [
  { id: "business", title: "Business Type", icon: "🏪" },
  { id: "niche", title: "Your Niche", icon: "🎯" },
  { id: "address", title: "Address", icon: "📍" },
  { id: "catalog", title: "Catalog", icon: "📦" },
  { id: "payment", title: "Payments", icon: "💳" },
  { id: "delivery", title: "Delivery", icon: "🚚" },
  { id: "invoice", title: "Invoicing", icon: "🧾" },
  { id: "gst", title: "GST Settings", icon: "📋" },
  { id: "branding", title: "Branding", icon: "🎨" },
  { id: "socials", title: "Socials", icon: "📱" },
  { id: "review", title: "Review", icon: "✅" },
];

const CACHE_KEY = "growglobal-onboarding-data";
const CACHE_STEP_KEY = "growglobal-onboarding-step";

const initialData: OnboardingData = {
  businessType: "",
  businessName: "",
  niche: [],
  catalogMethod: "",
  paymentMethods: [],
  stripeConnected: false,
  codEnabled: false,
  deliveryPartners: [],
  selfDelivery: false,
  deliveryZones: [],
  invoiceAutoGenerate: true,
  invoicePrefix: "INV-",
  invoiceFooter: "",
  gstRegistered: false,
  gstNumber: "",
  hsnCodes: false,
  primaryColor: "#8B5CF6",
  storeName: "",
  tagline: "",
  whatsappCommunityLink: "",
  instagramHandle: "",
  facebookPageId: "",
  webhookUrl: "",
  // Business address
  businessStreetAddress: "",
  businessCity: "",
  businessState: "",
  businessPostalCode: "",
  businessCountry: "",
  businessRegistrationNumber: "",
  businessRegistrationType: "",
  showOnMarketplace: true,
};

// Helper to get cached data (excluding File objects)
const getCachedData = (): Partial<OnboardingData> | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

// Helper to cache data (excluding File objects which can't be serialized)
const cacheData = (data: OnboardingData) => {
  const { logo, catalogFile, ...serializableData } = data;
  localStorage.setItem(CACHE_KEY, JSON.stringify(serializableData));
};

const getCachedStep = (): number => {
  try {
    const step = localStorage.getItem(CACHE_STEP_KEY);
    return step ? parseInt(step, 10) : 0;
  } catch {
    return 0;
  }
};

const cacheStep = (step: number) => {
  localStorage.setItem(CACHE_STEP_KEY, step.toString());
};

const clearCache = () => {
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(CACHE_STEP_KEY);
};

export function OnboardingWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const { awardPoints, hasCompletedAction } = useWallet();

  // Check authentication status and load existing store data or cached data
  useEffect(() => {
    const checkAuthAndLoadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);
      setAuthChecked(true);

      // If authenticated, try to load existing store data from database first
      if (user) {
        const { data: existingStore } = await supabase
          .from('stores')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existingStore) {
          // Pre-fill form with existing store data
          const storeData: Partial<OnboardingData> = {
            businessType: existingStore.business_type || "",
            businessName: existingStore.name || "",
            storeName: existingStore.name || "",
            niche: existingStore.niches || [],
            catalogMethod: existingStore.catalog_method || "",
            paymentMethods: existingStore.payment_methods || [],
            stripeConnected: existingStore.stripe_connected || false,
            codEnabled: existingStore.cod_enabled || false,
            deliveryPartners: existingStore.delivery_partners || [],
            selfDelivery: existingStore.self_delivery || false,
            deliveryZones: existingStore.delivery_zones || [],
            invoiceAutoGenerate: existingStore.invoice_auto_generate ?? true,
            invoicePrefix: existingStore.invoice_prefix || "INV-",
            invoiceFooter: existingStore.invoice_footer || "",
            gstRegistered: existingStore.gst_registered || false,
            gstNumber: existingStore.gst_number || "",
            hsnCodes: existingStore.hsn_codes || false,
            logoUrl: existingStore.logo_url || undefined,
            primaryColor: existingStore.primary_color || "#8B5CF6",
            tagline: existingStore.tagline || "",
            whatsappCommunityLink: existingStore.whatsapp_community_link || "",
            instagramHandle: existingStore.instagram_handle || "",
            facebookPageId: existingStore.facebook_page_id || "",
            webhookUrl: existingStore.webhook_url || "",
          };
          
          setData({ ...initialData, ...storeData });
          
          if (searchParams.get('resume') === 'true') {
            toast.success("Welcome back! Your store data has been loaded.");
          }
          return;
        }
      }

      // Fall back to cached data if no store exists
      const cachedData = getCachedData();
      const cachedStep = getCachedStep();
      
      if (cachedData) {
        setData({ ...initialData, ...cachedData });
        setCurrentStep(Math.min(cachedStep, STEPS.length - 1));
        
        // If user just authenticated via OAuth redirect
        if (user && searchParams.get('resume') === 'true') {
          toast.success("Welcome back! Continuing with your store setup...");
        }
      }
    };

    checkAuthAndLoadData();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session?.user);
      
      if (event === 'SIGNED_IN' && session?.user) {
        // User just signed in, close dialog and proceed
        setShowAuthDialog(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [searchParams]);

  const updateData = (updates: Partial<OnboardingData>) => {
    setData((prev) => {
      const newData = { ...prev, ...updates };
      cacheData(newData); // Cache on every update
      return newData;
    });
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      cacheStep(newStep);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      cacheStep(newStep);
    }
  };

  const goToStep = (step: number) => {
    if (step <= currentStep) {
      setCurrentStep(step);
      cacheStep(step);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Math.random().toString(36).substring(2, 7);
  };

  const uploadLogo = async (file: File, storeId: string): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${storeId}/logo.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file, { upsert: true });
    
    if (uploadError) {
      console.error('Logo upload error:', uploadError);
      return null;
    }
    
    const { data: urlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);
    
    return urlData.publicUrl;
  };

  const saveStore = async (userId: string) => {
    // Check if user already has a store
    const { data: existingStore } = await supabase
      .from('stores')
      .select('id, slug')
      .eq('user_id', userId)
      .maybeSingle();

    const isUpdate = !!existingStore;

    // Only generate AI content for new stores
    let aiContent = null;
    if (!isUpdate) {
      toast.info("AI is setting up your store...", { duration: 5000 });
      try {
        const { data: aiData, error: aiError } = await supabase.functions.invoke('generate-store-content', {
          body: {
            businessType: data.businessType,
            businessName: data.businessName,
            niches: data.niche,
            storeName: data.storeName,
            tagline: data.tagline,
          }
        });
        
        if (!aiError && aiData) {
          aiContent = aiData;
        }
      } catch (aiErr) {
        console.warn('AI generation failed, using defaults:', aiErr);
      }
    }

    const storeData = {
      name: data.storeName || data.businessName,
      description: aiContent?.description || data.tagline,
      business_type: data.businessType,
      niches: data.niche,
      catalog_method: data.catalogMethod,
      payment_methods: data.paymentMethods,
      stripe_connected: data.stripeConnected,
      cod_enabled: data.codEnabled,
      delivery_partners: data.deliveryPartners,
      self_delivery: data.selfDelivery,
      delivery_zones: data.deliveryZones,
      invoice_auto_generate: data.invoiceAutoGenerate,
      invoice_prefix: data.invoicePrefix,
      invoice_footer: data.invoiceFooter,
      gst_registered: data.gstRegistered,
      gst_number: data.gstNumber,
      hsn_codes: data.hsnCodes,
      primary_color: data.primaryColor,
      tagline: data.tagline,
      onboarding_completed: true,
      whatsapp_community_link: data.whatsappCommunityLink || null,
      instagram_handle: data.instagramHandle || null,
      facebook_page_id: data.facebookPageId || null,
      webhook_url: data.webhookUrl || null,
      social_connections_configured: !!(data.whatsappCommunityLink || data.instagramHandle || data.facebookPageId),
    };

    let store;

    if (isUpdate) {
      // Update existing store
      const { data: updatedStore, error: updateError } = await supabase
        .from('stores')
        .update(storeData)
        .eq('id', existingStore.id)
        .select()
        .single();

      if (updateError) throw updateError;
      store = updatedStore;
    } else {
      // Create new store
      const slug = generateSlug(data.storeName || data.businessName);
      
      const { data: newStore, error: storeError } = await supabase
        .from('stores')
        .insert({
          ...storeData,
          user_id: userId,
          slug,
          is_published: false,
          ai_generated_description: aiContent?.description || null,
          ai_setup_completed: !!aiContent,
        })
        .select()
        .single();

      if (storeError) throw storeError;
      store = newStore;

      // Create sample products from AI if available (only for new stores)
      if (aiContent?.sampleProducts && store) {
        const sampleProducts = aiContent.sampleProducts.map((product: any) => ({
          store_id: store.id,
          name: product.name,
          description: product.description,
          price: product.suggestedPrice || 99,
          inventory_quantity: 10,
          is_active: true,
        }));

        await supabase.from('products').insert(sampleProducts);
      }
    }

    // Upload logo if provided
    if (data.logo && store) {
      const logoUrl = await uploadLogo(data.logo, store.id);
      if (logoUrl) {
        await supabase
          .from('stores')
          .update({ logo_url: logoUrl })
          .eq('id', store.id);
      }
    }

    // Clear cache after successful save
    clearCache();

    // Award GLL points for completing onboarding (only for new stores)
    if (!isUpdate && !hasCompletedAction('onboarding')) {
      try {
        const result = await awardPoints('onboarding', store?.id, { store_name: store?.name });
        if (result.success) {
          toast.success(`🎉 Store created! You earned ${result.points_earned} GLL points!`);
        } else {
          toast.success(isUpdate ? "Store settings updated! 🎉" : "Store created with AI assistance! 🎉");
        }
      } catch (e) {
        toast.success(isUpdate ? "Store settings updated! 🎉" : "Store created with AI assistance! 🎉");
      }
    } else {
      toast.success(isUpdate ? "Store settings updated! 🎉" : "Store created with AI assistance! 🎉");
    }
    
    navigate('/dashboard');
  };

  const handleLaunchStore = async () => {
    // If not authenticated, show auth dialog
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setShowAuthDialog(true);
        setIsSubmitting(false);
        return;
      }

      await saveStore(user.id);
    } catch (error: any) {
      console.error('Store creation error:', error);
      toast.error(error.message || "Failed to create store");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuthSuccess = async () => {
    setShowAuthDialog(false);
    setIsSubmitting(true);
    
    try {
      // Wait a moment for auth to settle
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Authentication failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      await saveStore(user.id);
    } catch (error: any) {
      console.error('Store creation error:', error);
      toast.error(error.message || "Failed to create store");
      setIsSubmitting(false);
    }
  };


  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <BusinessTypeStep data={data} updateData={updateData} />;
      case 1:
        return <NicheStep data={data} updateData={updateData} />;
      case 2:
        return <BusinessAddressStep data={data} updateData={updateData} />;
      case 3:
        return <CatalogStep data={data} updateData={updateData} />;
      case 4:
        return <PaymentStep data={data} updateData={updateData} />;
      case 5:
        return <DeliveryStep data={data} updateData={updateData} />;
      case 6:
        return <InvoiceStep data={data} updateData={updateData} />;
      case 7:
        return <GSTStep data={data} updateData={updateData} />;
      case 8:
        return <BrandingStep data={data} updateData={updateData} />;
      case 9:
        return <SocialConnectionsStep data={data} updateData={updateData} />;
      case 10:
        return <ReviewStep data={data} goToStep={goToStep} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="container mx-auto px-4 py-4 md:py-8 safe-area-inset-x">
          {/* Progress Header */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate("/dashboard")}
                  className="h-9 w-9"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h1 className="text-xl md:text-2xl font-bold text-foreground">
                  Set Up Your Store
                </h1>
              </div>
              <span className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {STEPS.length}
              </span>
            </div>

            {/* Step Indicators - Desktop */}
            <div className="hidden md:flex items-center justify-between relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-border" />
              <div
                className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                style={{
                  width: `${(currentStep / (STEPS.length - 1)) * 100}%`,
                }}
              />
              {STEPS.map((step, index) => (
                <button
                  key={step.id}
                  onClick={() => goToStep(index)}
                  disabled={index > currentStep}
                  className={cn(
                    "relative z-10 flex flex-col items-center gap-2 transition-all",
                    index <= currentStep
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-50"
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all",
                      index < currentStep
                        ? "bg-primary text-primary-foreground"
                        : index === currentStep
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {index < currentStep ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium hidden lg:block",
                      index === currentStep
                        ? "text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {step.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Mobile Progress */}
            <div className="md:hidden">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{STEPS[currentStep].icon}</span>
                <span className="font-semibold text-foreground">
                  {STEPS[currentStep].title}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{
                    width: `${((currentStep + 1) / STEPS.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Step Content */}
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>

            {/* Desktop Navigation - inline */}
            <div className="hidden md:flex justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="outline"
                onClick={currentStep === 0 ? () => navigate("/dashboard") : prevStep}
                disabled={isSubmitting}
                className="min-h-[44px]"
              >
                {currentStep === 0 ? "Back to Dashboard" : "Previous"}
              </Button>
              {currentStep < STEPS.length - 1 ? (
                <Button onClick={nextStep} className="min-h-[44px]">Continue</Button>
              ) : (
                <Button 
                  className="bg-green-600 hover:bg-green-700 min-h-[44px]"
                  onClick={handleLaunchStore}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Store...
                    </>
                  ) : (
                    "Launch Store 🚀"
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-lg border-t border-border safe-area-inset-bottom z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between gap-3">
          <Button
            variant="outline"
            onClick={currentStep === 0 ? () => navigate("/dashboard") : prevStep}
            disabled={isSubmitting}
            className="flex-1 min-h-[48px] text-base"
          >
            {currentStep === 0 ? "Exit" : "Previous"}
          </Button>
          {currentStep < STEPS.length - 1 ? (
            <Button onClick={nextStep} className="flex-1 min-h-[48px] text-base">
              Continue
            </Button>
          ) : (
            <Button 
              className="flex-1 bg-green-600 hover:bg-green-700 min-h-[48px] text-base"
              onClick={handleLaunchStore}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Launch 🚀"
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Auth Dialog */}
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
