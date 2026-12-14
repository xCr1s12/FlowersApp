import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import esCommon from "./locales/es/common.json";
import esComunidad from "./locales/es/comunidad.json";
import esEscaner from "./locales/es/escaner.json";
import esHogar from "./locales/es/hogar.json";
import esInventario from "./locales/es/inventario.json";
import esJardin from "./locales/es/jardin.json";
import esPerfil from "./locales/es/perfil.json";
import esSesion from "./locales/es/sesion.json";
import enCommon from "./locales/in/common.json";
import enComunidad from "./locales/in/comunidad.json";
import enEscaner from "./locales/in/escaner.json";
import enHogar from "./locales/in/hogar.json";
import enInventario from "./locales/in/inventario.json";
import enJardin from "./locales/in/jardin.json";
import enPerfil from "./locales/in/perfil.json";
import enSesion from "./locales/in/sesion.json";
import itCommon from "./locales/it/common.json";
import itComunidad from "./locales/it/comunidad.json";
import itEscaner from "./locales/it/escaner.json";
import itHogar from "./locales/it/hogar.json";
import itInventario from "./locales/it/inventario.json";
import itJardin from "./locales/it/jardin.json";
import itPerfil from "./locales/it/perfil.json";
import itSesion from "./locales/it/sesion.json";

const resources = {
  es: {
    common: esCommon,
    comunidad: esComunidad,
    escaner: esEscaner,
    hogar: esHogar,
    inventario: esInventario,
    jardin: esJardin,
    perfil: esPerfil,
    sesion: esSesion,
  },
  en: {
    common: enCommon,
    comunidad: enComunidad,
    escaner: enEscaner,
    hogar: enHogar,
    inventario: enInventario,
    jardin: enJardin,
    perfil: enPerfil,
    sesion: enSesion,
  },
  it: {
    common: itCommon,
    comunidad: itComunidad,
    escaner: itEscaner,
    hogar: itHogar,
    inventario: itInventario,
    jardin: itJardin,
    perfil: itPerfil,
    sesion: itSesion,
  },
};

const i18n = createInstance();
const supportedLanguages = ["es", "en", "it"];
const deviceLanguage = Localization.getLocales()[0]?.languageCode ?? "es";
const initialLanguage = supportedLanguages.includes(deviceLanguage)
  ? deviceLanguage
  : "es";

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "es",
  supportedLngs: supportedLanguages,
  defaultNS: "common",
  ns: [
    "common",
    "comunidad",
    "escaner",
    "hogar",
    "inventario",
    "jardin",
    "perfil",
    "sesion",
  ],
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
