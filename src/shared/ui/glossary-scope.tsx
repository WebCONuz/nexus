"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useId, useMemo, type ReactNode } from "react";

/** Which element explains a term: the first one on the page that asks for it. */
class GlossaryClaims {
  private readonly owners = new Map<string, string>();

  constructor(readonly page: string) {}

  claim(term: string, id: string): boolean {
    if (!this.owners.has(term)) this.owners.set(term, id);
    return this.owners.get(term) === id;
  }

  release(term: string, id: string): void {
    if (this.owners.get(term) === id) this.owners.delete(term);
  }
}

const GlossaryContext = createContext<GlossaryClaims | null>(null);

/** Starts over on every page, so each term is marked once per page. */
export function GlossaryScope({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const claims = useMemo(() => new GlossaryClaims(pathname), [pathname]);
  return <GlossaryContext value={claims}>{children}</GlossaryContext>;
}

/**
 * Whether this is the first use of a term on the page. Asked while rendering, in the order of the
 * page, so the server already sends the right one marked. Outside a scope every use is the first.
 */
export function useFirstUse(term: string): boolean {
  const claims = useContext(GlossaryContext);
  const id = useId();
  const first = claims?.claim(term, id) ?? true;
  useEffect(() => {
    claims?.claim(term, id);
    return () => claims?.release(term, id);
  }, [claims, term, id]);
  return first;
}
