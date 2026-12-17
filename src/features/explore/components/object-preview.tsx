"use client";

import Image from "next/image";
import Link from "next/link";
import {
  getObjectHref,
  getRelatedObjects,
  hasOwnPage,
  type CatalogObject,
} from "@/entities/catalog";
import { getAnomalyMetrics } from "@/entities/anomaly";
import { GalaxyDot, kindLabels, statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { DiscoveryActions, VisitRecorder } from "@/features/discoveries";
import { useUnits } from "@/features/settings";
import { getEntityArtwork } from "@/shared/config/assets";
import { useIsMobile } from "@/shared/hooks";
import { formatCoordinates } from "@/shared/lib/format";
import { BottomSheet, Modal, StatCard, StatusPill } from "@/shared/ui";

interface ObjectPreviewProps {
  object: CatalogObject | undefined;
  /** Keeps the filters in the address when a related object opens in the preview. */
  getPreviewHref: (object: CatalogObject) => string | undefined;
  onClose: () => void;
}

/** Quick preview: a centred modal, or a bottom sheet on phones. The only detail view for moons, anomalies and artifacts. */
export function ObjectPreview({ object, getPreviewHref, onClose }: ObjectPreviewProps) {
  const isMobile = useIsMobile();
  const overlay = {
    open: object !== undefined,
    onOpenChange: (open: boolean) => {
      if (!open) onClose();
    },
    title: object?.name ?? "Object preview",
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
  const artwork = getEntityArtwork(object.id, object.galaxyId);
  const units = useUnits();
  const metrics = object.kind === "anomaly" ? getAnomalyMetrics(object, units) : [];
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
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-panel md:inset-y-0 md:right-0 md:left-auto md:h-auto md:w-1/3 md:bg-linear-to-r" />
      </div>
      <div
        data-lenis-prevent
        className="relative -mt-10 space-y-6 md:mt-0 md:overflow-y-auto md:p-10 md:pl-6"
      >
        <StatusPill tone={object.status}>{statusLabels[object.status]}</StatusPill>
        <div>
          <p className="type-overline text-ink-muted">{kindLabels[object.kind].one} · Preview</p>
          <p className="mt-2 type-h2">{object.name}</p>
          <p className="mt-2 flex items-center gap-2 text-ink-secondary type-body-s">
            <GalaxyDot galaxyId={object.galaxyId} />
            {getGalaxy(object.galaxyId).name} · {object.classification}
          </p>
          {object.coordinates && (
            <p className="mt-2 type-data-s text-ink-muted">
              {formatCoordinates(object.coordinates)}
            </p>
          )}
          {object.discovery && (
            <p className="mt-1 type-data-s text-ink-muted">
              Discovered in cycle {object.discovery.cycle}
            </p>
          )}
        </div>
        <p className="text-ink-secondary type-body-m">{object.description ?? object.summary}</p>
        {metrics.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {metrics.map((metric) => (
              <StatCard
                key={metric.label}
                {...metric}
                className="px-3.5 whitespace-nowrap [&>p:last-child]:text-[19px]"
              />
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <DiscoveryActions object={{ id: object.id, name: object.name }} />
        </div>
        <div>
          <h3 className="type-overline text-ink-muted">Related objects</h3>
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
