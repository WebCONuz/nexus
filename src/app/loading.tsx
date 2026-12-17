import { messages } from "@/shared/i18n";
import { Spinner } from "@/shared/ui";

export default function Loading() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-signal">
      <Spinner />
      <span className="type-overline">{messages.shell.loading}</span>
    </div>
  );
}
