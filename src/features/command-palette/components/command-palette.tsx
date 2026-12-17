"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { SearchRecord } from "@/entities/catalog";
import { KindIcon } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { useHotkey } from "@/shared/hooks";
import { messages } from "@/shared/i18n";
import { BookmarkIcon, CodexIcon, GalaxyIcon, SearchIcon, type Icon } from "@/shared/icons";
import { Chip, Modal } from "@/shared/ui";
import {
  getNextKind,
  getRecords,
  searchRecords,
  suggestedRecords,
  type RecordKind,
} from "../model/search";
import { useCommandPaletteStore } from "../model/store";

const { palette: texts, kinds: kindNames } = messages;
const { search, palette: labels } = content.ui;

const quickNavigation: { title: string; hint: string; href: string; icon: Icon }[] = [
  { ...texts.destinations.universe, href: routes.universe, icon: GalaxyIcon },
  { ...texts.destinations.discoveries, href: routes.discoveries, icon: BookmarkIcon },
  { ...texts.destinations.encyclopedia, href: routes.encyclopedia, icon: CodexIcon },
];

const getKindName = (kind: RecordKind) =>
  kind === "article" ? texts.articles : kindNames[kind].many;

export function CommandPalette() {
  const open = useCommandPaletteStore((state) => state.open);
  const setOpen = useCommandPaletteStore((state) => state.setOpen);
  const toggle = useCommandPaletteStore((state) => state.toggle);
  useHotkey("k", toggle, { mod: true });

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title={search}
      description={texts.description}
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
  const [kind, setKind] = useState<RecordKind>();
  const [selected, setSelected] = useState("");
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
  const { kinds, records } = searchRecords(query, kind);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab" && searching) {
      event.preventDefault();
      setKind(getNextKind(kinds, kind, event.shiftKey ? -1 : 1));
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      const [record] = getRecords([selected.slice(selected.indexOf(":") + 1)]);
      if (!record) return;
      addRecent(record.id);
      // Articles have no preview.
      go(record.kind === "article" ? record.href : routes.explorePreview(record.id));
    }
  };

  return (
    <Command
      shouldFilter={false}
      loop
      label={search}
      value={selected}
      onValueChange={setSelected}
      onKeyDown={onKeyDown}
      className="flex min-h-0 flex-col"
    >
      <div className="flex items-center gap-4 border-b border-line-subtle px-6">
        <SearchIcon className="text-signal" />
        <Command.Input
          autoFocus
          value={query}
          onValueChange={(next) => {
            setQuery(next);
            setKind(undefined);
          }}
          placeholder={search}
          className="h-17 grow bg-transparent outline-none type-body-l placeholder:text-ink-muted"
        />
        <kbd className="rounded-xs border border-line px-1.5 py-0.5 type-data-s text-ink-muted">
          ESC
        </kbd>
      </div>

      {searching && kinds.length > 1 && (
        <div
          role="group"
          aria-label={texts.filter}
          className="scrollbar-none flex shrink-0 gap-2 overflow-x-auto px-6 pt-4"
        >
          {[undefined, ...kinds].map((option) => (
            <Chip
              key={option ?? "all"}
              // The keyboard goes through them with Tab, from the search field.
              tabIndex={-1}
              selected={option === kind}
              onClick={() => setKind(option)}
            >
              {option ? getKindName(option) : texts.all}
            </Chip>
          ))}
        </div>
      )}

      <Command.List className="min-h-0 overflow-y-auto p-2" data-lenis-prevent>
        {searching ? (
          <>
            <Command.Empty className="px-4 py-10 text-center text-ink-secondary type-body-s">
              {texts.empty(query)}
            </Command.Empty>
            <RecordGroup heading={texts.results} records={records} onSelect={openRecord} />
          </>
        ) : (
          <>
            <RecordGroup
              heading={labels.suggested}
              records={suggestedRecords}
              onSelect={openRecord}
            />
            <Group heading={labels.quick}>
              {quickNavigation.map(({ title, hint, href, icon: IconComponent }) => (
                <Item
                  key={href}
                  value={`navigate:${href}`}
                  icon={<IconComponent />}
                  title={title}
                  subtitle={hint}
                  onSelect={() => go(href)}
                />
              ))}
            </Group>
            {recents.length > 0 && (
              <RecordGroup heading={labels.recent} records={recents} onSelect={openRecord} />
            )}
          </>
        )}
      </Command.List>

      <p className="hidden gap-5 border-t border-line-subtle px-6 py-3 type-data-s text-ink-muted md:flex">
        {labels.keys.map((key) => (
          <span key={key}>{key}</span>
        ))}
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
          icon={record.kind === "article" ? <CodexIcon /> : <KindIcon kind={record.kind} />}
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
