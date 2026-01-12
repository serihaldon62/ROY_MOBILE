import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKey } from './translations';

export type Currency = 'EUR' | 'INR' | 'USD';
export type Region = 'EU' | 'IN' | 'BD' | 'OTHER';

interface RegionInfo {
  region: Region;
  currency: Currency;
  currencySymbol: string;
  isEU: boolean;
  countryCode: string;
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isLoading: boolean;
  regionInfo: RegionInfo;
  formatPrice: (amount: number) => string;
}

const defaultRegionInfo: RegionInfo = {
  region: 'EU',
  currency: 'EUR',
  currencySymbol: '€',
  isEU: true,
  countryCode: 'FI',
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// EU country codes
const EU_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  // EEA countries
  'IS', 'LI', 'NO',
  // UK (still uses GDPR-equivalent)
  'GB'
];

// Geo-IP based detection for language and region
async function detectLocationInfo(): Promise<{ language: Language; regionInfo: RegionInfo }> {
  try {
    const response = await fetch('https://ipapi.co/json/', { 
      signal: AbortSignal.timeout(3000) 
    });
    
    if (!response.ok) throw new Error('Failed to fetch location');
    
    const data = await response.json();
    const countryCode = data.country_code?.toUpperCase() || 'FI';
    
    // Determine region and currency
    const isEU = EU_COUNTRIES.includes(countryCode);
    let region: Region = 'OTHER';
    let currency: Currency = 'EUR';
    let currencySymbol = '€';
    
    if (isEU || countryCode === 'FI') {
      region = 'EU';
      currency = 'EUR';
      currencySymbol = '€';
    } else if (countryCode === 'IN') {
      region = 'IN';
      currency = 'INR';
      currencySymbol = '₹';
    } else if (countryCode === 'BD') {
      region = 'BD';
      currency = 'INR'; // Use INR for Bangladesh as well
      currencySymbol = '৳';
    } else {
      region = 'OTHER';
      currency = 'EUR'; // Default to EUR
      currencySymbol = '€';
    }
    
    const regionInfo: RegionInfo = {
      region,
      currency,
      currencySymbol,
      isEU,
      countryCode,
    };
    
    // Determine language
    let language: Language = 'en';
    
    if (countryCode === 'FI') {
      language = 'fi';
    } else if (isEU) {
      // For other EU countries, default to English
      language = 'en';
    } else if (countryCode === 'IN') {
      const regionCode = data.region_code?.toUpperCase();
      const hindiRegions = ['UP', 'MP', 'RJ', 'HR', 'BR', 'JH', 'CG', 'UK', 'HP', 'DL'];
      const bengaliRegions = ['WB', 'TR'];
      
      if (bengaliRegions.includes(regionCode)) {
        language = 'bn';
      } else if (hindiRegions.includes(regionCode)) {
        language = 'hi';
      } else {
        language = 'hi';
      }
    } else if (countryCode === 'BD') {
      language = 'bn';
    } else {
      language = 'en';
    }
    
    return { language, regionInfo };
  } catch (error) {
    console.warn('Could not detect location, defaulting to Finnish:', error);
    return { 
      language: 'fi', 
      regionInfo: defaultRegionInfo 
    };
  }
}

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('growglobal-language') as Language;
      if (saved && ['en', 'hi', 'bn', 'fi'].includes(saved)) {
        return saved;
      }
    }
    return 'fi'; // Default to Finnish
  });
  
  const [regionInfo, setRegionInfo] = useState<RegionInfo>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('growglobal-region');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return defaultRegionInfo;
        }
      }
    }
    return defaultRegionInfo;
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (initialized) return;
    
    const initLocation = async () => {
      const savedLanguage = localStorage.getItem('growglobal-language') as Language;
      const savedRegion = localStorage.getItem('growglobal-region');
      
      if (savedLanguage && savedRegion) {
        setLanguageState(savedLanguage);
        try {
          setRegionInfo(JSON.parse(savedRegion));
        } catch {
          // If parse fails, detect from location
        }
        setIsLoading(false);
        setInitialized(true);
        return;
      }
      
      const { language: detectedLanguage, regionInfo: detectedRegion } = await detectLocationInfo();
      
      if (!savedLanguage) {
        setLanguageState(detectedLanguage);
        localStorage.setItem('growglobal-language', detectedLanguage);
      }
      
      setRegionInfo(detectedRegion);
      localStorage.setItem('growglobal-region', JSON.stringify(detectedRegion));
      
      setIsLoading(false);
      setInitialized(true);
    };

    initLocation();
  }, [initialized]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('growglobal-language', lang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  const formatPrice = (amount: number): string => {
    const { currency, currencySymbol } = regionInfo;
    
    // Convert EUR to INR (approximate rate)
    const convertedAmount = currency === 'INR' ? amount * 90 : amount;
    
    if (currency === 'INR') {
      return `${currencySymbol}${Math.round(convertedAmount)}`;
    }
    
    return `${currencySymbol}${convertedAmount.toFixed(2)}`;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLoading, regionInfo, formatPrice }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
