// UI languages offered in the language pickers. Nothing translates yet.
export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "pt", label: "Português" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["value"];

export const DEFAULT_LANGUAGE: LanguageCode = "en";
