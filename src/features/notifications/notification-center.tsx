"use client";

import Link from "next/link";
import { Popover } from "radix-ui";
import { useState } from "react";
import { useTranslation } from "@/features/settings";
import { BellIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatTimeAgo } from "@/shared/lib/format";
import { GlowDot } from "@/shared/ui";
import { bulletins, getMilestone, type Notice } from "./model/notices";
import { useNotificationsStore } from "./model/store";
import { useMilestones } from "./use-milestones";

/** Milestones first, then the news. `at` is missing for news, which has no time of its own. */
function useNotifications(): (Notice & { at?: number; read: boolean })[] {
  const raised = useNotificationsStore((state) => state.raised);
  const readIds = useNotificationsStore((state) => state.readIds);
  const own = raised.flatMap(({ id, at }) => {
    const milestone = getMilestone(id);
    return milestone ? [{ ...milestone, at }] : [];
  });
  return [...own, ...bulletins].map((notice) => ({ ...notice, read: readIds.includes(notice.id) }));
}

export function NotificationCenter() {
  useMilestones();
  const { t, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const unread = useNotifications().filter(({ read }) => !read).length;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={
          unread > 0 ? `${t("Notifications")}, ${unread} ${t("new")}` : t("Notifications")
        }
        className="glass relative flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast"
      >
        <BellIcon />
        {unread > 0 && (
          <span
            aria-hidden
            data-part="unread"
            className="absolute top-2 right-2 size-2 rounded-full bg-signal shadow-glow-signal"
          />
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          lang={language}
          align="end"
          sideOffset={12}
          aria-label={t("Notifications")}
          className="z-50 flex max-h-(--radix-popover-content-available-height) w-[min(380px,calc(100vw-32px))] flex-col rounded-xl border border-line bg-panel shadow-overlay"
        >
          <NotificationList onNavigate={() => setOpen(false)} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Mounted with the panel, so the times are counted from when it opens. */
function NotificationList({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation();
  const notifications = useNotifications();
  const markRead = useNotificationsStore((state) => state.markRead);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const [now] = useState(() => Date.now());
  const allRead = notifications.every(({ read }) => read);

  return (
    <>
      <div className="flex items-center justify-between gap-4 border-b border-line-subtle px-5 py-4">
        <h2 className="type-label-m">{t("Notifications")}</h2>
        <button
          type="button"
          // Not `disabled`: that would drop the keyboard focus out of the panel.
          aria-disabled={allRead}
          onClick={markAllRead}
          className="type-label-s text-signal transition-opacity duration-fast aria-disabled:opacity-38"
        >
          {t("Mark all as read")}
        </button>
      </div>
      <ul
        lang="en"
        data-lenis-prevent
        className="min-h-0 divide-y divide-line-subtle overflow-y-auto"
      >
        {notifications.map(({ id, title, detail, tone, href, at, read }) => (
          <li key={id} data-read={read}>
            <Link
              href={href}
              onClick={() => {
                markRead(id);
                onNavigate();
              }}
              className="flex items-start gap-3 px-5 py-3.5 transition-colors duration-fast hover:bg-ink/5 focus-visible:-outline-offset-2"
            >
              <GlowDot tone={tone} className={cn("mt-2", read && "invisible")} />
              <span className="min-w-0 grow">
                {!read && <span className="sr-only">Unread: </span>}
                <span className={cn("block type-label-s", read && "text-ink-secondary")}>
                  {title}
                </span>
                <span className="block text-ink-muted type-body-s">{detail}</span>
              </span>
              {at !== undefined && (
                <time
                  dateTime={new Date(at).toISOString()}
                  className="mt-0.5 shrink-0 type-data-s text-ink-muted"
                >
                  {formatTimeAgo(at, now)}
                </time>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
