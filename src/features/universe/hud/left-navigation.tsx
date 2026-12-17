"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { getArtwork } from "@/entities/core";
import { content } from "@/shared/content";
import { useHotkey } from "@/shared/hooks";
import { messages } from "@/shared/i18n";
import { CloseIcon, GalaxyIcon, type Icon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { GlassPanel, IconButton } from "@/shared/ui";
import { listIds, lists, ObjectList, useListObjects, type ListId } from "./object-list";

const { hud } = content.ui;

interface LeftNavigationProps {
  /** Icons only. Narrow screens always get the collapsed version. */
  collapsed: boolean;
  atOverview: boolean;
  currentId: string;
  onSelect: (id: string | null) => void;
}

export function LeftNavigation({
  collapsed,
  atOverview,
  currentId,
  onSelect,
}: LeftNavigationProps) {
  const [open, setOpen] = useState<ListId | null>(null);
  const panelId = useId();
  const recent = useListObjects("recent").slice(0, 3);
  const select = (id: string | null) => {
    setOpen(null);
    onSelect(id);
  };

  return (
    <nav aria-label={messages.universe.navigation} className="flex items-start gap-3">
      <GlassPanel radius="xl" className={cn("w-14 p-1.5", !collapsed && "xl:w-57.5 xl:p-2")}>
        <NavButton
          icon={GalaxyIcon}
          label={hud.overview}
          collapsed={collapsed}
          active={atOverview && !open}
          aria-current={atOverview ? "true" : undefined}
          onClick={() => select(null)}
        />
        {listIds.map((id) => (
          <NavButton
            key={id}
            icon={lists[id].icon}
            label={lists[id].label}
            collapsed={collapsed}
            active={open === id}
            aria-expanded={open === id}
            aria-controls={open === id ? panelId : undefined}
            onClick={() => setOpen(open === id ? null : id)}
          />
        ))}
        {!collapsed && recent.length > 0 && (
          <div className="mt-1 hidden border-t border-line-subtle px-3.5 pt-3.5 pb-2.5 xl:block">
            <p className="type-data-s text-ink-muted uppercase">{hud.recent}</p>
            <ul className="mt-1.5">
              {recent.map((object) => (
                <li key={object.id}>
                  <button
                    type="button"
                    onClick={() => select(object.id)}
                    className="flex w-full items-center gap-2.5 rounded-sm py-1 text-left text-ink-secondary transition-colors duration-fast type-body-s hover:text-ink"
                  >
                    <Image
                      src={getArtwork(object).src}
                      alt=""
                      width={24}
                      height={24}
                      className="size-6 rounded-full object-cover"
                    />
                    <span className="truncate">{object.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GlassPanel>
      {open && (
        <ListPanel key={open} id={panelId} title={lists[open].label} onClose={() => setOpen(null)}>
          <ObjectList list={open} currentId={currentId} onSelect={select} />
        </ListPanel>
      )}
    </nav>
  );
}

interface NavButtonProps extends React.ComponentProps<"button"> {
  icon: Icon;
  label: string;
  collapsed: boolean;
  active: boolean;
}

function NavButton({ icon: IconComponent, label, collapsed, active, ...props }: NavButtonProps) {
  return (
    <button
      type="button"
      title={collapsed ? label : undefined}
      className={cn(
        "relative mb-1 flex h-10 w-full items-center gap-3 rounded-full px-3 text-left type-label-s transition-colors duration-fast last:mb-0 hover:bg-ink/8",
        active ? "bg-ink/10 text-ink" : "text-ink-secondary",
      )}
      {...props}
    >
      <IconComponent size={18} className={cn("shrink-0", active && "text-signal")} />
      <span className={cn("sr-only", !collapsed && "xl:not-sr-only")}>{label}</span>
    </button>
  );
}

interface ListPanelProps {
  id: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ListPanel({ id, title, onClose, children }: ListPanelProps) {
  useHotkey("Escape", onClose);
  return (
    <GlassPanel
      id={id}
      role="region"
      aria-label={title}
      strength="strong"
      className="z-10 flex max-h-[min(60dvh,520px)] w-75 flex-col p-2 motion-safe:animate-rise"
    >
      <div className="flex items-center justify-between py-1 pr-1 pl-3">
        <h2 className="type-label-m">{title}</h2>
        <IconButton
          icon={CloseIcon}
          label={`${title}: ${messages.common.close}`}
          variant="ghost"
          size="sm"
          onClick={onClose}
        />
      </div>
      <div className="min-h-0 overflow-y-auto">{children}</div>
    </GlassPanel>
  );
}
