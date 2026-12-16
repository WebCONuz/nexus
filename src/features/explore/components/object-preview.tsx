"use client";

import Image from "next/image";
import Link from "next/link";
import { getObjectHref, getRelatedObjects, type CatalogObject } from "@/entities/catalog";
import { GalaxyDot, kindLabels, statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { DiscoveryActions } from "@/features/discoveries";
import { getEntityArtwork } from "@/shared/config/assets";
import { useIsMobile } from "@/shared/hooks";
import { formatCoordinates } from "@/shared/lib/format";
import { BottomSheet, Drawer, StatCard, StatusPill } from "@/shared/ui";

interface ObjectPreviewProps {
  object: CatalogObject | undefined;
  onClose: () => void;
}

/** Quick preview. The only detail view for moons, anomalies and artifacts. */
export function ObjectPreview({ object, onClose }: ObjectPreviewProps) {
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
  const content = object && <PreviewContent object={object} />;

  return isMobile ? (
    <BottomSheet {...overlay} initialSnap="full">
      {content}
    </BottomSheet>
  ) : (
    <Drawer {...overlay}>{content}</Drawer>
  );
}

function PreviewContent({ object }: { object: CatalogObject }) {
  const artwork = getEntityArtwork(object.id, object.galaxyId);
  const metrics = object.kind === "anomaly" ? object.metrics : [];
  return (
    <>
      <div className="relative h-60 bg-scene max-md:-mx-6 md:h-90">
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 520px"
          style={{ objectPosition: artwork.position }}
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-panel" />
      </div>
      <div className="relative -mt-10 space-y-6 md:px-8 md:pb-8">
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
        </div>
        <p className="text-ink-secondary type-body-m">{object.description ?? object.summary}</p>
        {metrics.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            {metrics.map((metric) => (
              <StatCard key={metric.label} {...metric} />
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
                  href={getObjectHref(related)}
                  className="block rounded-full border border-line px-4 py-2 type-label-s transition-colors duration-fast hover:bg-ink/8"
                >
                  {related.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
