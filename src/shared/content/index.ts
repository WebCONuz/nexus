import { locale, type Locale, type Localised } from "@/shared/i18n";
import * as articles from "./uz.articles";
import * as uz from "./uz";

const uzbek = { ...uz, ...articles };

/** What every language has to provide. */
export type Content = Localised<typeof uzbek>;

const byLocale: Record<Locale, Content> = { uz: uzbek };

/** Facts and copy about the universe. Interface texts are in shared/i18n. */
export const content = byLocale[locale];
