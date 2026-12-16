"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3, type Group } from "three";
import { projectedRadius } from "../model/view";

const MARGIN = 1.14;
const MIN_SIZE = 44;
const centre = new Vector3();

interface ReticleProps {
  radius: number;
  tag: string;
  readout?: string;
}

/** Corner brackets that stay tight around the locked world at any zoom. */
export function Reticle({ radius, tag, readout }: ReticleProps) {
  const anchor = useRef<Group>(null);
  const frame = useRef<HTMLDivElement>(null);

  useFrame(({ camera, size }) => {
    const element = frame.current;
    if (!element || !anchor.current) return;
    const distance = camera.position.distanceTo(anchor.current.getWorldPosition(centre));
    const side = Math.max(MIN_SIZE, 2 * MARGIN * projectedRadius(radius, distance, size.height));
    element.style.width = `${side}px`;
    element.style.height = `${side}px`;
    // Closer than this the brackets leave the screen.
    element.style.opacity = side > size.height * 1.1 ? "0" : "1";
  });

  return (
    <group ref={anchor}>
      <Html center zIndexRange={[3, 0]} wrapperClass="pointer-events-none">
        <div ref={frame} aria-hidden className="relative transition-opacity duration-base">
          <span className="absolute top-0 left-0 size-7 max-h-1/3 max-w-1/3 border-t border-l border-signal" />
          <span className="absolute top-0 right-0 size-7 max-h-1/3 max-w-1/3 border-t border-r border-signal" />
          <span className="absolute bottom-0 left-0 size-7 max-h-1/3 max-w-1/3 border-b border-l border-signal" />
          <span className="absolute right-0 bottom-0 size-7 max-h-1/3 max-w-1/3 border-r border-b border-signal" />
          <span className="absolute bottom-[calc(100%+10px)] left-0 flex h-7.5 items-center gap-2.5 rounded-full border border-line bg-canvas/60 px-3 type-data-s whitespace-nowrap uppercase backdrop-blur-md max-md:hidden">
            <span className="size-1.5 rounded-full bg-signal" />
            {tag}
          </span>
          {readout && (
            <span className="absolute top-[calc(100%+10px)] left-0 type-data-s whitespace-pre text-ink-muted uppercase max-md:hidden">
              {readout}
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}
