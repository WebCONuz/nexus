import type { ReactNode } from "react";
import { SiteHeader, TabBar } from "@/features/shell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-dvh max-lg:pb-24">
        {children}
      </main>
      <TabBar />
    </>
  );
}
