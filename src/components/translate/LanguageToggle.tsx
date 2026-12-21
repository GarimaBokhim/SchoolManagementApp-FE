"use client";

import { useTranslation } from "react-i18next";

export default function LanguageToggle() {
  const { i18n, t } = useTranslation("dashboard");
  const currentLanguage = i18n.language.startsWith("ne") ? "ne" : "en";

  return (
    <div
      aria-label={t("language.select")}
      className="inline-flex h-10 items-center rounded-full border border-gray-200 bg-gray-100 p-1 dark:border-gray-700 dark:bg-[#272727]"
    >
      {(["en", "ne"] as const).map((language) => (
        <button
          key={language}
          type="button"
          aria-pressed={currentLanguage === language}
          onClick={() => void i18n.changeLanguage(language)}
          className={`inline-flex h-7 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors ${
            currentLanguage === language
              ? "bg-white text-blue-700 shadow-sm dark:bg-gray-700 dark:text-blue-300"
              : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
          }`}
        >
          {language === "en" ? "EN" : "नेपाली"}
        </button>
      ))}
    </div>
  );
}
