import { Globe, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function GeoBlockedPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-2">
        <CardContent className="pt-8 pb-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
            <Globe className="w-10 h-10 text-muted-foreground" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">
              Service Not Available
            </h1>
            <p className="text-muted-foreground">
              GrowGlobal is currently available only in Finland, Estonia, and India.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>We're expanding soon!</span>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              If you believe this is an error, please contact{" "}
              <a href="mailto:support@growglobal.cloud" className="text-primary hover:underline">
                support@growglobal.cloud
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
