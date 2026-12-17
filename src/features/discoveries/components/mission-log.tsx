"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { KindIcon } from "@/entities/core";
import { explorer } from "@/entities/explorer";
import { BookmarkIcon, CodexIcon, HeartIcon } from "@/shared/icons";
import { formatTimeAgo } from "@/shared/lib/format";
import { Button } from "@/shared/ui";
import { describeLog, type LogEntry } from "../model/log";
import { useDiscoveriesStore } from "../model/store";

const SHORT_LENGTH = 6;

/** What the Explorer did on this device, followed by the record from before. */
export function MissionLog() {
  const log = useDiscoveriesStore((state) => state.log);
  const [expanded, setExpanded] = useState(false);
  // The log is empty until hydration, so the server never prints a time.
  const [now] = useState(() => Date.now());

  const rows = [
    ...describeLog(log).map((entry) => (
      <LogRow
        key={entry.key}
        icon={<ActionIcon action={entry.action} kind={entry.kind} />}
        title={
          <Link href={entry.href} className="after:absolute after:inset-0 hover:text-signal">
            {entry.title}
          </Link>
        }
        detail={entry.detail}
        date={
          <time dateTime={new Date(entry.at).toISOString()}>{formatTimeAgo(entry.at, now)}</time>
        }
      />
    )),
    ...explorer.missionLog.map(({ id, kind, title, detail, cycle }) => (
      <LogRow
        key={id}
        icon={<KindIcon kind={kind} />}
        title={title}
        detail={detail}
        date={`Cycle ${cycle}`}
      />
    )),
  ];

  return (
    <>
      <ol className="divide-y divide-line-subtle border-t border-line-subtle">
        {expanded ? rows : rows.slice(0, SHORT_LENGTH)}
      </ol>
      {rows.length > SHORT_LENGTH && (
        <Button
          variant="glass"
          size="sm"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-6"
        >
          {expanded ? "Show less" : `Show all ${rows.length} entries`}
        </Button>
      )}
    </>
  );
}

function ActionIcon({ action, kind }: Pick<LogEntry, "action" | "kind">) {
  if (action === "saved") return <BookmarkIcon />;
  if (action === "favourited") return <HeartIcon />;
  return kind === "codex" ? <CodexIcon /> : <KindIcon kind={kind} />;
}

interface LogRowProps {
  icon: ReactNode;
  title: ReactNode;
  detail: string;
  date: ReactNode;
}

function LogRow({ icon, title, detail, date }: LogRowProps) {
  return (
    <li className="relative flex items-start gap-5 py-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-signal/12 text-signal">
        {icon}
      </span>
      <div className="min-w-0 grow">
        <p className="type-label-m">{title}</p>
        <p className="text-ink-muted type-body-s">{detail}</p>
      </div>
      <span className="shrink-0 type-data-s text-ink-muted">{date}</span>
    </li>
  );
}
