import { KindIcon } from "@/entities/core";
import { explorer } from "@/entities/explorer";

export function MissionLog() {
  return (
    <ol className="divide-y divide-line-subtle border-t border-line-subtle">
      {explorer.missionLog.map((entry) => (
        <li key={entry.id} className="flex items-start gap-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-signal/12 text-signal">
            <KindIcon kind={entry.kind} />
          </span>
          <div className="grow">
            <p className="type-label-m">{entry.title}</p>
            <p className="text-ink-muted type-body-s">{entry.detail}</p>
          </div>
          <span className="shrink-0 type-data-s text-ink-muted">Cycle {entry.cycle}</span>
        </li>
      ))}
    </ol>
  );
}
