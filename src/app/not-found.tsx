import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { SignalIcon } from "@/shared/icons";
import { ButtonLink, EmptyState } from "@/shared/ui";

const texts = messages.shell.notFound;

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-dvh items-center justify-center">
      <p className="absolute top-12 type-overline text-ink-muted">{texts.overline}</p>
      <EmptyState
        icon={SignalIcon}
        title={texts.title}
        description={texts.text}
        actions={
          <>
            <ButtonLink href={routes.explore}>{texts.explore}</ButtonLink>
            <ButtonLink href={routes.home} variant="glass">
              {texts.home}
            </ButtonLink>
          </>
        }
      />
    </main>
  );
}
