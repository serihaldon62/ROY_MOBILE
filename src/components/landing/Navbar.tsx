import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Rocket, MapPin } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { CurrencySelector } from "@/components/CurrencySelector";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 gradient-primary rounded-lg flex items-center justify-center shadow-soft group-hover:shadow-glow transition-shadow">
              <Rocket className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              Grow<span className="text-gradient">Global</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="#features" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              {t('features')}
            </Link>
            <Link to="#pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              {t('pricing')}
            </Link>
            <Link to="#audience" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              {t('targetAudience')}
            </Link>
            <Link to="/affiliate" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              Affiliate
            </Link>
            <Link to="/marketplace" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Locate Locally
            </Link>
            <Link to="/free-store" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium flex items-center gap-1">
              🎁 {t('freeStore')}
            </Link>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <CurrencySelector />
            <LanguageSelector />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auth">{t('signIn')}</Link>
            </Button>
            <Button variant="hero" size="sm" asChild>
              <Link to="/auth?mode=signup">{t('startFree')}</Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <CurrencySelector />
            <LanguageSelector />
            <button
              className="p-2 text-foreground"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-fade-in">
            <div className="flex flex-col gap-4">
              <Link to="#features" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
                {t('features')}
              </Link>
              <Link to="#pricing" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
                {t('pricing')}
              </Link>
              <Link to="#audience" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
                {t('targetAudience')}
              </Link>
              <Link to="/affiliate" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
                Affiliate
              </Link>
              <Link to="/marketplace" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Locate Locally
              </Link>
              <Link to="/free-store" className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium flex items-center gap-1">
                🎁 {t('freeStore')}
              </Link>
              <div className="flex flex-col gap-2 pt-4 border-t border-border/50">
                <Button variant="outline" asChild>
                  <Link to="/auth">{t('signIn')}</Link>
                </Button>
                <Button variant="hero" asChild>
                  <Link to="/auth?mode=signup">{t('startFree')}</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
