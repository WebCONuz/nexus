"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { SearchRecord } from "@/entities/catalog";
import { KindIcon } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import { useHotkey } from "@/shared/hooks";
import { BookmarkIcon, CodexIcon, GalaxyIcon, SearchIcon, type Icon } from "@/shared/icons";
import { Modal } from "@/shared/ui";
import { getRecords, searchRecords, suggestedRecords } from "../model/search";
import { useCommandPaletteStore } from "../model/store";

const quickNavigation: { label: string; hint: string; href: string; icon: Icon }[] = [
  {
    label: "Open Universe",
    hint: "Jump to the 3D explorer",
    href: routes.universe,
    icon: GalaxyIcon,
  },
  {
    label: "My Discoveries",
    hint: "Your saved objects",
    href: routes.discoveries,
    icon: BookmarkIcon,
  },
  { label: "Search the Codex", hint: "The Galactic Archive", href: routes.codex, icon: CodexIcon },
];

export function CommandPalette() {
  const open = useCommandPaletteStore((state) => state.open);
  const setOpen = useCommandPaletteStore((state) => state.setOpen);
  const toggle = useCommandPaletteStore((state) => state.toggle);
  useHotkey("k", toggle, { mod: true });

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Search the universe"
      description="Type to search objects and Codex entries. Use the arrow keys to move and Enter to open."
      hideTitle
      className="max-w-160"
    >
      <PaletteContent />
    </Modal>
  );
}

/** Mounted only while open, so the query resets every time. */
function PaletteContent() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const recentIds = useCommandPaletteStore((state) => state.recentIds);
  const addRecent = useCommandPaletteStore((state) => state.addRecent);
  const setOpen = useCommandPaletteStore((state) => state.setOpen);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };
  const openRecord = (record: SearchRecord) => {
    addRecent(record.id);
    go(record.href);
  };

  const searching = query.trim() !== "";
  const recents = getRecords(recentIds);

  return (
    <Command
      shouldFilter={false}
      loop
      label="Search the universe"
      className="flex min-h-0 flex-col"
    >
      <div className="flex items-center gap-4 border-b border-line-subtle px-6">
        <SearchIcon className="text-signal" />
        <Command.Input
          autoFocus
          value={query}
          onValueChange={setQuery}
          placeholder="Search the universe"
          className="h-17 grow bg-transparent outline-none type-body-l placeholder:text-ink-muted"
        />
        <kbd className="rounded-xs border border-line px-1.5 py-0.5 type-data-s text-ink-muted">
          ESC
        </kbd>
      </div>

      <Command.List className="min-h-0 overflow-y-auto p-2" data-lenis-prevent>
        {searching ? (
          <>
            <Command.Empty className="px-4 py-10 text-center text-ink-secondary type-body-s">
              No signal for “{query}”. Try a coordinate like AE-04.
            </Command.Empty>
            <RecordGroup heading="Results" records={searchRecords(query)} onSelect={openRecord} />
          </>
        ) : (
          <>
            <RecordGroup
              heading="Suggested objects"
              records={suggestedRecords}
              onSelect={openRecord}
            />
            <Group heading="Quick navigation">
              {quickNavigation.map(({ label, hint, href, icon: IconComponent }) => (
                <Item
                  key={href}
                  value={`navigate:${href}`}
                  icon={<IconComponent />}
                  title={label}
                  subtitle={hint}
                  onSelect={() => go(href)}
                />
              ))}
            </Group>
            {recents.length > 0 && (
              <RecordGroup heading="Recent destinations" records={recents} onSelect={openRecord} />
            )}
          </>
        )}
      </Command.List>

      <p className="hidden gap-5 border-t border-line-subtle px-6 py-3 type-data-s text-ink-muted md:flex">
        <span>↑↓ navigate</span>
        <span>↵ open</span>
      </p>
    </Command>
  );
}

function Group({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      className="**:[[cmdk-group-heading]]:px-4 **:[[cmdk-group-heading]]:pt-4 **:[[cmdk-group-heading]]:pb-2 **:[[cmdk-group-heading]]:type-overline **:[[cmdk-group-heading]]:text-ink-muted"
    >
      {children}
    </Command.Group>
  );
}

interface RecordGroupProps {
  heading: string;
  records: readonly SearchRecord[];
  onSelect: (record: SearchRecord) => void;
}

function RecordGroup({ heading, records, onSelect }: RecordGroupProps) {
  if (records.length === 0) return null;
  return (
    <Group heading={heading}>
      {records.map((record) => (
        <Item
          key={record.id}
          // The same record can be listed as a suggestion and as a recent destination.
          value={`${heading}:${record.id}`}
          icon={record.kind === "codex" ? <CodexIcon /> : <KindIcon kind={record.kind} />}
          title={record.title}
          subtitle={record.subtitle}
          onSelect={() => onSelect(record)}
        />
      ))}
    </Group>
  );
}

interface ItemProps {
  value: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  onSelect: () => void;
}

function Item({ value, icon, title, subtitle, onSelect }: ItemProps) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-4 rounded-md px-4 py-2.5 text-ink-secondary data-[selected=true]:bg-ink/8 data-[selected=true]:text-ink"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-ink/5">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-ink type-label-m">{title}</span>
        <span className="block truncate text-ink-muted type-body-s">{subtitle}</span>
      </span>
    </Command.Item>
  );
}
