import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
// @ts-ignore
import { translations } from '../translations';

export type Language = 'en' | 'hi' | 'te' | 'ml';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, options?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = useCallback((key: string, options?: { [key: string]: string | number }) => {
    const langDict = translations[language] || translations.en;
    let translation = langDict[key] || translations.en[key] || key;
    
    if (options) {
        Object.keys(options).forEach(k => {
            const regex = new RegExp(`{{${k}}}`, 'g');
            translation = translation.replace(regex, String(options[k]));
        });
    }
    return translation;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
