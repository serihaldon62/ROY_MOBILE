import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Upload,
  X,
  Star,
  Image as ImageIcon,
  Package,
  DollarSign,
  Tag,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/hooks/useWallet";
import { useSubscription } from "@/hooks/useSubscription";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";

const categories = [
  "Electronics",
  "Clothing",
  "Home & Garden",
  "Sports",
  "Beauty",
  "Toys",
  "Food",
  "Other",
];

interface ImageUpload {
  id: string;
  file?: File;
  preview: string;
  isHero: boolean;
  uploading?: boolean;
  url?: string;
}

const AddProduct = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { id: productId } = useParams<{ id: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditMode = Boolean(productId);
  const { awardPoints } = useWallet();
  const { canAddProduct, productCount, isSuperAdmin, loading: subscriptionLoading } = useSubscription();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Check product limit on mount for new products
  useEffect(() => {
    if (!isEditMode && !subscriptionLoading && !canAddProduct) {
      setShowUpgradeModal(true);
    }
  }, [isEditMode, subscriptionLoading, canAddProduct]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    compareAtPrice: "",
    procurementPrice: "",
    sku: "",
    inventoryQuantity: "0",
    category: "",
    isActive: true,
  });

  const [images, setImages] = useState<ImageUpload[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  // Fetch existing product data when in edit mode
  useEffect(() => {
    if (isEditMode && productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const { data: product, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (error) throw error;

      if (product) {
        setFormData({
          name: product.name,
          description: product.description || "",
          price: product.price.toString(),
          compareAtPrice: product.compare_at_price?.toString() || "",
          procurementPrice: product.procurement_price?.toString() || "",
          sku: product.sku || "",
          inventoryQuantity: product.inventory_quantity.toString(),
          category: product.category || "",
          isActive: product.is_active ?? true,
        });

        // Load existing images
        if (product.images && product.images.length > 0) {
          const existingImages: ImageUpload[] = product.images.map((url: string, index: number) => ({
            id: crypto.randomUUID(),
            preview: url,
            url: url,
            isHero: index === 0,
          }));
          setImages(existingImages);
        }
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading product",
        description: error.message,
      });
      navigate("/products");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: ImageUpload[] = Array.from(files).map((file, index) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      isHero: images.length === 0 && index === 0,
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      // If removed image was hero, make first remaining image the hero
      if (filtered.length > 0 && !filtered.some((img) => img.isHero)) {
        filtered[0].isHero = true;
      }
      return filtered;
    });
  };

  const setHeroImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isHero: img.id === id,
      }))
    );
  };

  const generateProductImage = async () => {
    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: "Product name required",
        description: "Please enter a product name first to generate an image.",
      });
      return;
    }

    setIsGeneratingImage(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-product-image', {
        body: { 
          productName: formData.name,
          category: formData.category || undefined,
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      if (data.imageUrl) {
        // Add AI generated image to the images list
        const newImage: ImageUpload = {
          id: crypto.randomUUID(),
          preview: data.imageUrl,
          url: data.imageUrl, // base64 data URL
          isHero: images.length === 0,
        };
        setImages((prev) => [...prev, newImage]);
        
        toast({
          title: "Image generated!",
          description: "AI has created an image for your product.",
        });
      }
    } catch (error: any) {
      console.error("Error generating image:", error);
      toast({
        variant: "destructive",
        title: "Failed to generate image",
        description: error.message || "Please try again later.",
      });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const generateProductDescription = async () => {
    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: "Product name required",
        description: "Please enter a product name first to generate a description.",
      });
      return;
    }

    setIsGeneratingDescription(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-product-description', {
        body: { 
          productName: formData.name,
          category: formData.category || undefined,
          price: formData.price || undefined,
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      if (data.description) {
        setFormData(prev => ({ ...prev, description: data.description }));
        
        toast({
          title: "Description generated!",
          description: "AI has created a description for your product.",
        });
      }
    } catch (error: any) {
      console.error("Error generating description:", error);
      toast({
        variant: "destructive",
        title: "Failed to generate description",
        description: error.message || "Please try again later.",
      });
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    // Sort so hero image is first
    const sortedImages = [...images].sort((a, b) => (b.isHero ? 1 : 0) - (a.isHero ? 1 : 0));

    for (const image of sortedImages) {
      // If image already has a URL (existing image), just use it
      if (image.url) {
        uploadedUrls.push(image.url);
        continue;
      }

      // Upload new images
      if (image.file) {
        const fileExt = image.file.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(fileName, image.file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);

        uploadedUrls.push(urlData.publicUrl);
      }
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Product name is required.",
      });
      return;
    }

    if (!formData.price || parseFloat(formData.price) < 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Valid price is required.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      // Get or create store
      let { data: store } = await supabase
        .from("stores")
        .select("id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!store) {
        const { data: newStore, error: createError } = await supabase
          .from("stores")
          .insert({
            user_id: user.id,
            name: "My Store",
            slug: `store-${user.id.slice(0, 8)}`,
          })
          .select("id")
          .single();

        if (createError) throw createError;
        store = newStore;
      }

      // Upload images (handles both new uploads and existing URLs)
      let imageUrls: string[] = [];
      if (images.length > 0) {
        imageUrls = await uploadImages();
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        compare_at_price: formData.compareAtPrice
          ? parseFloat(formData.compareAtPrice)
          : null,
        procurement_price: formData.procurementPrice
          ? parseFloat(formData.procurementPrice)
          : 0,
        sku: formData.sku.trim() || null,
        inventory_quantity: parseInt(formData.inventoryQuantity) || 0,
        category: formData.category || "uncategorized",
        is_active: formData.isActive,
        images: imageUrls,
      };

      if (isEditMode && productId) {
        // Update existing product
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", productId);

        if (error) throw error;

        toast({
          title: "Product updated!",
          description: `${formData.name} has been updated.`,
        });
      } else {
        // Create new product
        const { data: newProduct, error } = await supabase.from("products").insert({
          store_id: store.id,
          ...productData,
        }).select('id').single();

        if (error) throw error;

        // Award GLL points for adding a product
        try {
          const result = await awardPoints('product_added', newProduct?.id, { product_name: formData.name });
          if (result.success) {
            toast({
              title: `Product created! +${result.points_earned} GLL`,
              description: `${formData.name} has been added to your store.`,
            });
          } else {
            toast({
              title: "Product created!",
              description: `${formData.name} has been added to your store.`,
            });
          }
        } catch (e) {
          toast({
            title: "Product created!",
            description: `${formData.name} has been added to your store.`,
          });
        }
      }

      navigate("/products");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isEditMode ? "Error updating product" : "Error creating product",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 md:px-6 py-4 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto">
          {/* Mobile: Stack layout */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Left side - Back button and title */}
            <div className="flex items-center gap-3 min-w-0">
              <Button variant="ghost" size="icon" asChild className="flex-shrink-0 min-w-[40px] min-h-[40px]">
                <Link to="/products">
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </Button>
              <h1 className="font-display text-lg md:text-xl font-semibold text-foreground truncate">
                {isEditMode ? "Edit Product" : "Add New Product"}
              </h1>
            </div>
            
            {/* Right side - Action buttons */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none">
                <Link to="/products">Cancel</Link>
              </Button>
              <Button
                variant="hero"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 sm:flex-none min-w-[100px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    <span className="hidden sm:inline">Saving...</span>
                    <span className="sm:hidden">...</span>
                  </>
                ) : isEditMode ? (
                  <>
                    <span className="hidden sm:inline">Update Product</span>
                    <span className="sm:hidden">Update</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Save Product</span>
                    <span className="sm:hidden">Save</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images Section */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" />
              Product Images
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <p className="text-sm text-muted-foreground">
                Add up to 10 images. Click the star to set the hero image.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={generateProductImage}
                disabled={isGeneratingImage || images.length >= 10}
                className="gap-2 w-full sm:w-auto flex-shrink-0"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="sm:inline">Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>AI Generate</span>
                  </>
                )}
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    image.isHero
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border"
                  }`}
                >
                  <img
                    src={image.preview}
                    alt="Product"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between">
                      <button
                        type="button"
                        onClick={() => setHeroImage(image.id)}
                        className={`p-1.5 rounded-md transition-colors ${
                          image.isHero
                            ? "bg-primary text-primary-foreground"
                            : "bg-background/80 text-foreground hover:bg-background"
                        }`}
                        title={image.isHero ? "Hero image" : "Set as hero"}
                      >
                        <Star
                          className={`w-4 h-4 ${image.isHero ? "fill-current" : ""}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="p-1.5 rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {image.isHero && (
                    <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded">
                      Hero
                    </div>
                  )}
                </div>
              ))}

              {images.length < 10 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 bg-secondary/50 hover:bg-secondary transition-colors flex flex-col items-center justify-center gap-2"
                >
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Upload</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>

          {/* Basic Info */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Basic Information
            </h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  className="mt-1.5"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Description</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={generateProductDescription}
                    disabled={isGeneratingDescription}
                    className="gap-2 text-xs h-7"
                  >
                    {isGeneratingDescription ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3 h-3" />
                        Generate with AI
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your product..."
                  rows={4}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat.toLowerCase()}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              Pricing
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="price">Selling Price *</Label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="pl-7"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="procurementPrice">Procurement Price</Label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="procurementPrice"
                    name="procurementPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.procurementPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Cost price for profit/loss reports
                </p>
              </div>

              <div>
                <Label htmlFor="compareAtPrice">Compare at Price</Label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="compareAtPrice"
                    name="compareAtPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.compareAtPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Original price for showing discounts
                </p>
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary" />
              Inventory
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  placeholder="e.g., PROD-001"
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="inventoryQuantity">Quantity in Stock</Label>
                <Input
                  id="inventoryQuantity"
                  name="inventoryQuantity"
                  type="number"
                  min="0"
                  value={formData.inventoryQuantity}
                  onChange={handleInputChange}
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-foreground">Product Status</h2>
                <p className="text-sm text-muted-foreground">
                  Enable to make this product visible in your store
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, isActive: checked }))
                }
              />
            </div>
          </div>
        </form>
      </main>

      <UpgradeModal
        open={showUpgradeModal}
        onOpenChange={(open) => {
          setShowUpgradeModal(open);
          if (!open && !canAddProduct) {
            navigate('/products');
          }
        }}
        currentProductCount={productCount}
      />
    </div>
  );
};

export default AddProduct;
