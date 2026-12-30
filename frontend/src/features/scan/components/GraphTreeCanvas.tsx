"use client";

import { useMemo, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DiscoveredEndpoint } from "../types";

interface Props {
  endpoints: DiscoveredEndpoint[];
  selectedId: string | null;
  collapsedIds: Record<string, boolean>;
  onToggleCollapse: (id: string) => void;
  onSelect: (ep: DiscoveredEndpoint) => void;
}

interface PositionedNode {
  ep: DiscoveredEndpoint;
  x: number;
  y: number;
  parent: PositionedNode | null;
  hiddenChildCount: number;
  hasChildren: boolean;
}

const NODE_RADIUS = 22;
const H_GAP = 118;
const V_GAP = 104;

function layoutTree(
  endpoints: DiscoveredEndpoint[],
  collapsedIds: Record<string, boolean>,
): { nodes: PositionedNode[]; width: number; height: number } {
  if (endpoints.length === 0) return { nodes: [], width: 480, height: 300 };

  const byId = new Map(endpoints.map((ep) => [ep.id, ep]));
  const childrenMap = new Map<string | null, DiscoveredEndpoint[]>();
  for (const ep of endpoints) {
    const parentKey = ep.parentId && byId.has(ep.parentId) ? ep.parentId : null;
    const list = childrenMap.get(parentKey) ?? [];
    list.push(ep);
    childrenMap.set(parentKey, list);
  }

  const roots = childrenMap.get(null) ?? [endpoints[0]];
  let cursorX = 0;
  const leafIndex = new Map<string, number>();
  const depthMap = new Map<string, number>();

  function measure(ep: DiscoveredEndpoint, depth: number): [number, number] {
    depthMap.set(ep.id, depth);
    const kids = childrenMap.get(ep.id) ?? [];
    const isCollapsed = Boolean(collapsedIds[ep.id]);

    if (kids.length === 0 || isCollapsed) {
      const x = cursorX * H_GAP + 80;
      cursorX += 1;
      leafIndex.set(ep.id, x);
      return [x, x];
    }

    const bounds = kids.map((child) => measure(child, depth + 1));
    const minX = bounds[0][0];
    const maxX = bounds[bounds.length - 1][1];
    const x = (minX + maxX) / 2;
    leafIndex.set(ep.id, x);
    return [minX, maxX];
  }

  roots.forEach((root, idx) => {
    if (idx > 0) cursorX += 0.6;
    measure(root, 0);
  });

  const positioned = new Map<string, PositionedNode>();
  let maxX = 360;
  let maxY = 240;

  function build(ep: DiscoveredEndpoint, parent: PositionedNode | null) {
    const x = leafIndex.get(ep.id) ?? 80;
    const y = (depthMap.get(ep.id) ?? 0) * V_GAP + 68;
    const kids = childrenMap.get(ep.id) ?? [];
    const isCollapsed = Boolean(collapsedIds[ep.id]);

    const node: PositionedNode = {
      ep,
      x,
      y,
      parent,
      hiddenChildCount: isCollapsed ? kids.length : 0,
      hasChildren: kids.length > 0,
    };
    positioned.set(ep.id, node);

    maxX = Math.max(maxX, x + 96);
    maxY = Math.max(maxY, y + 84);

    if (!isCollapsed) {
      for (const child of kids) build(child, node);
    }
  }

  roots.forEach((root) => build(root, null));

  return {
    nodes: Array.from(positioned.values()),
    width: maxX,
    height: maxY,
  };
}

