import { OnboardingData } from "../OnboardingWizard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Instagram, Facebook, Webhook, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const SOCIAL_PLATFORMS = [
  {
    id: "whatsapp",
    label: "WhatsApp Community",
    icon: MessageCircle,
    color: "bg-green-500",
    description: "Share updates with your customers instantly",
    placeholder: "https://chat.whatsapp.com/...",
    field: "whatsappCommunityLink" as keyof OnboardingData,
  },
  {
    id: "instagram",
    label: "Instagram",
    icon: Instagram,
    color: "bg-gradient-to-br from-purple-500 to-pink-500",
    description: "Connect for live shopping & stories",
    placeholder: "@yourstorename",
    field: "instagramHandle" as keyof OnboardingData,
  },
  {
    id: "facebook",
    label: "Facebook Page",
    icon: Facebook,
    color: "bg-blue-600",
    description: "Run ads & go live to your audience",
    placeholder: "Your Page ID or URL",
    field: "facebookPageId" as keyof OnboardingData,
  },
];

export function SocialConnectionsStep({ data, updateData }: Props) {
  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="text-center pb-2 px-4 md:px-6">
        <div className="mx-auto w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-3 md:mb-4">
          <MessageCircle className="w-7 h-7 md:w-8 md:h-8 text-primary" />
        </div>
        <CardTitle className="text-xl md:text-2xl">Connect Your Socials</CardTitle>
        <CardDescription className="text-sm md:text-base">
          Bring customers from everywhere. You can skip and configure later.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
        {/* Social Platforms */}
        <div className="space-y-3 md:space-y-4">
          {SOCIAL_PLATFORMS.map((platform) => (
            <div
              key={platform.id}
              className="p-3 md:p-4 rounded-xl border border-border bg-card/50 hover:bg-card transition-colors"
            >
              <div className="flex items-start gap-3 md:gap-4">
                <div className={cn("w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center flex-shrink-0", platform.color)}>
                  <platform.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-sm md:text-base font-semibold">{platform.label}</Label>
                    <Badge variant="outline" className="text-[10px] md:text-xs flex-shrink-0">Optional</Badge>
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground">{platform.description}</p>
                  <Input
                    placeholder={platform.placeholder}
                    value={(data[platform.field] as string) || ""}
                    onChange={(e) => updateData({ [platform.field]: e.target.value })}
                    className="mt-2 h-12 text-base"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Webhook Integration */}
        <div className="p-3 md:p-4 rounded-xl border border-dashed border-border bg-muted/30">
          <div className="flex items-start gap-3 md:gap-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
              <Webhook className="w-5 h-5 md:w-6 md:h-6 text-foreground" />
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-sm md:text-base font-semibold">Webhook URL</Label>
                <Badge variant="secondary" className="text-[10px] md:text-xs flex-shrink-0">Advanced</Badge>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Connect to Zapier, Make, or n8n to automate your workflow
              </p>
              <Input
                placeholder="https://hooks.zapier.com/..."
                value={data.webhookUrl || ""}
                onChange={(e) => updateData({ webhookUrl: e.target.value })}
                className="mt-2 h-12 text-base"
              />
            </div>
          </div>
        </div>

        {/* Help Links */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
          <a
            href="https://faq.whatsapp.com/cxt?entrypointid=missinglog&lg=en&lc=us&platform=android&anession_id=3f5ac1fa-cf15-43e9-a7ef-c53b73c57f98"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm text-primary hover:underline min-h-[44px] px-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Create WhatsApp Community
          </a>
          <a
            href="https://help.instagram.com/442418472487929"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm text-primary hover:underline min-h-[44px] px-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Set up Instagram Business
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
