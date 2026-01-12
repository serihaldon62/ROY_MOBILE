import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Truck, 
  Package, 
  User, 
  Building2, 
  ChevronRight,
  CheckCircle2,
  Circle,
  ArrowRight,
  X
} from "lucide-react";

interface ShippingWorkflowGuideProps {
  onClose: () => void;
}

export const ShippingWorkflowGuide = ({ onClose }: ShippingWorkflowGuideProps) => {
  const [selectedMethod, setSelectedMethod] = useState<'self' | 'partner' | null>(null);

  const selfShipSteps = [
    { step: 1, title: "Order Received", desc: "Customer places order and payment is confirmed" },
    { step: 2, title: "Pack the Order", desc: "Prepare items and pack securely for shipping" },
    { step: 3, title: "Self Delivery", desc: "Deliver personally or use your own courier" },
    { step: 4, title: "Mark Delivered", desc: "Update order status when customer receives it" },
  ];

  const partnerShipSteps = [
    { step: 1, title: "Order Received", desc: "Customer places order and payment is confirmed" },
    { step: 2, title: "Pack & Label", desc: "Pack items and generate shipping label" },
    { step: 3, title: "Schedule Pickup", desc: "Request pickup from shipping partner" },
    { step: 4, title: "Track & Notify", desc: "Monitor shipment and update customer" },
  ];

  const shippingPartners = [
    { name: "Delhivery", logo: "🚚", features: ["COD Support", "Pan-India", "API Integration"] },
    { name: "BlueDart", logo: "📦", features: ["Express Delivery", "Real-time Tracking", "Insurance"] },
    { name: "Shiprocket", logo: "🚀", features: ["Multi-carrier", "Auto-select best rate", "Returns"] },
    { name: "DTDC", logo: "📮", features: ["Economy Options", "Remote Areas", "Bulk Shipping"] },
  ];

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            <Truck className="w-5 h-5 text-primary" />
            Shipping Workflow Guide
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Choose how you want to fulfill your orders
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Method Selection */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setSelectedMethod('self')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              selectedMethod === 'self' 
                ? 'border-primary bg-primary/10' 
                : 'border-border hover:border-primary/50'
            }`}
          >
            <User className="w-6 h-6 text-primary mb-2" />
            <h3 className="font-semibold text-foreground">Self-Ship</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Deliver orders yourself or use local couriers
            </p>
          </button>
          
          <button
            onClick={() => setSelectedMethod('partner')}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              selectedMethod === 'partner' 
                ? 'border-primary bg-primary/10' 
                : 'border-border hover:border-primary/50'
            }`}
          >
            <Building2 className="w-6 h-6 text-primary mb-2" />
            <h3 className="font-semibold text-foreground">Shipping Partner</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Integrate with Delhivery, BlueDart, etc.
            </p>
          </button>
        </div>

        {/* Workflow Steps */}
        {selectedMethod && (
          <div className="bg-background/50 rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-sm text-foreground flex items-center gap-2">
              <Package className="w-4 h-4" />
              {selectedMethod === 'self' ? 'Self-Ship Workflow' : 'Partner Integration Workflow'}
            </h4>
            <div className="space-y-2">
              {(selectedMethod === 'self' ? selfShipSteps : partnerShipSteps).map((step, idx) => (
                <div key={step.step} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                      {step.step}
                    </div>
                    {idx < 3 && <div className="w-0.5 h-8 bg-primary/20 mt-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="font-medium text-sm text-foreground">{step.title}</p>
                    <p className="text-xs text-muted-foreground">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shipping Partners */}
        {selectedMethod === 'partner' && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm text-foreground">Available Partners</h4>
            <div className="grid grid-cols-2 gap-2">
              {shippingPartners.map((partner) => (
                <div 
                  key={partner.name}
                  className="p-3 rounded-lg border border-border bg-background/50 hover:border-primary/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{partner.logo}</span>
                    <span className="font-medium text-sm text-foreground">{partner.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {partner.features.map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-[10px] px-1.5 py-0">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center pt-2">
              Integration setup available in Settings → Shipping Partners
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
