import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CheckCircle, Truck, Package, MapPin } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const DELIVERY_PARTNERS = [
  { id: "shiprocket", label: "Shiprocket", logo: "🚀" },
  { id: "delhivery", label: "Delhivery", logo: "📦" },
  { id: "bluedart", label: "Blue Dart", logo: "🔵" },
  { id: "dtdc", label: "DTDC", logo: "📮" },
  { id: "ecom", label: "Ecom Express", logo: "⚡" },
  { id: "xpressbees", label: "Xpressbees", logo: "🐝" },
];

const DELIVERY_ZONES = [
  { id: "local", label: "Local (Same City)", description: "Within your city" },
  { id: "regional", label: "Regional", description: "Nearby states" },
  { id: "national", label: "Pan India", description: "All across India" },
  { id: "international", label: "International", description: "Global shipping" },
];

export function DeliveryStep({ data, updateData }: Props) {
  const togglePartner = (partnerId: string) => {
    const current = data.deliveryPartners || [];
    if (current.includes(partnerId)) {
      updateData({ deliveryPartners: current.filter((p) => p !== partnerId) });
    } else {
      updateData({ deliveryPartners: [...current, partnerId] });
    }
  };

  const toggleZone = (zoneId: string) => {
    const current = data.deliveryZones || [];
    if (current.includes(zoneId)) {
      updateData({ deliveryZones: current.filter((z) => z !== zoneId) });
    } else {
      updateData({ deliveryZones: [...current, zoneId] });
    }
  };

  return (
    <Card className="p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Configure delivery options
          </h2>
          <p className="text-muted-foreground">
            Set up how you'll deliver products to customers
          </p>
        </div>

        {/* Self Delivery Toggle */}
        <div className="p-4 bg-muted/50 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <Label className="text-foreground font-medium">
                  Self Delivery
                </Label>
                <p className="text-xs text-muted-foreground">
                  Handle deliveries yourself
                </p>
              </div>
            </div>
            <Switch
              checked={data.selfDelivery}
              onCheckedChange={(checked) =>
                updateData({ selfDelivery: checked })
              }
            />
          </div>
        </div>

        {/* Delivery Partners */}
        <div>
          <Label className="text-foreground mb-3 block">
            Third-party Delivery Partners
          </Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {DELIVERY_PARTNERS.map((partner) => {
              const isSelected = (data.deliveryPartners || []).includes(
                partner.id
              );
              return (
                <button
                  key={partner.id}
                  onClick={() => togglePartner(partner.id)}
                  className={cn(
                    "p-3 rounded-lg border-2 flex items-center gap-3 transition-all",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  )}
                >
                  <span className="text-xl">{partner.logo}</span>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isSelected ? "text-primary" : "text-foreground"
                    )}
                  >
                    {partner.label}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-primary ml-auto" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Delivery Zones */}
        <div>
          <Label className="text-foreground mb-3 block">
            <MapPin className="w-4 h-4 inline mr-2" />
            Where do you deliver?
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {DELIVERY_ZONES.map((zone) => {
              const isSelected = (data.deliveryZones || []).includes(zone.id);
              return (
                <button
                  key={zone.id}
                  onClick={() => toggleZone(zone.id)}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  )}
                >
                  <p
                    className={cn(
                      "font-medium text-sm",
                      isSelected ? "text-primary" : "text-foreground"
                    )}
                  >
                    {zone.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {zone.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pickup Address */}
        <div className="pt-4 border-t border-border">
          <Label className="text-foreground mb-2 block">
            Pickup Address
          </Label>
          <Input
            placeholder="Enter your warehouse/store address"
            className="mb-2"
          />
          <p className="text-xs text-muted-foreground">
            This is where delivery partners will pick up orders from
          </p>
        </div>
      </div>
    </Card>
  );
}
