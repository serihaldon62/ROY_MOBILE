import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useState } from "react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const NICHES = [
  { id: "handmade", label: "Handmade & Crafts", emoji: "🎨" },
  { id: "organic", label: "Organic & Natural", emoji: "🌿" },
  { id: "vintage", label: "Vintage & Antique", emoji: "🕰️" },
  { id: "luxury", label: "Luxury & Premium", emoji: "💎" },
  { id: "budget", label: "Budget Friendly", emoji: "💰" },
  { id: "eco", label: "Eco-Friendly", emoji: "♻️" },
  { id: "local", label: "Local & Regional", emoji: "📍" },
  { id: "imported", label: "Imported Goods", emoji: "🌍" },
  { id: "customizable", label: "Customizable Products", emoji: "✏️" },
  { id: "subscription", label: "Subscription Based", emoji: "📦" },
  { id: "seasonal", label: "Seasonal Items", emoji: "🎄" },
  { id: "wholesale", label: "Wholesale & Bulk", emoji: "📊" },
];

export function NicheStep({ data, updateData }: Props) {
  const [search, setSearch] = useState("");

  const filteredNiches = NICHES.filter((niche) =>
    niche.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggleNiche = (nicheId: string) => {
    const current = data.niche || [];
    if (current.includes(nicheId)) {
      updateData({ niche: current.filter((n) => n !== nicheId) });
    } else {
      updateData({ niche: [...current, nicheId] });
    }
  };

  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            What's your niche?
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Select all that apply to help customers find you
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search niches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-12 text-base"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
          {filteredNiches.map((niche) => {
            const isSelected = (data.niche || []).includes(niche.id);
            return (
              <button
                key={niche.id}
                onClick={() => toggleNiche(niche.id)}
                className={cn(
                  "p-3 md:p-3 rounded-lg border-2 text-left transition-all flex items-center gap-2 md:gap-3 min-h-[48px] active:scale-[0.98]",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/30 bg-card"
                )}
              >
                <span className="text-lg md:text-xl flex-shrink-0">{niche.emoji}</span>
                <span
                  className={cn(
                    "text-xs md:text-sm font-medium line-clamp-2",
                    isSelected ? "text-primary" : "text-foreground"
                  )}
                >
                  {niche.label}
                </span>
              </button>
            );
          })}
        </div>

        {data.niche && data.niche.length > 0 && (
          <div className="p-3 md:p-4 bg-primary/5 rounded-lg">
            <p className="text-xs md:text-sm text-muted-foreground mb-2">Selected niches:</p>
            <div className="flex flex-wrap gap-2">
              {data.niche.map((nicheId) => {
                const niche = NICHES.find((n) => n.id === nicheId);
                return (
                  <span
                    key={nicheId}
                    className="px-2 md:px-3 py-1 bg-primary text-primary-foreground rounded-full text-xs md:text-sm"
                  >
                    {niche?.emoji} {niche?.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
