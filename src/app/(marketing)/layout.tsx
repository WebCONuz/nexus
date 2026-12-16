import type { ReactNode } from "react";
import { Footer } from "@/features/landing";
import { SiteHeader } from "@/features/shell";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
