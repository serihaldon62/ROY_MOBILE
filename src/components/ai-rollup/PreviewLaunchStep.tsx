import { Rocket, Store, Package, CheckCircle2 } from "lucide-react";
import { ProductRow } from "./ProductCatalogStep";

interface PreviewLaunchStepProps {
  storeName: string;
  tagline: string;
  logoUrl: string | null;
  primaryColor: string;
  products: ProductRow[];
}

export function PreviewLaunchStep({
  storeName,
  tagline,
  logoUrl,
  primaryColor,
  products,
}: PreviewLaunchStepProps) {
  const validProducts = products.filter((p) => p.name.trim() && p.price);

  return (
    <div className="space-y-5 pb-2">
      <div className="text-center mb-6">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
          <Rocket className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Ready to launch!</h2>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
          Review your store and products before going live
        </p>
      </div>

      {/* Store Preview Card */}
      <div
        className="rounded-2xl border-2 overflow-hidden"
        style={{ borderColor: primaryColor }}
      >
        {/* Header Preview */}
        <div
          className="p-4 sm:p-6 text-white"
          style={{ backgroundColor: primaryColor }}
        >
          <div className="flex items-center gap-3 sm:gap-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={storeName}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl object-contain bg-white/20 p-1.5 sm:p-2 flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Store className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-lg sm:text-2xl font-bold truncate">{storeName || "Your Store"}</h3>
              <p className="opacity-90 text-sm sm:text-base truncate">{tagline || "Your amazing tagline"}</p>
            </div>
          </div>
        </div>

        {/* Products Preview */}
        <div className="p-4 sm:p-6 bg-card">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <Package className="w-5 h-5 text-muted-foreground" />
            <span className="font-medium text-foreground text-sm sm:text-base">
              {validProducts.length} Product{validProducts.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
            {validProducts.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="bg-secondary/50 rounded-xl p-2 sm:p-4 border border-border"
              >
                {product.imagePreview ? (
                  <img
                    src={product.imagePreview}
                    alt={product.name}
                    className="w-full h-20 sm:h-32 object-cover rounded-lg mb-2 sm:mb-3"
                  />
                ) : (
                  <div className="w-full h-20 sm:h-32 bg-muted rounded-lg mb-2 sm:mb-3 flex items-center justify-center">
                    <Package className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                  </div>
                )}
                <h4 className="font-medium text-foreground truncate text-xs sm:text-base">{product.name}</h4>
                <p className="text-primary font-bold text-sm sm:text-base">${parseFloat(product.price).toFixed(2)}</p>
                {product.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 hidden sm:block">
                    {product.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          {validProducts.length > 6 && (
            <p className="text-xs sm:text-sm text-muted-foreground text-center mt-3 sm:mt-4">
              +{validProducts.length - 6} more products
            </p>
          )}
        </div>
      </div>

      {/* Checklist */}
      <div className="bg-secondary/30 rounded-xl p-4 sm:p-6">
        <h4 className="font-medium text-foreground mb-3 sm:mb-4 text-sm sm:text-base">What's included:</h4>
        <ul className="space-y-2 sm:space-y-3">
          <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            <span className="text-foreground">Beautiful, responsive storefront</span>
          </li>
          <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            <span className="text-foreground">AI-generated product descriptions</span>
          </li>
          <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            <span className="text-foreground">SEO-optimized pages</span>
          </li>
          <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            <span className="text-foreground">Mobile-friendly design</span>
          </li>
          <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            <span className="text-foreground">Shareable store link</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
