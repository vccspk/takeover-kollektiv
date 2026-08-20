import de from "../dictionaries/de.json";
import en from "../dictionaries/en.json";
import { i18n, type Locale } from "./i18n-config";

export type Dict = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string | number]: any;
};

const dictionaries = {
  de,
  en,
};

export const getDictionaryClient = (locale: Locale) =>
  dictionaries[locale] ?? dictionaries[i18n.defaultLocale];
