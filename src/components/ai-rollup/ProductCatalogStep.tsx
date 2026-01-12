import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Sparkles, Upload, Loader2, Image as ImageIcon } from "lucide-react";

export interface ProductRow {
  id: string;
  name: string;
  description: string;
  price: string;
  imageFile: File | null;
  imagePreview: string | null;
  existingImageUrl?: string | null; // For existing products loaded from DB
  isGenerating?: boolean;
}

interface ProductCatalogStepProps {
  products: ProductRow[];
  onProductsChange: (products: ProductRow[]) => void;
  onGenerateDescription: (productId: string) => Promise<void>;
  onGenerateAllDescriptions: () => Promise<void>;
  isGeneratingAll: boolean;
}

export function ProductCatalogStep({
  products,
  onProductsChange,
  onGenerateDescription,
  onGenerateAllDescriptions,
  isGeneratingAll,
}: ProductCatalogStepProps) {
  const addProduct = () => {
    onProductsChange([
      ...products,
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        price: "",
        imageFile: null,
        imagePreview: null,
      },
    ]);
  };

  const removeProduct = (id: string) => {
    if (products.length > 1) {
      onProductsChange(products.filter((p) => p.id !== id));
    }
  };

  const updateProduct = (id: string, updates: Partial<ProductRow>) => {
    onProductsChange(
      products.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const handleImageChange = (id: string, file: File) => {
    const preview = URL.createObjectURL(file);
    updateProduct(id, { imageFile: file, imagePreview: preview });
  };

  const productsNeedingDescriptions = products.filter(
    (p) => p.name.trim() && !p.description.trim()
  );

  return (
    <div className="space-y-5 pb-2">
      <div className="text-center mb-6">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
          <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Add your products</h2>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
          Just add names and prices - AI will write compelling descriptions for you
        </p>
      </div>

      {/* Generate All Button */}
      {productsNeedingDescriptions.length > 0 && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-medium text-foreground text-sm sm:text-base">
                {productsNeedingDescriptions.length} product{productsNeedingDescriptions.length > 1 ? 's' : ''} need descriptions
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Let AI generate rich, compelling descriptions for all of them
              </p>
            </div>
            <Button
              onClick={onGenerateAllDescriptions}
              disabled={isGeneratingAll}
              variant="hero"
              className="min-h-[44px] w-full sm:w-auto active:scale-[0.98] transition-transform"
            >
              {isGeneratingAll ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate All
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="space-y-4">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="bg-card border border-border rounded-xl p-3 sm:p-4 space-y-3 sm:space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Product {index + 1}
              </span>
              {products.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeProduct(product.id)}
                  className="text-destructive hover:text-destructive min-h-[44px] min-w-[44px] active:scale-[0.95]"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr] md:grid-cols-[1fr_1fr_120px] gap-3 sm:gap-4">
              {/* Name */}
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input
                  placeholder="e.g., Handwoven Silk Scarf"
                  value={product.name}
                  onChange={(e) => updateProduct(product.id, { name: e.target.value })}
                  className="min-h-[44px]"
                />
              </div>

              {/* Price - Show before image on mobile */}
              <div className="space-y-2 order-2 sm:order-3 md:order-3">
                <Label>Price *</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder="99"
                  value={product.price}
                  onChange={(e) => updateProduct(product.id, { price: e.target.value })}
                  min="0"
                  step="0.01"
                  className="min-h-[44px]"
                />
              </div>

              {/* Image */}
              <div className="space-y-2 order-3 sm:order-2 md:order-2">
                <Label>Image</Label>
                {(product.imagePreview || product.existingImageUrl) ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={product.imagePreview || product.existingImageUrl || ''}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-border flex-shrink-0"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => updateProduct(product.id, { imageFile: null, imagePreview: null, existingImageUrl: null })}
                      className="min-h-[44px] active:scale-[0.98]"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageChange(product.id, file);
                      }}
                      className="hidden"
                      id={`image-${product.id}`}
                    />
                    <Button variant="outline" size="sm" asChild className="w-full min-h-[44px] active:scale-[0.98] transition-transform">
                      <label htmlFor={`image-${product.id}`} className="cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </label>
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <Label>Description</Label>
                {product.name.trim() && !product.description.trim() && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onGenerateDescription(product.id)}
                    disabled={product.isGenerating}
                    className="text-primary min-h-[44px] w-full sm:w-auto active:scale-[0.98] transition-transform"
                  >
                    {product.isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-1" />
                        Generate with AI
                      </>
                    )}
                  </Button>
                )}
              </div>
              <Textarea
                placeholder="AI will generate a rich description, or write your own..."
                value={product.description}
                onChange={(e) => updateProduct(product.id, { description: e.target.value })}
                rows={3}
                className={`min-h-[80px] ${product.isGenerating ? "animate-pulse" : ""}`}
              />
              {product.description && (
                <p className="text-xs text-muted-foreground">
                  {product.description.split(' ').length} words
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Button */}
      <Button
        variant="outline"
        onClick={addProduct}
        className="w-full border-dashed min-h-[48px] active:scale-[0.98] transition-transform"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Another Product
      </Button>
    </div>
  );
}
