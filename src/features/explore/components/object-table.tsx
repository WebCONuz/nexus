"use client";

import Image from "next/image";
import Link from "next/link";
import { getObjectHref, type CatalogObject } from "@/entities/catalog";
import { GalaxyDot, kindLabels, KindIcon, statusLabels } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { useDiscovery } from "@/features/discoveries";
import { getEntityArtwork } from "@/shared/config/assets";
import { BookmarkIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatCoordinates } from "@/shared/lib/format";
import { IconButton, StatusTag } from "@/shared/ui";

interface ObjectTableProps {
  objects: readonly CatalogObject[];
  /** Address of the preview, for objects without a page of their own. */
  getPreviewHref: (object: CatalogObject) => string | undefined;
}

/** The catalogue as dense rows. On phones the status moves under the name. */
export function ObjectTable({ objects, getPreviewHref }: ObjectTableProps) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Catalogue objects</caption>
      <thead className="type-data-s text-ink-muted uppercase max-md:sr-only">
        <tr className="border-b border-line [&>th]:px-3 [&>th]:py-3 [&>th]:font-normal">
          <th scope="col">Object</th>
          <th scope="col" className="max-lg:hidden">
            Type
          </th>
          <th scope="col" className="max-md:hidden">
            Galaxy
          </th>
          <th scope="col" className="max-xl:hidden">
            Coordinates
          </th>
          <th scope="col" className="max-md:hidden">
            Discovered
          </th>
          <th scope="col" className="max-md:hidden">
            Status
          </th>
          <th scope="col">
            <span className="sr-only">Save</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {objects.map((object) => (
          <ObjectRow key={object.id} object={object} previewHref={getPreviewHref(object)} />
        ))}
      </tbody>
    </table>
  );
}

interface ObjectRowProps {
  object: CatalogObject;
  previewHref: string | undefined;
}

function ObjectRow({ object, previewHref }: ObjectRowProps) {
  const { isSaved, toggleSaved } = useDiscovery(object);
  const artwork = getEntityArtwork(object.id, object.galaxyId);
  return (
    // The link in the first cell covers the whole row.
    <tr className="relative border-b border-line-subtle transition-colors duration-fast hover:bg-ink/4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-signal [&>td]:px-3 max-md:[&>td]:px-1.5">
      <th scope="row" className="w-full max-w-0 py-3 pr-3 font-normal md:pl-3 lg:w-2/5">
        <span className="flex items-center gap-3.5">
          <Image
            src={artwork.src}
            alt=""
            width={48}
            height={48}
            style={{ objectPosition: artwork.position }}
            className="size-12 shrink-0 rounded-md object-cover"
          />
          <span className="min-w-0">
            <Link
              href={previewHref ?? getObjectHref(object)}
              scroll={previewHref === undefined}
              className="block truncate type-card-title outline-none after:absolute after:inset-0"
            >
              {object.name}
            </Link>
            <span className="mt-0.5 block truncate text-ink-muted type-body-s">
              <span className="md:hidden">{statusLabels[object.status]} · </span>
              {object.classification}
            </span>
          </span>
        </span>
      </th>
      <td className="max-lg:hidden">
        <span className="flex items-center gap-2 whitespace-nowrap text-ink-secondary type-body-s">
          <KindIcon kind={object.kind} size={14} />
          {kindLabels[object.kind].one}
        </span>
      </td>
      <td className="max-md:hidden">
        <span className="flex items-center gap-2 whitespace-nowrap text-ink-secondary type-body-s">
          <GalaxyDot galaxyId={object.galaxyId} />
          {getGalaxy(object.galaxyId).name}
        </span>
      </td>
      <td className="type-data-s whitespace-nowrap text-ink-secondary max-xl:hidden">
        {object.coordinates ? formatCoordinates(object.coordinates, { compact: true }) : "—"}
      </td>
      <td className="type-data-s whitespace-nowrap text-ink-secondary max-md:hidden">
        {object.discovery ? `Cycle ${object.discovery.cycle}` : "—"}
      </td>
      <td className="whitespace-nowrap max-md:hidden">
        <StatusTag tone={object.status}>{statusLabels[object.status]}</StatusTag>
      </td>
      <td>
        <IconButton
          variant="ghost"
          size="sm"
          icon={BookmarkIcon}
          label={`Add ${object.name} to Discoveries`}
          active={isSaved}
          onClick={toggleSaved}
          iconClassName={cn(isSaved && "fill-current")}
        />
      </td>
    </tr>
  );
}
