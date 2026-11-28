import { cookies } from "next/headers";
import {
  LOCALE_COOKIE,
  isLocale,
  translate,
  type Locale,
  type TranslationKey,
  type TranslationVars,
} from "./dictionary";

/** Server-side locale + translator for the public site. */
export async function getI18n(): Promise<{
  locale: Locale;
  t: (key: TranslationKey, vars?: TranslationVars) => string;
}> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  const locale: Locale = isLocale(value) ? value : "en";
  return { locale, t: (key, vars) => translate(locale, key, vars) };
}
