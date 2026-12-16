import { Suspense } from "react";
import { Explorer, ExplorerFromUrl } from "./explorer";

/** Full-screen explorer. The scene owns the viewport and the HUD floats on top. */
export function UniverseView() {
  return (
    // The static page shows the overview. The browser then reads the focus from the URL.
    <Suspense fallback={<Explorer focusId={null} />}>
      <ExplorerFromUrl />
    </Suspense>
  );
}
