"use client";

import { useMemo, useState } from "react";
import { GraphTreeCanvas } from "./GraphTreeCanvas";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  EyeOff,
  Folder,
  FolderOpen,
  GitBranch,
  Maximize2,
  Minimize2,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DiscoveredEndpoint, SitemapViewMode } from "../types";

interface Props {
  endpoints: DiscoveredEndpoint[];
  expanded: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
  onSelectEndpoint?: (endpoint: DiscoveredEndpoint) => void;
  onExcludePath?: (path: string) => void;
}

interface FolderNode {
  name: string;
  fullPath: string;
  children: Map<string, FolderNode>;
  endpoints: DiscoveredEndpoint[];
}

function buildFolderTree(endpoints: DiscoveredEndpoint[]): FolderNode {
  const root: FolderNode = {
    name: "/",
    fullPath: "/",
    children: new Map(),
    endpoints: [],
  };
  for (const ep of endpoints) {
    const parts = ep.path.split("/").filter(Boolean);
    if (parts.length === 0) {
      root.endpoints.push(ep);
      continue;
    }
    let current = root;
    let acc = "";
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      acc += `/${part}`;
      const isLeafEndpoint = i === parts.length - 1 && ep.method !== "GET";
      if (isLeafEndpoint) {
        current.endpoints.push(ep);
      } else {
        if (!current.children.has(part)) {
          current.children.set(part, {
            name: part,
            fullPath: acc,
            children: new Map(),
            endpoints: [],
          });
        }
        current = current.children.get(part)!;
        if (i === parts.length - 1) current.endpoints.push(ep);
      }
    }
  }
  return root;
}

function countFolderAlerts(node: FolderNode): number {
  let total = node.endpoints.reduce((sum, ep) => sum + ep.alertsCount, 0);
  for (const child of node.children.values()) total += countFolderAlerts(child);
  return total;
}

