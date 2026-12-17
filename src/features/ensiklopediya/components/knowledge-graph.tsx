"use client";

import { useRef, useState } from "react";
import { useIsMobile } from "@/shared/hooks";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { ButtonLink, GlassPanel } from "@/shared/ui";
import {
  countConnections,
  getGraphNode,
  graphEdges,
  graphNodes,
  type GraphNode,
  type NodeGroup,
} from "../model/graph";
import { boxes, settled, type BoxName } from "../model/simulation";
import { useGraphMotion } from "./use-graph-motion";

const texts = messages.encyclopedia.graph;

const dotColour: Record<NodeGroup, string> = {
  article: "bg-signal",
  place: "bg-azure",
  find: "bg-violet",
};

interface KnowledgeGraphProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Articles and objects with their connections, and the record of the selected one. */
export function KnowledgeGraph({ selectedId, onSelect }: KnowledgeGraphProps) {
  const boxName = useIsMobile() ? "tall" : "wide";
  return (
    <div className="mt-10 overflow-hidden rounded-xl border border-line-subtle bg-scene lg:grid lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* The two layouts share nothing, so a change starts over. */}
      <GraphCanvas key={boxName} boxName={boxName} selectedId={selectedId} onSelect={onSelect} />
      <NodePanel node={getGraphNode(selectedId)} onSelect={onSelect} />
    </div>
  );
}

function GraphCanvas({
  boxName,
  selectedId,
  onSelect,
}: KnowledgeGraphProps & { boxName: BoxName }) {
  const frame = useRef<HTMLDivElement>(null);
  const { draggable, wasDragged, getHandlers } = useGraphMotion(frame, boxName);
  const [hoveredId, setHoveredId] = useState<string>();
  const { width, height } = boxes[boxName];
  const bodies = settled[boxName];
  const focus = getGraphNode(hoveredId ?? selectedId);
  const isNear = (id: string) => id === focus.id || focus.neighbourIds.includes(id);

  return (
    <div>
      <div
        ref={frame}
        data-part="graph"
        className="relative select-none"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${width} ${height}`}
          className="pointer-events-none absolute inset-0 size-full"
        >
          {graphEdges.map(([from, to]) => {
            const [a, b] = [bodies[from], bodies[to]];
            const active = [graphNodes[from]?.id, graphNodes[to]?.id].includes(focus.id);
            return (
              <line
                key={`${from}-${to}`}
                x1={a?.x}
                y1={a?.y}
                x2={b?.x}
                y2={b?.y}
                vectorEffect="non-scaling-stroke"
                className={cn(
                  "transition-[stroke] duration-base",
                  active ? "stroke-signal/80" : "stroke-ink/14",
                )}
              />
            );
          })}
        </svg>
        <ul aria-label={texts.nodes}>
          {graphNodes.map((node, index) => {
            const { id, name, group, neighbourIds } = node;
            const selected = id === selectedId;
            const body = bodies[index];
            const place = (body?.x ?? 0) / width;
            return (
              <li
                key={id}
                data-node={id}
                className={cn("absolute size-0", id === focus.id && "z-10")}
                style={{
                  left: `${place * 100}%`,
                  top: `${((body?.y ?? 0) / height) * 100}%`,
                }}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-label={texts.connections(name, neighbourIds.length)}
                  onClick={(event) => {
                    // A click from the keyboard has no detail, and never ends a drag.
                    if (event.detail === 0 || !wasDragged()) onSelect(id);
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHoveredId(id);
                  }}
                  onPointerLeave={() => setHoveredId(undefined)}
                  {...getHandlers(index)}
                  className={cn(
                    "group absolute flex size-9 -translate-1/2 items-center justify-center rounded-full transition-opacity duration-base",
                    !isNear(id) && "opacity-45",
                    draggable && "cursor-grab active:cursor-grabbing",
                  )}
                >
                  <span
                    style={{
                      width: 8 + neighbourIds.length * 2,
                      height: 8 + neighbourIds.length * 2,
                    }}
                    className={cn(
                      "rounded-full transition-[box-shadow,scale] duration-fast group-hover:scale-120",
                      dotColour[group],
                      selected && "ring-2 ring-ink ring-offset-4 ring-offset-scene",
                    )}
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute top-full type-data-s whitespace-nowrap text-shadow-[0_0_6px_var(--nx-space-black)]",
                      // Phones have no room for a centred label at the edge.
                      boxName === "tall" && place < 0.25 && "left-1",
                      boxName === "tall" && place > 0.75 && "right-1",
                      isNear(id) ? "text-ink" : "text-ink-secondary",
                      // The panel below names the neighbours.
                      id !== focus.id && "max-md:hidden",
                    )}
                  >
                    {name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 pb-5 type-data-s text-ink-muted">
        {Object.entries(texts.groups).map(([group, label]) => (
          <span key={group} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn("size-2 rounded-full", dotColour[group as NodeGroup])}
            />
            {label}
          </span>
        ))}
        {draggable && <span className="ml-auto uppercase max-md:hidden">{texts.drag}</span>}
      </div>
    </div>
  );
}

function NodePanel({ node, onSelect }: { node: GraphNode; onSelect: (id: string) => void }) {
  const { direct, indirect } = countConnections(node);
  return (
    <GlassPanel
      role="region"
      aria-live="polite"
      aria-label={texts.selected}
      className="flex flex-col rounded-none border-line-subtle p-6 max-lg:border-t lg:border-l"
    >
      <p className="type-data-s text-ink-muted uppercase">{node.kind}</p>
      <h3 className="mt-2 type-h3">{node.name}</h3>
      <p className="mt-3 text-ink-secondary type-body-s">{node.summary}</p>
      <p className="mt-3 type-data-s text-ink-muted">{texts.summary(direct, indirect)}</p>
      <p className="mt-6 type-data-s text-ink-muted uppercase">{texts.connected}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {node.neighbourIds.map(getGraphNode).map(({ id, name, group }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 type-label-s transition-colors duration-fast hover:bg-ink/8"
            >
              <span aria-hidden className={cn("size-1.5 rounded-full", dotColour[group])} />
              {name}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <ButtonLink href={node.href} variant="glass" size="sm" icon={ArrowRightIcon} fullWidth>
          {node.group === "article" ? texts.read : texts.open}
        </ButtonLink>
      </div>
    </GlassPanel>
  );
}
