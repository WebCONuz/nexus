import { routes } from "@/shared/config/routes";
import { SignalIcon } from "@/shared/icons";
import { ButtonLink, EmptyState } from "@/shared/ui";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center">
      <EmptyState
        icon={SignalIcon}
        title="No signal at these coordinates"
        description="This sector is empty, or it has not been charted yet."
        actions={
          <>
            <ButtonLink href={routes.universe}>Return to universe</ButtonLink>
            <ButtonLink href={routes.explore} variant="glass">
              Search the archive
            </ButtonLink>
          </>
        }
      />
    </main>
  );
}
