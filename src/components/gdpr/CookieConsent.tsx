import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Cookie, Shield } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { regionInfo, t } = useLanguage();

  useEffect(() => {
    // Only show for EU users who haven't consented
    const consent = localStorage.getItem('growglobal-cookie-consent');
    if (!consent && regionInfo.isEU) {
      // Small delay to prevent flash
      const timer = setTimeout(() => setShowBanner(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [regionInfo.isEU]);

  const handleAcceptAll = () => {
    localStorage.setItem('growglobal-cookie-consent', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString(),
    }));
    setShowBanner(false);
  };

  const handleAcceptNecessary = () => {
    localStorage.setItem('growglobal-cookie-consent', JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    }));
    setShowBanner(false);
  };

  const handleCustomize = () => {
    setShowDetails(!showDetails);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-slide-up">
      <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl shadow-elevated p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Cookie className="w-5 h-5 text-primary" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-semibold text-foreground flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                {regionInfo.isEU ? 'GDPR Cookie Notice' : 'Cookie Notice'}
              </h3>
              <button 
                onClick={handleAcceptNecessary}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.
              {regionInfo.isEU && (
                <span className="block mt-1">
                  In accordance with GDPR, we only process your data with your explicit consent. 
                  Your data is stored securely in the EU (Finland).
                </span>
              )}
            </p>

            {showDetails && (
              <div className="mb-4 p-4 bg-secondary/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Necessary Cookies</p>
                    <p className="text-xs text-muted-foreground">Required for the website to function</p>
                  </div>
                  <span className="text-xs text-primary font-medium">Always Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Analytics Cookies</p>
                    <p className="text-xs text-muted-foreground">Help us improve our website</p>
                  </div>
                  <span className="text-xs text-muted-foreground">Optional</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Marketing Cookies</p>
                    <p className="text-xs text-muted-foreground">Used for personalized advertising</p>
                  </div>
                  <span className="text-xs text-muted-foreground">Optional</span>
                </div>
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    <strong>Data Controller:</strong> GGS Finland Oy, Savonlinna, Finland<br />
                    <strong>Your Rights:</strong> Access, rectification, erasure, portability, and objection to processing.
                    <a href="#" className="text-primary hover:underline ml-1">Read our Privacy Policy</a>
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="hero" size="sm" onClick={handleAcceptAll}>
                Accept All
              </Button>
              <Button variant="outline" size="sm" onClick={handleAcceptNecessary}>
                Necessary Only
              </Button>
              <Button variant="ghost" size="sm" onClick={handleCustomize}>
                {showDetails ? 'Hide Details' : 'Cookie Settings'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
