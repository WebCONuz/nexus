"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import type { ChartPoint } from "../model/chart";
import {
  homeView,
  panBy,
  toChart,
  ZOOM,
  zoomAround,
  type ChartView,
  type ChartWindow,
} from "../model/chart-view";

/** Pixels of travel before a press becomes a drag. Until then it may still be a click. */
const DRAG_THRESHOLD = 4;

const locate = (element: HTMLElement, event: { clientX: number; clientY: number }) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return {
    pixel: { x: event.clientX - left, y: event.clientY - top } satisfies ChartPoint,
    window: { width, height } satisfies ChartWindow,
  };
};

/**
 * Pan with a drag, zoom with a pinch or Ctrl + wheel. The plain wheel and vertical swipes belong
 * to the page.
 */
export function useChartView(frame: RefObject<HTMLElement | null>) {
  const [view, setView] = useState<ChartView>(homeView);
  /** Changes made with a button glide. Anything under a pointer has to be immediate. */
  const [gliding, setGliding] = useState(false);
  const [cursor, setCursor] = useState<ChartPoint>();
  const pointers = useRef(new Map<number, ChartPoint>());
  const dragging = useRef(false);

  const glide = (next: (view: ChartView) => ChartView) => {
    setGliding(true);
    setView(next);
  };

  // React listens to wheel events passively, and a passive listener cannot stop the page zoom.
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const zoom = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const { pixel, window } = locate(element, event);
      setGliding(false);
      setView((current) => zoomAround(current, Math.exp(-event.deltaY * 0.005), pixel, window));
    };
    element.addEventListener("wheel", zoom, { passive: false });
    return () => element.removeEventListener("wheel", zoom);
  }, [frame]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const { pixel, window } = locate(event.currentTarget, event);
    if (event.pointerType === "mouse") setCursor(toChart(view, pixel, window));

    const last = pointers.current.get(event.pointerId);
    if (!last) return;
    const now = { x: event.clientX, y: event.clientY };
    if (!dragging.current) {
      if (Math.hypot(now.x - last.x, now.y - last.y) < DRAG_THRESHOLD) return;
      dragging.current = true;
      // From here on the marker under the pointer gets no click.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    pointers.current.set(event.pointerId, now);
    setGliding(false);

    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    if (!other) {
      setView((current) => panBy(current, now.x - last.x, now.y - last.y, window));
      return;
    }
    const spread = (point: ChartPoint) => Math.hypot(point.x - other.x, point.y - other.y);
    const middle = locate(event.currentTarget, {
      clientX: (now.x + other.x) / 2,
      clientY: (now.y + other.y) / 2,
    }).pixel;
    const factor = spread(now) / Math.max(spread(last), 1);
    setView((current) => zoomAround(current, factor, middle, window));
  };

  const endPointer = (event: PointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size === 0) dragging.current = false;
  };

  return {
    view,
    gliding,
    /** Where the mouse is, or undefined without one. */
    cursor,
    glide,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        setCursor(undefined);
        // A captured pointer reports here only once it has been let go.
        endPointer(event);
      },
      onDoubleClick: (event: React.MouseEvent<HTMLElement>) => {
        const { pixel, window } = locate(event.currentTarget, event);
        glide((current) => zoomAround(current, ZOOM.step, pixel, window));
      },
    },
  };
}
