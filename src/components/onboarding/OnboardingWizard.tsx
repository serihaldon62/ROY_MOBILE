import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BusinessTypeStep } from "./steps/BusinessTypeStep";
import { NicheStep } from "./steps/NicheStep";
import { CatalogStep } from "./steps/CatalogStep";
import { PaymentStep } from "./steps/PaymentStep";
import { DeliveryStep } from "./steps/DeliveryStep";
import { InvoiceStep } from "./steps/InvoiceStep";
import { GSTStep } from "./steps/GSTStep";
import { BrandingStep } from "./steps/BrandingStep";
import { SocialConnectionsStep } from "./steps/SocialConnectionsStep";
import { ReviewStep } from "./steps/ReviewStep";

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
  primaryColor: string;
  storeName: string;
  tagline: string;
  // Social connections
  whatsappCommunityLink: string;
  instagramHandle: string;
  facebookPageId: string;
  webhookUrl: string;
}

const STEPS = [
  { id: "business", title: "Business Type", icon: "🏪" },
  { id: "niche", title: "Your Niche", icon: "🎯" },
  { id: "catalog", title: "Catalog", icon: "📦" },
  { id: "payment", title: "Payments", icon: "💳" },
  { id: "delivery", title: "Delivery", icon: "🚚" },
  { id: "invoice", title: "Invoicing", icon: "🧾" },
  { id: "gst", title: "GST Settings", icon: "📋" },
  { id: "branding", title: "Branding", icon: "🎨" },
  { id: "socials", title: "Socials", icon: "📱" },
  { id: "review", title: "Review", icon: "✅" },
];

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
};

export function OnboardingWizard() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateData = (updates: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step: number) => {
    if (step <= currentStep) {
      setCurrentStep(step);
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

  const handleLaunchStore = async () => {
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please sign in to create your store");
        navigate('/auth');
        return;
      }

      // Generate AI content for the store
      toast.info("AI is setting up your store...", { duration: 5000 });
      
      let aiContent = null;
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

      // Generate unique slug from store name
      const slug = generateSlug(data.storeName || data.businessName);

      // Create store with all onboarding data + AI content
      const { data: store, error: storeError } = await supabase
        .from('stores')
        .insert({
          user_id: user.id,
          name: data.storeName || data.businessName,
          slug,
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
          is_published: false,
          // Social connections
          whatsapp_community_link: data.whatsappCommunityLink || null,
          instagram_handle: data.instagramHandle || null,
          facebook_page_id: data.facebookPageId || null,
          webhook_url: data.webhookUrl || null,
          ai_generated_description: aiContent?.description || null,
          social_connections_configured: !!(data.whatsappCommunityLink || data.instagramHandle || data.facebookPageId),
          ai_setup_completed: !!aiContent,
        })
        .select()
        .single();

      if (storeError) throw storeError;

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

      // Create sample products from AI if available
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

      toast.success("Store created with AI assistance! 🎉");
      navigate('/dashboard');
      
    } catch (error: any) {
      console.error('Store creation error:', error);
      toast.error(error.message || "Failed to create store");
    } finally {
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
        return <CatalogStep data={data} updateData={updateData} />;
      case 3:
        return <PaymentStep data={data} updateData={updateData} />;
      case 4:
        return <DeliveryStep data={data} updateData={updateData} />;
      case 5:
        return <InvoiceStep data={data} updateData={updateData} />;
      case 6:
        return <GSTStep data={data} updateData={updateData} />;
      case 7:
        return <BrandingStep data={data} updateData={updateData} />;
      case 8:
        return <SocialConnectionsStep data={data} updateData={updateData} />;
      case 9:
        return <ReviewStep data={data} goToStep={goToStep} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-foreground">
              Set Up Your Store
            </h1>
            <span className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {STEPS.length}
            </span>
          </div>

          {/* Step Indicators */}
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

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0 || isSubmitting}
            >
              Previous
            </Button>
            {currentStep < STEPS.length - 1 ? (
              <Button onClick={nextStep}>Continue</Button>
            ) : (
              <Button 
                className="bg-green-600 hover:bg-green-700"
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
  );
}
