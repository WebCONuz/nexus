"use client";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { useReducedMotion } from "@/shared/motion";
import { graphEdges } from "../model/graph";
import {
  boxes,
  keepInside,
  settled,
  stepBodies,
  type Body,
  type BoxName,
} from "../model/simulation";

/** Pixels of travel before a press becomes a drag. Until then it may still be a click. */
const DRAG_THRESHOLD = 4;
/** Heat that is left after each frame, once nothing is held. */
const COOLING = 0.97;

/**
 * Lets a mouse or pen pull a node, with the rest of the graph following. Positions are written to
 * the elements directly, because they change on every frame. Touch belongs to the page scroll.
 */
export function useGraphMotion(frame: RefObject<HTMLElement | null>, boxName: BoxName) {
  const reduced = useReducedMotion();
  const bodies = useRef<Body[] | null>(null);
  const heat = useRef(0);
  const request = useRef(0);
  const press = useRef<{ index: number; x: number; y: number; dragging: boolean } | null>(null);
  /** The click that ends a drag selects nothing. */
  const dragged = useRef(false);

  useEffect(() => () => cancelAnimationFrame(request.current), []);

  const box = boxes[boxName];
  const getBodies = () => (bodies.current ??= settled[boxName].map((body) => ({ ...body })));

  const draw = () => {
    const current = getBodies();
    const nodes = frame.current?.querySelectorAll<HTMLElement>("[data-node]");
    nodes?.forEach((element, index) => {
      const body = current[index];
      if (!body) return;
      element.style.left = `${(body.x / box.width) * 100}%`;
      element.style.top = `${(body.y / box.height) * 100}%`;
    });
    const lines = frame.current?.querySelectorAll("line");
    lines?.forEach((line, index) => {
      const [from, to] = graphEdges[index] ?? [];
      const a = from === undefined ? undefined : current[from];
      const b = to === undefined ? undefined : current[to];
      if (!a || !b) return;
      line.setAttribute("x1", String(a.x));
      line.setAttribute("y1", String(a.y));
      line.setAttribute("x2", String(b.x));
      line.setAttribute("y2", String(b.y));
    });
  };

  const run = () => {
    cancelAnimationFrame(request.current);
    const tick = () => {
      stepBodies(getBodies(), box, heat.current);
      draw();
      heat.current = press.current?.dragging ? 0.6 : heat.current * COOLING;
      if (heat.current > 0.01) request.current = requestAnimationFrame(tick);
    };
    request.current = requestAnimationFrame(tick);
  };

  const release = () => {
    const held = press.current;
    press.current = null;
    if (!held?.dragging) return;
    const body = getBodies()[held.index];
    if (body) body.held = false;
  };

  return {
    draggable: !reduced,
    wasDragged: () => dragged.current,
    getHandlers: (index: number) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        dragged.current = false;
        if (reduced || event.button !== 0 || event.pointerType === "touch") return;
        press.current = { index, x: event.clientX, y: event.clientY, dragging: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const current = press.current;
        const bounds = frame.current?.getBoundingClientRect();
        const body = getBodies()[index];
        if (!current || !bounds || !body) return;
        if (!current.dragging) {
          const travel = Math.hypot(event.clientX - current.x, event.clientY - current.y);
          if (travel < DRAG_THRESHOLD) return;
          current.dragging = true;
          dragged.current = true;
          body.held = true;
          heat.current = 0.6;
          run();
        }
        const x = ((event.clientX - bounds.left) / bounds.width) * box.width;
        const y = ((event.clientY - bounds.top) / bounds.height) * box.height;
        Object.assign(body, keepInside(x, y, box));
      },
      onPointerUp: release,
      onPointerCancel: release,
    }),
  };
}
