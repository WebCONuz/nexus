import { locale, localeInfo, type Locale } from "./config";
import type { Localised } from "./localised";
import { uz } from "./messages/uz";

export { locales, locale, type Locale } from "./config";
export type { Localised } from "./localised";

/** What every language has to provide. */
export type Messages = Localised<typeof uz>;

const byLocale: Record<Locale, Messages> = { uz };

/** Interface texts, by the part of the site that shows them. */
export const messages = byLocale[locale];

export const { tag: languageTag, name: languageName } = localeInfo[locale];
