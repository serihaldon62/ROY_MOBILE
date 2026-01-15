import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { AuthDialog } from "@/components/onboarding/AuthDialog";
import { StoreBasicsStep } from "@/components/ai-rollup/StoreBasicsStep";
import { ProductCatalogStep, ProductRow } from "@/components/ai-rollup/ProductCatalogStep";
import { PreviewLaunchStep } from "@/components/ai-rollup/PreviewLaunchStep";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Loader2, Rocket, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STEPS = ["Store Basics", "Products", "Launch"];

const RESERVED_SLUGS = [
  'auth', 'dashboard', 'builder', 'products', 'settings', 'orders',
  'onboarding', 'analytics', 'ledger', 'store', 'api', 'admin',
  'login', 'signup', 'register', 'checkout', 'cart', 'account',
  'profile', 'help', 'support', 'about', 'contact', 'terms',
  'privacy', 'blog', 'pricing', 'features', 'shop', 'create-store'
];

const CreateStore = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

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

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);
      setAuthChecked(true);
      
      // If user already has a store, redirect to dashboard
      if (user) {
        const { data: store } = await supabase
          .from('stores')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (store) {
          navigate('/dashboard');
          return;
        }
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkSlugAvailability = async (slugToCheck: string) => {
    if (!slugToCheck || slugToCheck.length < 3) {
      setIsSlugAvailable(null);
      return;
    }

    if (RESERVED_SLUGS.includes(slugToCheck.toLowerCase())) {
      setIsSlugAvailable(false);
      return;
    }

    setIsCheckingSlug(true);
    try {
      const { data } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", slugToCheck)
        .maybeSingle();

      setIsSlugAvailable(data === null);
    } catch (err) {
      console.error("Slug check error:", err);
      setIsSlugAvailable(null);
    } finally {
      setIsCheckingSlug(false);
    }
  };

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
        setLogoFile(null);
        toast({
          title: "Logo generated!",
          description: "Your AI-generated logo is ready.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Logo generation failed",
        description: error.message || "Could not generate logo.",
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
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "Could not generate description.",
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
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "Could not generate descriptions.",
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

    if (error) return null;
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return urlData.publicUrl;
  };

  const base64ToFile = async (dataUrl: string, filename: string): Promise<File | null> => {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      return new File([blob], filename, { type: blob.type || "image/png" });
    } catch {
      return null;
    }
  };

  const handleLaunch = async () => {
    // Check auth first
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }

    await createStore();
  };

  const createStore = async () => {
    if (!storeName.trim()) {
      toast({ variant: "destructive", title: "Store name required" });
      setStep(0);
      return;
    }

    if (!slug || slug.length < 3 || isSlugAvailable === false) {
      toast({ variant: "destructive", title: "Valid store URL required" });
      setStep(0);
      return;
    }

    const validProducts = products.filter((p) => p.name.trim() && p.price);
    if (validProducts.length === 0) {
      toast({ variant: "destructive", title: "Add at least one product" });
      setStep(1);
      return;
    }

    setIsLaunching(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) {
        setShowAuthDialog(true);
        setIsLaunching(false);
        return;
      }

      // Upload logo
      let finalLogoUrl = logoUrl;
      if (logoFile) {
        finalLogoUrl = await uploadImage(
          logoFile,
          "product-images",
          `logos/${user.id}/${Date.now()}-${logoFile.name}`
        );
      } else if (logoUrl && logoUrl.startsWith("data:")) {
        const logoFileFromBase64 = await base64ToFile(logoUrl, `logo-${Date.now()}.png`);
        if (logoFileFromBase64) {
          finalLogoUrl = await uploadImage(
            logoFileFromBase64,
            "product-images",
            `logos/${user.id}/${Date.now()}-generated-logo.png`
          );
        }
      }

      // Create store
      const { data: newStore, error } = await supabase
        .from("stores")
        .insert({
          user_id: user.id,
          name: storeName,
          slug,
          tagline,
          logo_url: finalLogoUrl,
          primary_color: primaryColor,
          onboarding_completed: false, // Mark as not fully onboarded
          ai_setup_completed: true,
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

      if (error) throw new Error(error.message);

      // Save WhatsApp number
      if (whatsappNumber) {
        await supabase
          .from("user_settings")
          .upsert({
            user_id: user.id,
            whatsapp_phone_number: whatsappNumber,
          }, { onConflict: "user_id" });
      }

      // Upload product images and insert products
      for (const product of validProducts) {
        let imageUrl: string | null = null;
        if (product.imageFile) {
          imageUrl = await uploadImage(
            product.imageFile,
            "product-images",
            `${newStore.id}/${crypto.randomUUID()}-${product.imageFile.name}`
          );
        }

        await supabase.from("products").insert({
          store_id: newStore.id,
          name: product.name,
          description: product.description || null,
          price: parseFloat(product.price) || 0,
          images: imageUrl ? [imageUrl] : null,
          inventory_quantity: 10,
          is_active: true,
        });
      }

      toast({
        title: "Store Created! 🎉",
        description: "Your AI-powered store is now live.",
      });

      navigate("/dashboard");
    } catch (error: any) {
      console.error("Store creation error:", error);
      toast({
        variant: "destructive",
        title: "Failed to create store",
        description: error.message,
      });
    } finally {
      setIsLaunching(false);
    }
  };

  const handleAuthSuccess = async () => {
    setShowAuthDialog(false);
    await createStore();
  };

  const canProceed = () => {
    if (step === 0) {
      return storeName.trim() && slug.length >= 3 && isSlugAvailable === true && whatsappNumber.trim();
    }
    if (step === 1) {
      return products.some((p) => p.name.trim() && p.price);
    }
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
            onGenerateLogo={handleGenerateLogo}
            onCheckSlug={checkSlugAvailability}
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

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Create Your AI Store | QuickStore.AI</title>
        <meta
          name="description"
          content="Launch your online store in seconds with AI-powered setup. Add products and let AI handle the rest."
        />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(isAuthenticated ? '/dashboard' : '/')}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {isAuthenticated ? 'Dashboard' : 'Home'}
              </Button>
              
              {isAuthenticated && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="hidden sm:inline">Signed in</span>
                </div>
              )}
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold text-foreground">Create Your AI Store</h1>
              </div>
              <p className="text-muted-foreground">Launch in seconds. AI handles the heavy lifting.</p>
            </div>
          </div>

          {/* Progress */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-2">
              {STEPS.map((stepName, index) => (
                <div
                  key={stepName}
                  className={`flex items-center gap-2 text-sm font-medium ${
                    index <= step ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                      index < step
                        ? "bg-primary text-primary-foreground"
                        : index === step
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span className="hidden sm:inline">{stepName}</span>
                </div>
              ))}
            </div>
            <Progress value={((step + 1) / STEPS.length) * 100} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-card rounded-xl border border-border p-6 mb-6">
              {renderStep()}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => step > 0 ? setStep(step - 1) : navigate(isAuthenticated ? "/dashboard" : "/")}
                disabled={isLaunching}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {step === 0 ? (isAuthenticated ? "Dashboard" : "Back") : "Back"}
              </Button>

              {step < STEPS.length - 1 ? (
                <Button
                  variant="hero"
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  variant="hero"
                  onClick={handleLaunch}
                  disabled={isLaunching || !canProceed()}
                  className="min-w-[160px]"
                >
                  {isLaunching ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Launching...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4 mr-2" />
                      Launch Store
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
};

export default CreateStore;
