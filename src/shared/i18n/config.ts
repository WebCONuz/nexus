/** Languages the site is written in. Each one needs a folder in `messages` and a file in `content`. */
export const locales = ["uz"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "uz";

/** Tag for `<html lang>`, and the name of each language in itself. */
export const localeInfo: Record<Locale, { tag: string; name: string }> = {
  uz: { tag: "uz-Latn", name: "Oʻzbekcha (lotin)" },
};

const requested = process.env.NEXT_PUBLIC_LOCALE;

/**
 * The language of this build. The default one is served from "/", any other from "/<locale>", so
 * each language has its own URLs (see basePath in next.config.ts).
 */
export const locale: Locale = locales.find((known) => known === requested) ?? defaultLocale;
