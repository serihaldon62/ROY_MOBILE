import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKey } from './translations';

export type Currency = 'EUR' | 'INR';
export type Region = 'EU' | 'IN' | 'BLOCKED';

interface RegionInfo {
  region: Region;
  currency: Currency;
  currencySymbol: string;
  isEU: boolean;
  countryCode: string;
  isBlocked: boolean;
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isLoading: boolean;
  regionInfo: RegionInfo;
  formatPrice: (amount: number) => string;
  setCurrency: (currency: Currency) => void;
}

const defaultRegionInfo: RegionInfo = {
  region: 'EU',
  currency: 'EUR',
  currencySymbol: '€',
  isEU: true,
  countryCode: 'FI',
  isBlocked: false,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Allowed countries: Finland, Estonia, India
const ALLOWED_COUNTRIES = ['FI', 'EE', 'IN'];

// EU countries for GDPR compliance display
const EU_COUNTRIES = ['FI', 'EE'];

// Geo-IP based detection for language and region
async function detectLocationInfo(): Promise<{ language: Language; regionInfo: RegionInfo }> {
  try {
    const response = await fetch('https://ipapi.co/json/', { 
      signal: AbortSignal.timeout(3000) 
    });
    
    if (!response.ok) throw new Error('Failed to fetch location');
    
    const data = await response.json();
    const countryCode = data.country_code?.toUpperCase() || 'FI';
    
    // Check if country is allowed
    const isAllowed = ALLOWED_COUNTRIES.includes(countryCode);
    const isEU = EU_COUNTRIES.includes(countryCode);
    
    // If not allowed, return blocked state
    if (!isAllowed) {
      return {
        language: 'en',
        regionInfo: {
          region: 'BLOCKED',
          currency: 'EUR',
          currencySymbol: '€',
          isEU: false,
          countryCode,
          isBlocked: true,
        }
      };
    }
    
    // Determine region and currency based on allowed countries
    let region: Region = 'EU';
    let currency: Currency = 'EUR';
    let currencySymbol = '€';
    
    if (countryCode === 'FI' || countryCode === 'EE') {
      region = 'EU';
      currency = 'EUR';
      currencySymbol = '€';
    } else if (countryCode === 'IN') {
      region = 'IN';
      currency = 'INR';
      currencySymbol = '₹';
    }
    
    const regionInfo: RegionInfo = {
      region,
      currency,
      currencySymbol,
      isEU,
      countryCode,
      isBlocked: false,
    };
    
    // Determine language
    let language: Language = 'en';
    
    if (countryCode === 'FI') {
      language = 'fi';
    } else if (countryCode === 'EE') {
      language = 'en'; // Estonia defaults to English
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

  const setCurrency = (currency: Currency) => {
    const currencySymbol = currency === 'EUR' ? '€' : '₹';
    const newRegionInfo = {
      ...regionInfo,
      currency,
      currencySymbol,
    };
    setRegionInfo(newRegionInfo);
    localStorage.setItem('growglobal-region', JSON.stringify(newRegionInfo));
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  const formatPrice = (amount: number): string => {
    const { currency, currencySymbol, countryCode } = regionInfo;
    
    // Convert EUR to INR (approximate rate)
    const convertedAmount = currency === 'INR' ? amount * 90 : amount;
    
    if (currency === 'INR') {
      return `${currencySymbol}${Math.round(convertedAmount)}`;
    }
    
    // Finnish/EU formatting: use comma as decimal separator
    // Format: €10,50 for Finland, €10.50 for others
    const isEuropean = countryCode === 'FI' || countryCode === 'EE';
    const formattedNumber = convertedAmount.toFixed(2);
    
    if (isEuropean) {
      // Replace period with comma for European format
      return `${formattedNumber.replace('.', ',')} ${currencySymbol}`;
    }
    
    return `${currencySymbol}${formattedNumber}`;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLoading, regionInfo, formatPrice, setCurrency }}>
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
