import { ReactNode } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { GeoBlockedPage } from '@/components/GeoBlockedPage';

interface GeoGateProps {
  children: ReactNode;
}

export function GeoGate({ children }: GeoGateProps) {
  const { isLoading } = useLanguage();
  
  // DEVELOPMENT MODE: Geo-blocking temporarily disabled for testing
  // TODO: Re-enable for production by uncommenting the regionInfo check below
  
  // Show loading state while detecting location
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // DISABLED FOR DEVELOPMENT - Uncomment to re-enable geo-blocking:
  // const { regionInfo } = useLanguage();
  // if (regionInfo.isBlocked) {
  //   return <GeoBlockedPage />;
  // }
  
  return <>{children}</>;
}
