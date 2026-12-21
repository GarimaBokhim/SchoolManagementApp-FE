"use client";

import { ReactNode, useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";

const LANGUAGE_STORAGE_KEY = "preferredLanguage";
const supportedLanguages = ["en", "ne"] as const;
type SupportedLanguage = (typeof supportedLanguages)[number];

const isSupportedLanguage = (
  language: string | null
): language is SupportedLanguage =>
  supportedLanguages.includes(language as SupportedLanguage);

export default function I18nProvider({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    const language = isSupportedLanguage(savedLanguage)
      ? savedLanguage
      : "en";

    document.documentElement.lang = language;

    const handleLanguageChanged = (nextLanguage: string) => {
      const supportedLanguage = nextLanguage.startsWith("ne") ? "ne" : "en";
      localStorage.setItem(LANGUAGE_STORAGE_KEY, supportedLanguage);
      document.documentElement.lang = supportedLanguage;
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === LANGUAGE_STORAGE_KEY &&
        isSupportedLanguage(event.newValue)
      ) {
        void i18n.changeLanguage(event.newValue);
      }
    };

    i18n.on("languageChanged", handleLanguageChanged);
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
    window.addEventListener("storage", handleStorage);

    return () => {
      i18n.off("languageChanged", handleLanguageChanged);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
