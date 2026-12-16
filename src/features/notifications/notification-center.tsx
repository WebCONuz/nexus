"use client";

import { Popover } from "radix-ui";
import { BellIcon } from "@/shared/icons";
import { GlowDot, type StatusTone } from "@/shared/ui";

const notifications: { id: string; title: string; detail: string; tone: StatusTone }[] = [
  {
    id: "new-signal",
    title: "New signal in Unknown",
    detail: "The Vey Shard is transmitting again.",
    tone: "new-signal",
  },
  {
    id: "umbra-clearance",
    title: "Umbra clearance pending",
    detail: "The Hollow Eye · under review.",
    tone: "partial",
  },
  {
    id: "star-walker",
    title: "Achievement: Star Walker",
    detail: "You charted 50 star systems.",
    tone: "info",
  },
];

/** TODO(notifications): read state, and entries raised by the discoveries store. */
export function NotificationCenter() {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Notifications, ${notifications.length} new`}
        className="glass relative flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast"
      >
        <BellIcon />
        <span
          aria-hidden
          className="absolute top-2 right-2 size-2 rounded-full bg-signal shadow-glow-signal"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={12}
          aria-label="Notifications"
          className="z-50 w-[min(380px,calc(100vw-32px))] rounded-xl border border-line bg-panel shadow-overlay"
        >
          <h2 className="border-b border-line-subtle px-5 py-4 type-label-m">Notifications</h2>
          <ul className="divide-y divide-line-subtle">
            {notifications.map(({ id, title, detail, tone }) => (
              <li key={id} className="flex items-start gap-3 px-5 py-3.5">
                <GlowDot tone={tone} className="mt-2" />
                <div>
                  <p className="type-label-s">{title}</p>
                  <p className="text-ink-muted type-body-s">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
