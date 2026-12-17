"use client";

import Image from "next/image";
import Link from "next/link";
import {
  getObjectHref,
  getRelatedObjects,
  hasOwnPage,
  type CatalogObject,
} from "@/entities/catalog";
import {
  formatLocation,
  GalaxyDot,
  getArtwork,
  kindLabels,
  statusLabels,
  statusTones,
} from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { DiscoveryActions, VisitRecorder } from "@/features/discoveries";
import { useUnits } from "@/features/settings";
import { useIsMobile } from "@/shared/hooks";
import { messages } from "@/shared/i18n";
import { convertDistances } from "@/shared/lib/units";
import { BottomSheet, GlossaryText, Modal, StatCard, StatusPill } from "@/shared/ui";

const texts = messages.explore.preview;

interface ObjectPreviewProps {
  object: CatalogObject | undefined;
  /** Keeps the filters in the address when a related object opens in the preview. */
  getPreviewHref: (object: CatalogObject) => string | undefined;
  onClose: () => void;
}

/** Quick preview: a centred modal, or a bottom sheet on phones. The only detail view for objects without a page. */
export function ObjectPreview({ object, getPreviewHref, onClose }: ObjectPreviewProps) {
  const isMobile = useIsMobile();
  const overlay = {
    open: object !== undefined,
    onOpenChange: (open: boolean) => {
      if (!open) onClose();
    },
    title: object?.name ?? texts.title,
    description: object?.summary,
    hideTitle: true,
  };
  const content = object && <PreviewContent object={object} getPreviewHref={getPreviewHref} />;

  return isMobile ? (
    <BottomSheet {...overlay} initialSnap="full">
      {content}
    </BottomSheet>
  ) : (
    <Modal
      {...overlay}
      placement="center"
      floatingClose
      className="max-h-[min(88dvh,760px)] max-w-5xl rounded-2xl"
    >
      {content}
    </Modal>
  );
}

function PreviewContent({
  object,
  getPreviewHref,
}: Pick<ObjectPreviewProps, "getPreviewHref"> & { object: CatalogObject }) {
  const artwork = getArtwork(object);
  const units = useUnits();
  const metrics = "metrics" in object ? object.metrics : [];
  const tags = "tags" in object ? object.tags : [];
  return (
    <div className="min-h-0 md:grid md:grid-cols-[5fr_6fr] md:grid-rows-[minmax(0,1fr)]">
      <VisitRecorder id={object.id} />
      <div className="relative h-60 bg-scene max-md:-mx-6 md:h-auto md:min-h-120">
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 900px"
          style={{ objectPosition: artwork.position }}
          className={artwork.fit === "contain" ? "bg-black object-contain" : "object-cover"}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-panel md:inset-y-0 md:right-0 md:left-auto md:h-auto md:w-1/3 md:bg-linear-to-r" />
      </div>
      <div
        data-lenis-prevent
        className="relative -mt-10 space-y-6 md:mt-0 md:overflow-y-auto md:p-10 md:pl-6"
      >
        <div className="flex flex-wrap gap-2">
          <StatusPill tone={statusTones[object.status]}>{statusLabels[object.status]}</StatusPill>
          {tags.map((tag) => (
            <StatusPill key={tag} tone="neutral">
              {tag}
            </StatusPill>
          ))}
        </div>
        <div>
          <p className="type-overline text-ink-muted">{texts.kind(kindLabels[object.kind].one)}</p>
          <p className="mt-2 type-h2">{object.name}</p>
          <p className="mt-2 flex items-center gap-2 text-ink-secondary type-body-s">
            {object.galaxyId && <GalaxyDot galaxyId={object.galaxyId} />}
            {[object.galaxyId && getGalaxy(object.galaxyId).name, object.classification]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="mt-2 type-data-s text-ink-muted">{formatLocation(object, units)}</p>
        </div>
        <p className="text-ink-secondary type-body-m">
          <GlossaryText>
            {convertDistances(object.description ?? object.summary, units)}
          </GlossaryText>
        </p>
        {metrics.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {metrics.map(({ label, value }) => (
              <StatCard
                key={label}
                label={label}
                value={convertDistances(value, units)}
                className="px-3.5 whitespace-nowrap [&>p:last-child]:text-[19px]"
              />
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <DiscoveryActions object={{ id: object.id, name: object.name }} />
        </div>
        <div>
          <h3 className="type-overline text-ink-muted">{texts.related}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {getRelatedObjects(object).map((related) => (
              <li key={related.id}>
                <Link
                  href={getPreviewHref(related) ?? getObjectHref(related)}
                  scroll={hasOwnPage(related)}
                  className="block rounded-full border border-line px-4 py-2 type-label-s transition-colors duration-fast hover:bg-ink/8"
                >
                  {related.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
