import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import de from "../locales/de.json";
import en from "../locales/en.json";
import es from "../locales/es.json";
import fr from "../locales/fr.json";
import he from "../locales/he.json";
import ru from "../locales/ru.json";

const resources = {
  en: { translation: en },
  he: { translation: he },
  fr: { translation: fr },
  ru: { translation: ru },
  es: { translation: es },
  de: { translation: de },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", 
    fallbackLng: "en", 
    interpolation: {
      escapeValue: false, 
    },
  });

export default i18n;
