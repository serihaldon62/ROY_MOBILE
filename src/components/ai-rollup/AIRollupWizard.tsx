import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Loader2, Rocket, Sparkles } from "lucide-react";
import { StoreBasicsStep } from "./StoreBasicsStep";
import { ProductCatalogStep, ProductRow } from "./ProductCatalogStep";
import { PreviewLaunchStep } from "./PreviewLaunchStep";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/hooks/useWallet";

interface AIRollupWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingStore?: {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    logo_url: string | null;
    primary_color: string | null;
    use_platform_payments?: boolean | null;
  } | null;
  onComplete: () => void;
}

const STEPS = ["Store Basics", "Products", "Launch"];

// Reserved slugs that cannot be used
const RESERVED_SLUGS = [
  'auth', 'dashboard', 'builder', 'products', 'settings', 'orders',
  'onboarding', 'analytics', 'ledger', 'store', 'api', 'admin',
  'login', 'signup', 'register', 'checkout', 'cart', 'account',
  'profile', 'help', 'support', 'about', 'contact', 'terms',
  'privacy', 'blog', 'pricing', 'features', 'shop'
];

export function AIRollupWizard({
  open,
  onOpenChange,
  existingStore,
  onComplete,
}: AIRollupWizardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { awardPoints, hasCompletedAction } = useWallet();
  const [step, setStep] = useState(0);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Store basics
  const [storeName, setStoreName] = useState("");
  const [tagline, setTagline] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [primaryColor, setPrimaryColor] = useState("#8B5CF6");
  const [slug, setSlug] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [usePlatformPayments, setUsePlatformPayments] = useState(true);
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isCheckingSlug, setIsCheckingSlug] = useState(false);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);

  // Products
  const [products, setProducts] = useState<ProductRow[]>([
    { id: crypto.randomUUID(), name: "", description: "", price: "", imageFile: null, imagePreview: null },
  ]);

  // Load existing store data when dialog opens
  useEffect(() => {
    if (!open) return;
    
    const loadExistingData = async () => {
      if (existingStore) {
        setIsLoadingData(true);
        try {
          // Set store basics from props
          setStoreName(existingStore.name || "");
          setTagline(existingStore.tagline || "");
          setLogoUrl(existingStore.logo_url || null);
          setPrimaryColor(existingStore.primary_color || "#8B5CF6");
          setSlug(existingStore.slug || "");
          setUsePlatformPayments(existingStore.use_platform_payments ?? true);
          setIsSlugAvailable(true); // Existing slug is always valid

          // Load WhatsApp number from user_settings
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: settings } = await supabase
              .from("user_settings")
              .select("whatsapp_phone_number")
              .eq("user_id", session.user.id)
              .maybeSingle();
            
            if (settings?.whatsapp_phone_number) {
              setWhatsappNumber(settings.whatsapp_phone_number);
            }
          }

          // Load existing products
          const { data: existingProducts, error } = await supabase
            .from("products")
            .select("id, name, description, price, images")
            .eq("store_id", existingStore.id)
            .order("created_at", { ascending: true });

          if (!error && existingProducts && existingProducts.length > 0) {
            setProducts(existingProducts.map(p => ({
              id: p.id,
              name: p.name,
              description: p.description || "",
              price: p.price.toString(),
              imageFile: null,
              imagePreview: null,
              existingImageUrl: p.images?.[0] || null,
            })));
          } else {
            // Reset to empty product if no existing products
            setProducts([
              { id: crypto.randomUUID(), name: "", description: "", price: "", imageFile: null, imagePreview: null },
            ]);
          }
        } catch (error) {
          console.error("Error loading existing data:", error);
        } finally {
          setIsLoadingData(false);
        }
      } else {
        // Reset to defaults for new store
        setStoreName("");
        setTagline("");
        setLogoUrl(null);
        setLogoFile(null);
        setPrimaryColor("#8B5CF6");
        setSlug("");
        setWhatsappNumber("");
        setUsePlatformPayments(true);
        setIsSlugAvailable(null);
        setProducts([
          { id: crypto.randomUUID(), name: "", description: "", price: "", imageFile: null, imagePreview: null },
        ]);
      }
      setStep(0);
    };

    loadExistingData();
  }, [open, existingStore]);

  // Debounced slug check
  const checkSlugAvailability = useCallback(async (slugToCheck: string) => {
    if (!slugToCheck || slugToCheck.length < 3) {
      setIsSlugAvailable(null);
      return;
    }

    // Check reserved slugs
    if (RESERVED_SLUGS.includes(slugToCheck.toLowerCase())) {
      setIsSlugAvailable(false);
      return;
    }

    setIsCheckingSlug(true);
    try {
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", slugToCheck)
        .maybeSingle();

      if (error) {
        console.error("Slug check error:", error);
        setIsSlugAvailable(null);
        return;
      }

      // If we're editing an existing store, the same slug is available
      if (existingStore?.slug === slugToCheck) {
        setIsSlugAvailable(true);
      } else {
        setIsSlugAvailable(data === null);
      }
    } catch (err) {
      console.error("Slug check error:", err);
      setIsSlugAvailable(null);
    } finally {
      setIsCheckingSlug(false);
    }
  }, [existingStore?.slug]);

  const handleLogoUpload = (file: File) => {
    setLogoFile(file);
    setLogoUrl(URL.createObjectURL(file));
  };

  const handleGenerateLogo = async () => {
    if (!storeName.trim()) {
      toast({
        variant: "destructive",
        title: "Store name required",
        description: "Please enter a store name first.",
      });
      return;
    }

    setIsGeneratingLogo(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-logo", {
        body: { storeName, primaryColor },
      });

      if (error) throw error;

      if (data?.logoUrl) {
        setLogoUrl(data.logoUrl);
        setLogoFile(null); // Clear any uploaded file since we're using generated
        toast({
          title: "Logo generated!",
          description: "Your AI-generated logo is ready.",
        });
      } else {
        throw new Error("No logo generated");
      }
    } catch (error: any) {
      console.error("Logo generation error:", error);
      toast({
        variant: "destructive",
        title: "Logo generation failed",
        description: error.message || "Could not generate logo. Please try again or upload one.",
      });
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleStoreUpdate = (data: { 
    storeName?: string; 
    tagline?: string; 
    logoUrl?: string | null; 
    primaryColor?: string;
    slug?: string;
    whatsappNumber?: string;
    usePlatformPayments?: boolean;
  }) => {
    if (data.storeName !== undefined) setStoreName(data.storeName);
    if (data.tagline !== undefined) setTagline(data.tagline);
    if (data.logoUrl !== undefined) {
      setLogoUrl(data.logoUrl);
      if (data.logoUrl === null) setLogoFile(null);
    }
    if (data.primaryColor !== undefined) setPrimaryColor(data.primaryColor);
    if (data.slug !== undefined) setSlug(data.slug);
    if (data.whatsappNumber !== undefined) setWhatsappNumber(data.whatsappNumber);
    if (data.usePlatformPayments !== undefined) setUsePlatformPayments(data.usePlatformPayments);
  };

  const generateDescription = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.name.trim()) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isGenerating: true } : p))
    );

    try {
      const { data, error } = await supabase.functions.invoke("ai-generate-product-content", {
        body: {
          products: [{ name: product.name, price: parseFloat(product.price) || undefined }],
          storeContext: { storeName, tagline },
        },
      });

      if (error) throw error;

      const generatedProduct = data?.products?.[0];
      if (generatedProduct?.description) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, description: generatedProduct.description, isGenerating: false }
              : p
          )
        );
      }
    } catch (error) {
      console.error("Failed to generate description:", error);
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "Could not generate description. Please try again.",
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isGenerating: false } : p))
      );
    }
  };

  const generateAllDescriptions = async () => {
    const productsToGenerate = products.filter((p) => p.name.trim() && !p.description.trim());
    if (productsToGenerate.length === 0) return;

    setIsGeneratingAll(true);
    setProducts((prev) =>
      prev.map((p) =>
        productsToGenerate.some((pg) => pg.id === p.id) ? { ...p, isGenerating: true } : p
      )
    );

    try {
      const { data, error } = await supabase.functions.invoke("ai-generate-product-content", {
        body: {
          products: productsToGenerate.map((p) => ({
            name: p.name,
            price: parseFloat(p.price) || undefined,
          })),
          storeContext: { storeName, tagline },
        },
      });

      if (error) throw error;

      const generatedProducts = data?.products || [];
      setProducts((prev) =>
        prev.map((p) => {
          const generated = generatedProducts.find(
            (g: { name: string; description: string }) =>
              g.name.toLowerCase() === p.name.toLowerCase()
          );
          if (generated?.description) {
            return { ...p, description: generated.description, isGenerating: false };
          }
          return { ...p, isGenerating: false };
        })
      );

      toast({
        title: "Descriptions generated!",
        description: `Created ${generatedProducts.length} product descriptions.`,
      });
    } catch (error) {
      console.error("Failed to generate descriptions:", error);
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "Could not generate descriptions. Please try again.",
      });
      setProducts((prev) => prev.map((p) => ({ ...p, isGenerating: false })));
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const uploadImage = async (file: File, bucket: string, path: string): Promise<string | null> => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      upsert: true,
    });

    if (error) {
      console.error("Upload error:", error);
      return null;
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  // Convert base64 data URL to File for upload
  const base64ToFile = async (dataUrl: string, filename: string): Promise<File | null> => {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      return new File([blob], filename, { type: blob.type || "image/png" });
    } catch (e) {
      console.error("Base64 conversion error:", e);
      return null;
    }
  };

  const handleLaunch = async () => {
    if (!storeName.trim()) {
      toast({
        variant: "destructive",
        title: "Store name required",
        description: "Please enter a name for your store.",
      });
      setStep(0);
      return;
    }

    if (!slug || slug.length < 3) {
      toast({
        variant: "destructive",
        title: "Store URL required",
        description: "Please enter a valid store URL (at least 3 characters).",
      });
      setStep(0);
      return;
    }

    if (isSlugAvailable === false) {
      toast({
        variant: "destructive",
        title: "URL not available",
        description: "Please choose a different store URL.",
      });
      setStep(0);
      return;
    }

    const validProducts = products.filter((p) => p.name.trim() && p.price);
    if (validProducts.length === 0) {
      toast({
        variant: "destructive",
        title: "Add at least one product",
        description: "Please add at least one product with a name and price.",
      });
      setStep(1);
      return;
    }

    setIsLaunching(true);

    try {
      // Use getSession for more reliable auth check
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) {
        toast({
          variant: "destructive",
          title: "Not authenticated",
          description: "Please sign in to create a store.",
        });
        return;
      }

      // Use the user-selected slug
      const finalSlug = slug;

      // Upload logo if provided (file or base64)
      let finalLogoUrl = logoUrl;
      if (logoFile) {
        finalLogoUrl = await uploadImage(
          logoFile,
          "product-images",
          `logos/${user.id}/${Date.now()}-${logoFile.name}`
        );
      } else if (logoUrl && logoUrl.startsWith("data:")) {
        // It's a base64 AI-generated logo, convert and upload
        const logoFileFromBase64 = await base64ToFile(logoUrl, `logo-${Date.now()}.png`);
        if (logoFileFromBase64) {
          finalLogoUrl = await uploadImage(
            logoFileFromBase64,
            "product-images",
            `logos/${user.id}/${Date.now()}-generated-logo.png`
          );
        }
      }

      // Create or update store
      let storeId = existingStore?.id;
      if (existingStore?.id) {
        const { error } = await supabase
          .from("stores")
          .update({
            name: storeName,
            slug: finalSlug,
            tagline,
            logo_url: finalLogoUrl,
            primary_color: primaryColor,
            onboarding_completed: true,
            is_published: true,
            use_platform_payments: usePlatformPayments,
            theme_config: {
              sections: [
                { id: "1", type: "hero", label: "Hero Banner", content: { title: storeName, subtitle: tagline || "Welcome to our store", buttonText: "Shop Now" } },
                { id: "2", type: "products", label: "Featured Products" },
                { id: "3", type: "trust-badges", label: "Trust Badges" },
              ],
              theme: { primaryColor, fontFamily: "Inter", borderRadius: "8px" },
            },
          })
          .eq("id", existingStore.id);
        if (error) {
          console.error("Store update error:", error);
          throw new Error(error.message);
        }
      } else {
        const { data: newStore, error } = await supabase
          .from("stores")
          .insert({
            user_id: user.id,
            name: storeName,
            slug: finalSlug,
            tagline,
            logo_url: finalLogoUrl,
            primary_color: primaryColor,
            onboarding_completed: true,
            is_published: true,
            use_platform_payments: usePlatformPayments,
            theme_config: {
              sections: [
                { id: "1", type: "hero", label: "Hero Banner", content: { title: storeName, subtitle: tagline || "Welcome to our store", buttonText: "Shop Now" } },
                { id: "2", type: "products", label: "Featured Products" },
                { id: "3", type: "trust-badges", label: "Trust Badges" },
              ],
              theme: { primaryColor, fontFamily: "Inter", borderRadius: "8px" },
            },
          })
          .select()
          .single();
        if (error) {
          console.error("Store insert error:", error);
          throw new Error(error.message);
        }
        storeId = newStore.id;
      }

      if (!storeId) throw new Error("Failed to create store");

      // If editing existing store, delete ALL old products first to start fresh
      if (existingStore?.id) {
        const { error: deleteError } = await supabase
          .from("products")
          .delete()
          .eq("store_id", storeId);
        
        if (deleteError) {
          console.error("Failed to clear old products:", deleteError);
        }
      }

      // Upload product images and create products
      for (const product of validProducts) {
        let imageUrls: string[] = [];
        if (product.imageFile) {
          // New file uploaded - upload it
          const uploadedUrl = await uploadImage(
            product.imageFile,
            "product-images",
            `products/${storeId}/${Date.now()}-${product.imageFile.name}`
          );
          if (uploadedUrl) imageUrls = [uploadedUrl];
        } else if (product.existingImageUrl) {
          // Use existing image URL from database
          imageUrls = [product.existingImageUrl];
        }

        const { error: productError } = await supabase.from("products").insert({
          store_id: storeId,
          name: product.name,
          description: product.description || null,
          price: parseFloat(product.price),
          images: imageUrls.length > 0 ? imageUrls : null,
          is_active: true,
          inventory_quantity: 100,
        });
        
        if (productError) {
          console.error("Product insert error:", productError);
        }
      }

      // Save WhatsApp number to user_settings
      if (whatsappNumber.trim()) {
        const { data: existingSettings } = await supabase
          .from("user_settings")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (existingSettings) {
          await supabase
            .from("user_settings")
            .update({ whatsapp_phone_number: whatsappNumber.trim() })
            .eq("user_id", user.id);
        } else {
          await supabase
            .from("user_settings")
            .insert({ user_id: user.id, whatsapp_phone_number: whatsappNumber.trim() });
        }
      }

      // Award GLL points for store going live (only for new stores)
      if (!existingStore && !hasCompletedAction('store_live')) {
        try {
          const onboardingResult = await awardPoints('onboarding', storeId, { store_name: storeName });
          const storeLiveResult = await awardPoints('store_live', storeId, { store_name: storeName });
          const totalPoints = (onboardingResult.points_earned || 0) + (storeLiveResult.points_earned || 0);
          if (totalPoints > 0) {
            toast({
              title: `🚀 Store launched! +${totalPoints} GLL`,
              description: `Your store is live at /${finalSlug}`,
            });
          } else {
            toast({
              title: "🚀 Store launched!",
              description: `Your store is live at /${finalSlug}`,
            });
          }
        } catch (e) {
          toast({
            title: "🚀 Store launched!",
            description: `Your store is live at /${finalSlug}`,
          });
        }
      } else {
        toast({
          title: "🚀 Store launched!",
          description: `Your store is live at /${finalSlug}`,
        });
      }

      onOpenChange(false);
      onComplete();
      // Navigate to store preview so user can see their AI-generated store
      navigate(`/${finalSlug}?preview=true`);
    } catch (error: any) {
      console.error("Launch error:", error);
      toast({
        variant: "destructive",
        title: "Launch failed",
        description: error.message || "Could not create your store. Please try again.",
      });
    } finally {
      setIsLaunching(false);
    }
  };

  const canProceed = () => {
    if (step === 0) {
      return storeName.trim().length > 0 && slug.length >= 3 && isSlugAvailable === true && whatsappNumber.trim().length >= 10;
    }
    if (step === 1) return products.some((p) => p.name.trim() && p.price);
    return true;
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <StoreBasicsStep
            storeName={storeName}
            tagline={tagline}
            logoUrl={logoUrl}
            primaryColor={primaryColor}
            slug={slug}
            whatsappNumber={whatsappNumber}
            usePlatformPayments={usePlatformPayments}
            isSlugAvailable={isSlugAvailable}
            isCheckingSlug={isCheckingSlug}
            isGeneratingLogo={isGeneratingLogo}
            onUpdate={handleStoreUpdate}
            onLogoUpload={handleLogoUpload}
            onCheckSlug={checkSlugAvailability}
            onGenerateLogo={handleGenerateLogo}
          />
        );
      case 1:
        return (
          <ProductCatalogStep
            products={products}
            onProductsChange={setProducts}
            onGenerateDescription={generateDescription}
            onGenerateAllDescriptions={generateAllDescriptions}
            isGeneratingAll={isGeneratingAll}
          />
        );
      case 2:
        return (
          <PreviewLaunchStep
            storeName={storeName}
            tagline={tagline}
            logoUrl={logoUrl}
            primaryColor={primaryColor}
            products={products}
          />
        );
      default:
        return null;
    }
  };

  const handleGoToDashboard = () => {
    onOpenChange(false);
    navigate('/dashboard');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-hidden flex flex-col mx-4 rounded-xl safe-area-inset-x">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              AI Store Rollup
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoToDashboard}
              className="text-muted-foreground hover:text-foreground -mr-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Dashboard
            </Button>
          </div>
        </DialogHeader>

        {/* Progress */}
        <div className="space-y-2 flex-shrink-0 px-1">
          <div className="flex justify-between text-sm text-muted-foreground">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={i === step ? "text-primary font-medium" : ""}
              >
                {s}
              </span>
            ))}
          </div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-2" />
        </div>

        {/* Step Content - Scrollable */}
        <div className="flex-1 overflow-y-auto py-4 min-h-0 overscroll-contain -mx-2 px-2">
          {renderStep()}
        </div>

        {/* Navigation - Fixed at bottom */}
        <div className="flex justify-between pt-4 border-t border-border flex-shrink-0 safe-area-inset-bottom gap-3">
          <Button
            variant="outline"
            onClick={step === 0 ? handleGoToDashboard : () => setStep((s) => s - 1)}
            className="min-h-[44px] flex-1 sm:flex-none active:scale-[0.98] transition-transform"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {step === 0 ? 'Exit' : 'Back'}
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="min-h-[44px] flex-1 sm:flex-none active:scale-[0.98] transition-transform"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              variant="hero"
              onClick={handleLaunch}
              disabled={isLaunching || !canProceed()}
              className="min-h-[44px] flex-1 sm:flex-none active:scale-[0.98] transition-transform"
            >
              {isLaunching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Launching...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 mr-2" />
                  Launch My Store
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
