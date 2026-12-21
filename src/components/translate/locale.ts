export const getIntlLocale = (language: string): string =>
  language.startsWith("ne") ? "ne-NP" : "en-US";
