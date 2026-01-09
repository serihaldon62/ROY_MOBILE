import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKey } from './translations';

// Finland detection for Finnish language

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Geo-IP based language detection
async function detectLanguageFromLocation(): Promise<Language> {
  try {
    // Use a free geo-IP service
    const response = await fetch('https://ipapi.co/json/', { 
      signal: AbortSignal.timeout(3000) 
    });
    
    if (!response.ok) throw new Error('Failed to fetch location');
    
    const data = await response.json();
    const countryCode = data.country_code?.toUpperCase();
    
    // Map Indian states/regions to languages
    // Hindi speaking regions (Northern/Central India)
    const hindiRegions = ['UP', 'MP', 'RJ', 'HR', 'BR', 'JH', 'CG', 'UK', 'HP', 'DL'];
    // Bengali speaking regions (Eastern India)
    const bengaliRegions = ['WB', 'TR'];
    
    // Finland - Finnish
    if (countryCode === 'FI') {
      return 'fi';
    }
    
    if (countryCode === 'IN') {
      const regionCode = data.region_code?.toUpperCase();
      
      if (bengaliRegions.includes(regionCode)) {
        return 'bn';
      }
      if (hindiRegions.includes(regionCode)) {
        return 'hi';
      }
      // Default to Hindi for other Indian regions
      return 'hi';
    }
    
    // Bangladesh - Bengali
    if (countryCode === 'BD') {
      return 'bn';
    }
    
    // Default to Finnish for this Finnish company
    return 'fi';
  } catch (error) {
    console.warn('Could not detect location, defaulting to English:', error);
    return 'en';
  }
}

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Initialize from localStorage synchronously to prevent hydration mismatch
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('growglobal-language') as Language;
      if (saved && ['en', 'hi', 'bn', 'fi'].includes(saved)) {
        return saved;
      }
    }
    return 'fi'; // Default to Finnish
  });
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (initialized) return;
    
    const initLanguage = async () => {
      // Check localStorage first
      const savedLanguage = localStorage.getItem('growglobal-language') as Language;
      
      if (savedLanguage && ['en', 'hi', 'bn', 'fi'].includes(savedLanguage)) {
        setLanguageState(savedLanguage);
        setIsLoading(false);
        setInitialized(true);
        return;
      }
      
      // If no saved preference, detect from location
      const detectedLanguage = await detectLanguageFromLocation();
      setLanguageState(detectedLanguage);
      localStorage.setItem('growglobal-language', detectedLanguage);
      setIsLoading(false);
      setInitialized(true);
    };

    initLanguage();
  }, [initialized]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('growglobal-language', lang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLoading }}>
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
