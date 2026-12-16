"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/shared/motion/gsap";
import { drawTileEffect, getTileEffect } from "../model/tile-effects";

const MAX_DPR = 1.5;

/** 2D canvas over an artwork. It draws only while `active`, so idle tiles cost nothing. */
export function TileEffectCanvas({ objectId, active }: { objectId: string; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const started = useRef(0);
  const effect = getTileEffect(objectId);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!active || !element || !context) return;

    const { clientWidth: width, clientHeight: height } = element;
    const dpr = Math.min(window.devicePixelRatio, MAX_DPR);
    element.width = width * dpr;
    element.height = height * dpr;
    context.scale(dpr, dpr);
    const { color } = getComputedStyle(element);
    context.fillStyle = color;
    context.strokeStyle = color;

    const draw = (_time: number, deltaMs: number) => {
      started.current += deltaMs / 1000;
      drawTileEffect(context, effect, width, height, started.current);
    };
    gsap.ticker.add(draw);
    return () => gsap.ticker.remove(draw);
  }, [active, effect]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      style={{ color: `var(${effect.colour})`, opacity: active ? 1 : 0 }}
      className="pointer-events-none absolute inset-0 size-full mix-blend-screen transition-opacity duration-slow"
    />
  );
}
