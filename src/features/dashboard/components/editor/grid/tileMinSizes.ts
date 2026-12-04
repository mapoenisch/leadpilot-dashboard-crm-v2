// Auftrag 174b (K2): Mindestgröße je Kachel aus der Messung ihres Inhalts.
// Jede Kachel meldet, wie viel Platz (px) sie bei Mindestfaktor braucht. Ziehen und Tastatur
// rechnen das in Rasterzellen um und lassen die Kachel nicht kleiner werden.

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type {
  BreakpointKey,
  DashboardTileConfigV2,
  GridPosition,
} from '../../../model/dashboardConfigV2';
import type { TileMovement } from '../../../core/layoutCommands';
import type { TileFitMinimum } from '../../tileFit';
import {
  getBreakpointLayout,
  GRID_CONFIGS,
  MAX_TILE_HEIGHT,
  MIN_TILE_HEIGHT,
  MIN_TILE_WIDTH,
  resolveCollisions,
} from './gridEngine';

export interface TileMinSizeStore {
  get: (tileId: string) => TileFitMinimum | undefined;
  set: (tileId: string, minimum: TileFitMinimum) => void;
  entries: () => IterableIterator<[string, TileFitMinimum]>;
}

/** Stabiler Speicher für die gemeldeten Mindestgrößen einer Rasterfläche. */
export function useTileMinSizes(): TileMinSizeStore {
  const sizes = useRef(new Map<string, TileFitMinimum>());
  return useMemo(
    () => ({
      get: (tileId) => sizes.current.get(tileId),
      set: (tileId, minimum) => {
        sizes.current.set(tileId, minimum);
      },
      entries: () => sizes.current.entries(),
    }),
    [],
  );
}

/**
 * Kleinste Breite und Höhe in Rasterzellen für eine Kachel. Ohne Messung gelten die festen
 * Untergrenzen. `availableCols` begrenzt die Breite (Kachel ab Spalte x).
 */
export function minGridSize(
  minimum: TileFitMinimum | undefined,
  containerWidth: number,
  breakpoint: BreakpointKey,
  availableCols: number,
): { w: number; h: number } {
  const { cols, rowHeight, gap } = GRID_CONFIGS[breakpoint];
  const floorW = Math.min(breakpoint === 'mobile' ? 1 : MIN_TILE_WIDTH, availableCols);
  if (!minimum || containerWidth <= 0) return { w: floorW, h: MIN_TILE_HEIGHT };
  const colWidth = (containerWidth - gap * (cols - 1)) / cols;
  const w = Math.ceil((minimum.width + gap) / (colWidth + gap));
  const h = Math.ceil((minimum.height + gap) / (rowHeight + gap));
  return {
    w: Math.min(Math.max(floorW, w), availableCols),
    h: Math.min(Math.max(MIN_TILE_HEIGHT, h), MAX_TILE_HEIGHT),
  };
}

/**
 * Auftrag 175 (B1): Berechnet ein überlappungsfreies Layout, in dem alle Kacheln mindestens ihre
 * gemessene Mindestgröße (bei Faktor >= 0,8) erhalten. Liefert nur tatsächlich geänderte
 * Bewegungen sowie die vollständige Positions-Map für die Anzeige.
 */
