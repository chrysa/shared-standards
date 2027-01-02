import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "@/locales/en";
import { fr } from "@/locales/fr";
import { LANG_KEY, readStored, writeStored } from "@/lib/preferences";

// FR + EN from V1. The stored choice wins, then the browser language; falls back to EN.
const stored = readStored(LANG_KEY);
const browser = navigator.language.startsWith("fr") ? "fr" : "en";
const initial = stored === "fr" || stored === "en" ? stored : browser;

void i18n.use(initReactI18next).init({
  resources: { en, fr },
  lng: initial,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

document.documentElement.lang = initial;
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  writeStored(LANG_KEY, language);
});

export default i18n;
