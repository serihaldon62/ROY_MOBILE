import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Loader2, Building2, FileText, CheckCircle2 } from "lucide-react";
import { OnboardingData } from "../OnboardingWizard";
import { toast } from "sonner";

interface BusinessAddressStepProps {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

export function BusinessAddressStep({ data, updateData }: BusinessAddressStepProps) {
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationDetected, setLocationDetected] = useState(false);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        updateData({ 
          businessLatitude: latitude, 
          businessLongitude: longitude 
        });

        // Reverse geocode to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const result = await response.json();
          
          if (result && result.address) {
            const addr = result.address;
            const streetAddress = [
              addr.house_number,
              addr.road,
              addr.neighbourhood,
            ].filter(Boolean).join(", ");
            
            const city = addr.city || addr.town || addr.village || addr.municipality || "";
            const state = addr.state || "";
            const postalCode = addr.postcode || "";
            const country = addr.country || "";

            updateData({
              businessStreetAddress: streetAddress,
              businessCity: city,
              businessState: state,
              businessPostalCode: postalCode,
              businessCountry: country,
            });

            setLocationDetected(true);
            toast.success("Location detected successfully!");
          }
        } catch (error) {
          console.error("Geocoding error:", error);
          toast.error("Could not get address from location. Please enter manually.");
        }
        
        setDetectingLocation(false);
      },
      (error) => {
        console.error("Location error:", error);
        setDetectingLocation(false);
        toast.error("Could not detect location. Please enter address manually.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-primary-foreground" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Business Address</h2>
        <p className="text-muted-foreground mt-2">
          Add your business location for local discovery and invoicing
        </p>
      </div>

      {/* Location Detection */}
      <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Navigation className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">Auto-detect Location</h3>
              <p className="text-sm text-muted-foreground">Use GPS to fill your address automatically</p>
            </div>
          </div>
          <Button 
            onClick={detectLocation} 
            disabled={detectingLocation}
            variant={locationDetected ? "outline" : "default"}
            className="gap-2"
          >
            {detectingLocation ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Detecting...
              </>
            ) : locationDetected ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                Detected
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4" />
                Detect Location
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Manual Address Entry */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          <span>or enter manually</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="streetAddress">Street Address</Label>
          <Textarea
            id="streetAddress"
            placeholder="123 Main Street, Building Name, Floor/Unit"
            value={data.businessStreetAddress || ""}
            onChange={(e) => updateData({ businessStreetAddress: e.target.value })}
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              placeholder="Mumbai"
              value={data.businessCity || ""}
              onChange={(e) => updateData({ businessCity: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">State / Province</Label>
            <Input
              id="state"
              placeholder="Maharashtra"
              value={data.businessState || ""}
              onChange={(e) => updateData({ businessState: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="postalCode">Postal / ZIP Code</Label>
            <Input
              id="postalCode"
              placeholder="400001"
              value={data.businessPostalCode || ""}
              onChange={(e) => updateData({ businessPostalCode: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              placeholder="India"
              value={data.businessCountry || ""}
              onChange={(e) => updateData({ businessCountry: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Business Registration */}
      <div className="border-t pt-6 space-y-4">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-medium text-foreground">Business Registration (Optional)</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registrationNumber">Business Registration Number</Label>
          <Input
            id="registrationNumber"
            placeholder="e.g., CIN, LLPIN, or Trade License Number"
            value={data.businessRegistrationNumber || ""}
            onChange={(e) => updateData({ businessRegistrationNumber: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            Enter your company registration, incorporation, or trade license number
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registrationType">Registration Type</Label>
          <div className="flex flex-wrap gap-2">
            {["Sole Proprietorship", "Partnership", "LLP", "Private Limited", "Public Limited", "Other"].map((type) => (
              <Badge
                key={type}
                variant={data.businessRegistrationType === type ? "default" : "outline"}
                className="cursor-pointer transition-colors hover:bg-primary/10"
                onClick={() => updateData({ businessRegistrationType: type })}
              >
                {type}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Show on Marketplace Toggle */}
      <div className="bg-muted/50 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-foreground">Show on "Locate Locally" Marketplace</h3>
            <p className="text-sm text-muted-foreground">
              Let customers discover your store based on location
            </p>
          </div>
          <Switch
            checked={data.showOnMarketplace ?? true}
            onCheckedChange={(checked) => updateData({ showOnMarketplace: checked })}
          />
        </div>
      </div>
    </div>
  );
}