export function SitemapPanel({
  endpoints,
  expanded,
  onToggleExpand,
  onClose,
  onSelectEndpoint,
  onExcludePath,
}: Props) {
  const [mode, setMode] = useState<SitemapViewMode>("folder");
  const [query, setQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("ALL");
  const [collapsedFolders, setCollapsedFolders] = useState<
    Record<string, boolean>
  >({});
  const [collapsedGraphIds, setCollapsedGraphIds] = useState<
    Record<string, boolean>
  >({});
  const [selectedId, setSelectedId] = useState<string | null>(
    endpoints[0]?.id ?? null,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return endpoints.filter((ep) => {
      if (methodFilter !== "ALL" && ep.method !== methodFilter) return false;
      if (!q) return true;
      return (
        ep.path.toLowerCase().includes(q) || ep.url.toLowerCase().includes(q)
      );
    });
  }, [endpoints, query, methodFilter]);

  const folderTree = useMemo(() => buildFolderTree(filtered), [filtered]);

  const childrenByParent = useMemo(() => {
    const map = new Map<string | null, DiscoveredEndpoint[]>();
    for (const ep of filtered) {
      const list = map.get(ep.parentId) ?? [];
      list.push(ep);
      map.set(ep.parentId, list);
    }
    return map;
  }, [filtered]);

  const selectedEndpoint = useMemo(
    () => endpoints.find((ep) => ep.id === selectedId) ?? null,
    [endpoints, selectedId],
  );

  function toggleFolder(path: string) {
    setCollapsedFolders((prev) => ({ ...prev, [path]: !prev[path] }));
  }

  function toggleGraphNode(id: string) {
    setCollapsedGraphIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSelect(ep: DiscoveredEndpoint) {
    setSelectedId(ep.id);
    onSelectEndpoint?.(ep);
  }

  async function copyUrl(ep: DiscoveredEndpoint) {
    await navigator.clipboard?.writeText(ep.url);
    setCopiedId(ep.id);
    setTimeout(() => setCopiedId(null), 1200);
  }

  function renderFolderNode(node: FolderNode, depth = 0) {
    const isCollapsed = Boolean(collapsedFolders[node.fullPath]);
    const childFolders = Array.from(node.children.values());
    const alerts = countFolderAlerts(node);

    return (
      <div key={node.fullPath} className="space-y-0.5">
        <button
          type="button"
          onClick={() => toggleFolder(node.fullPath)}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className="flex w-full items-center justify-between gap-2 rounded-lg py-1.5 pr-2 text-left text-xs hover:bg-muted/60"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {isCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            {isCollapsed ? (
              <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
            ) : (
              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
            )}
            <span className="truncate font-mono font-medium text-foreground">
              {node.name}
            </span>
          </span>
          {alerts > 0 && (
            <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] text-primary">
              {alerts}
            </span>
          )}
        </button>

        {!isCollapsed && (
          <div className="space-y-0.5">
            {node.endpoints.map((ep) => (
              <EndpointRow
                key={ep.id}
                ep={ep}
                depth={depth + 1}
                active={ep.id === selectedId}
                onSelect={() => handleSelect(ep)}
              />
            ))}
            {childFolders.map((child) => renderFolderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  function renderGraphSubtree(ep: DiscoveredEndpoint, depth = 0) {
    const kids = childrenByParent.get(ep.id) ?? [];
    const hasKids = kids.length > 0;
    const isCollapsed = Boolean(collapsedGraphIds[ep.id]);
    const active = ep.id === selectedId;

    return (
      <div key={ep.id} className="relative">
        <div
          style={{ marginLeft: `${depth * 18}px` }}
          className={`my-1 flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
            active
              ? "border-primary/60 bg-primary/5"
              : "border-border/70 bg-card/70 hover:bg-muted/40"
          }`}
        >
          {hasKids ? (
            <button
              type="button"
              onClick={() => toggleGraphNode(ep.id)}
              aria-label={isCollapsed ? "Expand subtree" : "Collapse subtree"}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background text-muted-foreground hover:text-foreground"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          ) : (
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--teal)]" />
          )}

          <button
            type="button"
            onClick={() => handleSelect(ep)}
            className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                  {ep.method}
                </span>
                <span className="truncate font-mono text-xs text-foreground">
                  {ep.path}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                edge: {ep.edgeKind} · {ep.statusCode}
              </p>
            </div>
            {isCollapsed && hasKids && (
              <span className="shrink-0 rounded-full border border-border/70 bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                +{kids.length}
              </span>
            )}
          </button>
        </div>

        {hasKids && !isCollapsed && (
          <div
            style={{ marginLeft: `${depth * 18 + 16}px` }}
            className="border-l border-dashed border-[var(--gold)]/50 pl-1"
          >
            {kids.map((child) => renderGraphSubtree(child, 0))}
          </div>
        )}
      </div>
    );
  }

  const roots = childrenByParent.get(null) ?? filtered.slice(0, 1);

  return (
    <aside
      className={`flex h-full flex-col rounded-2xl border border-border/80 bg-card/85 backdrop-blur-md ${
        expanded ? "w-full" : "w-full xl:w-[390px] xl:shrink-0"
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-[var(--teal)]" />
          <div>
            <h2 className="font-editorial text-sm font-medium text-foreground">
              Sitemap
            </h2>
            <p className="text-[11px] text-muted-foreground">
              {filtered.length} discovered endpoints
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleExpand}
            aria-label={expanded ? "Dock sitemap panel" : "Expand sitemap"}
            className="h-8 w-8 rounded-lg"
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close sitemap"
            className="h-8 w-8 rounded-lg"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Mode switch + filters */}
      <div className="space-y-2.5 border-b border-border/60 p-3">
        <div className="grid grid-cols-2 rounded-xl border border-border/70 bg-muted/40 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("folder")}
            className={`rounded-lg py-1.5 font-medium transition-colors ${
              mode === "folder"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Folder Tree
          </button>
          <button
            type="button"
            onClick={() => setMode("graph")}
            className={`rounded-lg py-1.5 font-medium transition-colors ${
              mode === "graph"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Nodes & Edges
          </button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter path..."
              className="h-8 rounded-lg pl-8 font-mono text-xs"
            />
          </div>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            aria-label="Filter HTTP method"
            className="h-8 rounded-lg border border-input bg-background px-2 font-mono text-xs"
          >
            <option value="ALL">ALL</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>
      </div>

      {/* Tree viewport */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
            No endpoints match the current filter.
          </p>
        ) : mode === "folder" ? (
          renderFolderNode(folderTree)
        ) : (
          <GraphTreeCanvas
            endpoints={filtered}
            selectedId={selectedId}
            collapsedIds={collapsedGraphIds}
            onToggleCollapse={toggleGraphNode}
            onSelect={handleSelect}
          />
        )}
      </div>

      {/* Inspector footer for selected node */}
      {selectedEndpoint && (
        <div className="border-t border-border/70 bg-muted/25 p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono font-medium text-foreground">
              {selectedEndpoint.method} {selectedEndpoint.path}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {selectedEndpoint.statusCode} · {selectedEndpoint.source}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => copyUrl(selectedEndpoint)}
              className="h-7 rounded-lg px-2.5 text-[11px]"
            >
              <Copy className="mr-1 h-3 w-3" />
              {copiedId === selectedEndpoint.id ? "Copied" : "Copy URL"}
            </Button>
            {onExcludePath && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onExcludePath(selectedEndpoint.path)}
                className="h-7 rounded-lg px-2.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <EyeOff className="mr-1 h-3 w-3" />
                Exclude path
              </Button>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

function EndpointRow({
  ep,
  depth,
  active,
  onSelect,
}: {
  ep: DiscoveredEndpoint;
  depth: number;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ paddingLeft: `${depth * 14 + 22}px` }}
      className={`flex w-full items-center justify-between gap-2 rounded-lg py-1.5 pr-2 text-left text-xs transition-colors ${
        active
          ? "bg-primary/10 text-foreground"
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      }`}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="rounded bg-muted px-1 py-0.5 font-mono text-[10px] font-semibold text-foreground">
          {ep.method}
        </span>
        <span className="truncate font-mono">{ep.path}</span>
      </span>
      <span className="shrink-0 font-mono text-[10px]">{ep.statusCode}</span>
    </button>
  );
}