export function computeLiftedLayout(
  tiles: DashboardTileConfigV2[],
  breakpoint: BreakpointKey,
  containerWidth: number,
  minSizes: TileMinSizeStore,
): { moves: TileMovement[]; layout: Map<string, GridPosition> } {
  const baseLayout = getBreakpointLayout(tiles, breakpoint);
  if (breakpoint === 'mobile' || containerWidth <= 0 || tiles.length === 0) {
    return { moves: [], layout: baseLayout };
  }
  const { cols } = GRID_CONFIGS[breakpoint];
  let workingTiles: DashboardTileConfigV2[] = tiles.map((t) => {
    const pos = baseLayout.get(t.id) ?? t.layouts[breakpoint] ?? t.layouts.desktop;
    return {
      ...t,
      layouts: {
        ...t.layouts,
        [breakpoint]: { ...pos },
      },
    };
  });

  const sortedIds = [...workingTiles]
    .sort((a, b) => {
      const pa = a.layouts[breakpoint] ?? a.layouts.desktop;
      const pb = b.layouts[breakpoint] ?? b.layouts.desktop;
      return pa.y - pb.y || pa.x - pb.x || a.id.localeCompare(b.id);
    })
    .map((t) => t.id);

  for (const tileId of sortedIds) {
    const minimum = minSizes.get(tileId);
    if (!minimum) continue;
    const tile = workingTiles.find((t) => t.id === tileId);
    if (!tile) continue;
    const pos = tile.layouts[breakpoint] ?? tile.layouts.desktop;
    const needed = minGridSize(minimum, containerWidth, breakpoint, cols);
    if (needed.w <= pos.w && needed.h <= pos.h) continue;
    const targetW = Math.max(pos.w, needed.w);
    const targetH = Math.max(pos.h, needed.h);
    const targetX = Math.min(pos.x, Math.max(0, cols - targetW));
    const resolved = resolveCollisions(
      workingTiles,
      tileId,
      { x: targetX, y: pos.y, w: targetW, h: targetH },
      breakpoint,
    );
    workingTiles = workingTiles.map((t) => {
      const nextPos = resolved.get(t.id);
      if (!nextPos) return t;
      return { ...t, layouts: { ...t.layouts, [breakpoint]: nextPos } };
    });
  }

  const finalLayout = new Map<string, GridPosition>();
  const moves: TileMovement[] = [];
  for (const t of workingTiles) {
    const from = baseLayout.get(t.id) ?? t.layouts[breakpoint] ?? t.layouts.desktop;
    const to = t.layouts[breakpoint] ?? t.layouts.desktop;
    finalLayout.set(t.id, to);
    if (from.x !== to.x || from.y !== to.y || from.w !== to.w || from.h !== to.h) {
      moves.push({ tileId: t.id, from, to });
    }
  }
  return { moves, layout: finalLayout };
}

/**
 * Auftrag 175 (B1): Hebt zu kleine Kacheln beim Öffnen an.
 * - Im Editor (`!isPreviewMode`): committet die Mindestgröße als ungespeicherte Layout-Änderung (a).
 * - In Leseansicht/Kiosk (`isPreviewMode`): erhöht nur die Anzeigeposition ohne das Layout zu ändern (b).
 */
export function useAutoLiftMinSizes({
  tiles,
  breakpoint,
  containerRef,
  isPreviewMode,
  minSizes,
  onCommitLayout,
}: {
  tiles: DashboardTileConfigV2[];
  breakpoint: BreakpointKey;
  containerRef: RefObject<HTMLElement | null>;
  isPreviewMode: boolean;
  minSizes: TileMinSizeStore;
  onCommitLayout: (moves: TileMovement[]) => void;
}): {
  layout: Map<string, GridPosition>;
  handleFitMinimum: (tileId: string, minimum: TileFitMinimum) => void;
} {
  const [displayVersion, setDisplayVersion] = useState(0);
  const rafRef = useRef<number>(0);
  const lastCommittedKeyRef = useRef<string>('');
  const lastWidthRef = useRef<number>(0);
  const latestRef = useRef({ tiles, breakpoint, isPreviewMode, onCommitLayout });
  latestRef.current = { tiles, breakpoint, isPreviewMode, onCommitLayout };

  const scheduleLift = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const {
        tiles: currentTiles,
        breakpoint: bp,
        isPreviewMode: preview,
        onCommitLayout: commit,
      } = latestRef.current;
      const width = containerRef.current?.clientWidth ?? 0;
      if (width <= 0 || bp === 'mobile') return;
      lastWidthRef.current = width;
      const { moves } = computeLiftedLayout(currentTiles, bp, width, minSizes);
      if (moves.length === 0) return;
      if (preview) {
        setDisplayVersion((v) => v + 1);
        return;
      }
      const key = `${bp}|${moves.map((m) => `${m.tileId}:${m.to.w}x${m.to.h}`).join('|')}`;
      if (key === lastCommittedKeyRef.current) return;
      lastCommittedKeyRef.current = key;
      commit(moves);
    });
  }, [containerRef, minSizes]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
    const observer = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w > 0 && w !== lastWidthRef.current) {
        scheduleLift();
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, scheduleLift]);

  const baseLayout = useMemo(() => getBreakpointLayout(tiles, breakpoint), [tiles, breakpoint]);

  const layout = useMemo(() => {
    const width = containerRef.current?.clientWidth ?? 0;
    if (!isPreviewMode || breakpoint === 'mobile' || width <= 0) return baseLayout;
    void displayVersion;
    return computeLiftedLayout(tiles, breakpoint, width, minSizes).layout;
  }, [isPreviewMode, tiles, breakpoint, baseLayout, displayVersion, containerRef, minSizes]);

  const handleFitMinimum = useCallback(
    (tileId: string, minimum: TileFitMinimum) => {
      minSizes.set(tileId, minimum);
      scheduleLift();
    },
    [minSizes, scheduleLift],
  );

  return { layout, handleFitMinimum };
}