export function GraphTreeCanvas({
  endpoints,
  selectedId,
  collapsedIds,
  onToggleCollapse,
  onSelect,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);

  const { nodes, width, height } = useMemo(
    () => layoutTree(endpoints, collapsedIds),
    [endpoints, collapsedIds],
  );

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-node-interactive='true']"))
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragOrigin.current) return;
    setPan({
      x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
      y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
    });
  }

  function handlePointerUp() {
    dragOrigin.current = null;
    setDragging(false);
  }

  function resetView() {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }

  return (
    <div className="relative flex h-full min-h-[340px] w-full flex-col overflow-hidden rounded-xl border border-border/70 bg-background/70">
      {/* Floating canvas controls */}
      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-xl border border-border/80 bg-card/90 p-1 backdrop-blur-sm">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
          aria-label="Zoom in"
          className="h-7 w-7 rounded-lg"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.15).toFixed(2)))}
          aria-label="Zoom out"
          className="h-7 w-7 rounded-lg"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={resetView}
          aria-label="Reset view"
          className="h-7 w-7 rounded-lg"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="pointer-events-none absolute bottom-2.5 left-3 z-10 rounded-md bg-card/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
        Drag to pan · {Math.round(zoom * 100)}%
      </div>

      {/* Interactive drag surface */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex-1 touch-none select-none overflow-hidden ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <svg
          width={Math.max(width * zoom + 160, 640)}
          height={Math.max(height * zoom + 120, 420)}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
          className="overflow-visible"
        >
          {/* Edges */}
          {nodes.map((node) => {
            if (!node.parent) return null;
            const startY = node.parent.y + NODE_RADIUS;
            const endY = node.y - NODE_RADIUS;
            const midY = (startY + endY) / 2;
            const d = `M ${node.parent.x} ${startY} C ${node.parent.x} ${midY}, ${node.x} ${midY}, ${node.x} ${endY}`;

            return (
              <path
                key={`edge-${node.parent.ep.id}-${node.ep.id}`}
                d={d}
                fill="none"
                stroke="var(--banner-tail-stroke)"
                strokeOpacity={0.65}
                strokeWidth={1.75}
              />
            );
          })}

          {/* Circular nodes */}
          {nodes.map((node) => {
            const active = node.ep.id === selectedId;
            const hasAlerts = node.ep.alertsCount > 0;
            const label =
              node.ep.path === "/"
                ? "/"
                : `/${node.ep.path.split("/").filter(Boolean).pop() ?? ""}`;

            return (
              <g
                key={node.ep.id}
                transform={`translate(${node.x}, ${node.y})`}
                data-node-interactive="true"
                onClick={() => onSelect(node.ep)}
                className="cursor-pointer"
              >
                <circle
                  r={NODE_RADIUS}
                  fill={active ? "var(--primary)" : "var(--card)"}
                  stroke={
                    active
                      ? "var(--primary)"
                      : hasAlerts
                        ? "var(--gold)"
                        : "var(--teal)"
                  }
                  strokeWidth={active ? 2.75 : 2}
                />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill={
                    active ? "var(--primary-foreground)" : "var(--foreground)"
                  }
                  className="pointer-events-none font-mono text-[10px] font-semibold"
                >
                  {label.slice(0, 7)}
                </text>

                {/* Method + status caption below circle */}
                <text
                  y={NODE_RADIUS + 14}
                  textAnchor="middle"
                  fill="var(--muted-foreground)"
                  className="pointer-events-none font-mono text-[9px]"
                >
                  {node.ep.method} · {node.ep.statusCode}
                </text>

                {/* Collapsible subtree toggle badge */}
                {node.hasChildren && (
                  <g
                    transform={`translate(${NODE_RADIUS - 3}, ${-NODE_RADIUS + 3})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCollapse(node.ep.id);
                    }}
                  >
                    <circle
                      r={9.5}
                      fill={
                        node.hiddenChildCount > 0
                          ? "var(--gold)"
                          : "var(--secondary)"
                      }
                      stroke="var(--border)"
                      strokeWidth={1.25}
                    />
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      fill="var(--foreground)"
                      className="font-mono text-[9px] font-bold"
                    >
                      {node.hiddenChildCount > 0
                        ? `+${node.hiddenChildCount}`
                        : "−"}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
