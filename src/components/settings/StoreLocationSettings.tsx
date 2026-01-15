import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  MapPin,
  Navigation,
  Loader2,
  Store,
  Eye,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StoreLocationData {
  id: string;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  marketplace_visible: boolean;
}

const COUNTRIES = [
  { code: "IN", name: "India" },
  { code: "FI", name: "Finland" },
  { code: "EE", name: "Estonia" },
];

const CITIES: Record<string, string[]> = {
  IN: ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Other"],
  FI: ["Helsinki", "Espoo", "Tampere", "Vantaa", "Oulu", "Turku", "Other"],
  EE: ["Tallinn", "Tartu", "Narva", "Pärnu", "Other"],
};

export function StoreLocationSettings() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [storeData, setStoreData] = useState<StoreLocationData | null>(null);
  const [customCity, setCustomCity] = useState("");

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("stores")
        .select("id, city, country, latitude, longitude, marketplace_visible")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setStoreData(data as StoreLocationData);
        // Check if city is custom (not in predefined list)
        if (data.city && data.country) {
          const countryCode = COUNTRIES.find(c => c.name === data.country)?.code;
          if (countryCode && !CITIES[countryCode]?.includes(data.city)) {
            setCustomCity(data.city);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching store data:", error);
    } finally {
      setLoading(false);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation not supported",
        description: "Your browser doesn't support location detection",
      });
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setStoreData(prev => prev ? {
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        } : null);
        setDetectingLocation(false);
        toast({
          title: "Location detected",
          description: "GPS coordinates have been captured. Please select your city and country.",
        });
      },
      (error) => {
        console.error("Location error:", error);
        setDetectingLocation(false);
        toast({
          variant: "destructive",
          title: "Location detection failed",
          description: "Please enter your location manually.",
        });
      }
    );
  };

  const handleSave = async () => {
    if (!storeData) return;

    setSaving(true);
    try {
      const cityValue = customCity || storeData.city;
      
      const { error } = await supabase
        .from("stores")
        .update({
          city: cityValue,
          country: storeData.country,
          latitude: storeData.latitude,
          longitude: storeData.longitude,
          marketplace_visible: storeData.marketplace_visible,
        })
        .eq("id", storeData.id);

      if (error) throw error;

      toast({
        title: "Location saved",
        description: storeData.marketplace_visible 
          ? "Your store is now visible in the marketplace!"
          : "Location updated successfully.",
      });
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: "Error saving location",
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setSaving(false);
    }
  };

  const selectedCountryCode = COUNTRIES.find(c => c.name === storeData?.country)?.code;
  const availableCities = selectedCountryCode ? CITIES[selectedCountryCode] || [] : [];
  const showCustomCityInput = storeData?.city === "Other" || customCity;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!storeData) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Store className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>Create a store first to set location</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Marketplace Visibility Toggle */}
      <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Eye className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">Show in Marketplace</p>
            <p className="text-sm text-muted-foreground">
              Let customers discover your store in "Locate Locally"
            </p>
          </div>
        </div>
        <Switch
          checked={storeData.marketplace_visible}
          onCheckedChange={(checked) =>
            setStoreData({ ...storeData, marketplace_visible: checked })
          }
        />
      </div>

      {storeData.marketplace_visible && (
        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <p className="text-sm text-green-700 dark:text-green-400">
            Your store will appear in the marketplace once you set your location
          </p>
        </div>
      )}

      {!storeData.marketplace_visible && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <p className="text-sm text-amber-700 dark:text-amber-400">
            Enable marketplace visibility to let customers find you locally
          </p>
        </div>
      )}

      {/* Location Detection */}
      <div>
        <Button
          variant="outline"
          onClick={detectLocation}
          disabled={detectingLocation}
          className="w-full"
        >
          {detectingLocation ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4 mr-2" />
          )}
          Detect my location
        </Button>
        {storeData.latitude && storeData.longitude && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            📍 Coordinates: {storeData.latitude.toFixed(4)}, {storeData.longitude.toFixed(4)}
          </p>
        )}
      </div>

      {/* Country Selection */}
      <div>
        <Label htmlFor="country">Country</Label>
        <Select
          value={storeData.country || ""}
          onValueChange={(value) => {
            setStoreData({ ...storeData, country: value, city: null });
            setCustomCity("");
          }}
        >
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select your country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((country) => (
              <SelectItem key={country.code} value={country.name}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* City Selection */}
      {storeData.country && (
        <div>
          <Label htmlFor="city">City</Label>
          <Select
            value={storeData.city || ""}
            onValueChange={(value) => {
              setStoreData({ ...storeData, city: value });
              if (value !== "Other") {
                setCustomCity("");
              }
            }}
          >
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select your city" />
            </SelectTrigger>
            <SelectContent>
              {availableCities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Custom City Input */}
      {showCustomCityInput && (
        <div>
          <Label htmlFor="customCity">Enter your city name</Label>
          <Input
            id="customCity"
            placeholder="e.g., Coimbatore"
            value={customCity}
            onChange={(e) => setCustomCity(e.target.value)}
            className="mt-1.5"
          />
        </div>
      )}

      {/* Save Button */}
      <Button
        onClick={handleSave}
        disabled={saving || !storeData.country || (!storeData.city && !customCity)}
        className="w-full"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <MapPin className="w-4 h-4 mr-2" />
        )}
        Save Location
      </Button>
    </div>
  );
}
