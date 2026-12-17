import { messages } from "@/shared/i18n";
import { LivePreview } from "./components/live-preview";
import { SettingsForm } from "./components/settings-form";

export function SettingsView() {
  return (
    <div className="page-container pt-32 pb-20">
      <header>
        <p className="type-overline text-ink-secondary">{messages.settings.name}</p>
        <h1 className="mt-4 type-h1">{messages.settings.title}</h1>
      </header>
      <div className="mt-12 grid gap-8 *:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="lg:order-last">
          <div className="lg:sticky lg:top-28">
            <LivePreview />
          </div>
        </div>
        <SettingsForm />
      </div>
    </div>
  );
}
