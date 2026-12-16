"use client";

import { Html } from "@react-three/drei";
import { useState } from "react";
import type { CatalogObject } from "@/entities/catalog";
import type { Settings } from "@/features/settings";
import { MarkerTag } from "../hud/marker-tag";
import type { Point } from "../model/layout";

interface MarkerProps {
  object: CatalogObject;
  position: Point;
  selected?: boolean;
  labelMode: Settings["labelMode"];
  onSelect: (id: string) => void;
}

/** A marker in the scene. It stays the same size at any distance. */
export function Marker({ object, position, selected, labelMode, onSelect }: MarkerProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <Html position={[...position]} center zIndexRange={[4, 0]} wrapperClass="select-none">
      <MarkerTag
        object={object}
        selected={selected}
        labelled={labelMode === "always"}
        hovered={hovered && labelMode !== "off"}
        onHover={setHovered}
        onSelect={onSelect}
      />
    </Html>
  );
}
