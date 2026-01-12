import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Rocket, Loader2, Crown, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentProductCount: number;
}

export function UpgradeModal({ open, onOpenChange, currentProductCount }: UpgradeModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          variant: 'destructive',
          title: 'Not authenticated',
          description: 'Please log in to upgrade your plan.',
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke('create-subscription-checkout', {
        body: { plan: 'growth' },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Upgrade error:', error);
      toast({
        variant: 'destructive',
        title: 'Upgrade failed',
        description: error.message || 'Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    'Unlimited products',
    'Priority support',
    'Advanced analytics',
    'Custom domain support',
    'Remove branding',
    'API access',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <Crown className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <DialogTitle className="text-center text-2xl">
            Upgrade to Growth Plan
          </DialogTitle>
          <DialogDescription className="text-center">
            You've reached the limit of {currentProductCount} products on the free plan.
            Upgrade to add unlimited products and unlock premium features.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  Growth Plan
                  <Badge variant="secondary" className="bg-primary/20 text-primary">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                </h3>
                <p className="text-muted-foreground text-sm">Perfect for growing businesses</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">€9.99</div>
                <div className="text-sm text-muted-foreground">/month</div>
              </div>
            </div>

            <ul className="space-y-3 mb-6">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              variant="hero"
              className="w-full"
              size="lg"
              onClick={handleUpgrade}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 mr-2" />
                  Upgrade Now
                </>
              )}
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Secure payment powered by Stripe. Cancel anytime.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
