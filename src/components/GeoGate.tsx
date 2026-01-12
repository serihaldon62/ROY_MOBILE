import { ReactNode } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { GeoBlockedPage } from '@/components/GeoBlockedPage';

interface GeoGateProps {
  children: ReactNode;
}

export function GeoGate({ children }: GeoGateProps) {
  const { regionInfo, isLoading } = useLanguage();
  
  // Show loading state while detecting location
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // Show blocked page if user is from restricted region
  if (regionInfo.isBlocked) {
    return <GeoBlockedPage />;
  }
  
  return <>{children}</>;
}
