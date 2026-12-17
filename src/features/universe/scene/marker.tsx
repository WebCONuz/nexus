"use client";

import { Html } from "@react-three/drei";
import { useState } from "react";
import { useUnits, type Settings } from "@/features/settings";
import { convertDistances } from "@/shared/lib/units";
import { MarkerTag } from "../hud/marker-tag";
import type { MapMarker } from "../model/markers";

interface MarkerProps {
  marker: MapMarker;
  selected?: boolean;
  labelMode: Settings["labelMode"];
  onSelect: (id: string) => void;
}

/** A marker in the scene. It stays the same size at any distance. */
export function Marker({ marker, selected, labelMode, onSelect }: MarkerProps) {
  const [hovered, setHovered] = useState(false);
  const unit = useUnits();
  return (
    <Html position={[...marker.position]} center zIndexRange={[4, 0]} wrapperClass="select-none">
      <MarkerTag
        marker={marker}
        note={convertDistances(marker.note, unit)}
        selected={selected}
        labelled={labelMode === "always"}
        hovered={hovered && labelMode !== "off"}
        onHover={setHovered}
        onSelect={onSelect}
      />
    </Html>
  );
}
