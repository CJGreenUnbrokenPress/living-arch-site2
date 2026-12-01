/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 */

import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, LocateFixed, X, ZoomIn, ZoomOut } from 'lucide-react';
import { formatFactionName } from '../config/brandConfig';
import {
  REGIONS,
  getConnectedFriendlyCluster,
  getLivingArchEdges,
  isLivingArchNode,
} from '../data/mapData';
import { FactionId, TerritoryState, TurnPhase } from '../types/game';
import { ForgeBurstEvent, ForgeEmberCanvas } from './ForgeEmberCanvas';
import { PRIMARY_GAME_FIELD_CLUE } from './ThreeDoorsGate';

interface TorMapProps {
  territories: Record<string, TerritoryState>;
  playerFaction: FactionId;
  phase: TurnPhase;
  selectedSourceId: string | null;
  selectedTargetId: string | null;
  cursorNodeId: string | null;
  aiHighlightIds: string[];
  gamepadConnected: boolean;
  mapShaking?: boolean;
  onSelectNode: (id: string) => void;
}

const TUNNEL_CURVES: Array<{
  from: string;
  to: string;
  cx: number;
  cy: number;
  tint: string;
}> = [
  { from: 'drowned_vault', to: 'cold_iron_road', cx: 395, cy: 175, tint: '#38bdf8' },
  { from: 'drowned_vault', to: 'chainbreak', cx: 295, cy: 425, tint: '#38bdf8' },
  { from: 'cold_iron_road', to: 'shaft_three', cx: 595, cy: 388, tint: '#f59e0b' },
  { from: 'chainbreak', to: 'heart_engine', cx: 525, cy: 430, tint: '#f59e0b' },
];

function getOctagonPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 8;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function getQuadraticPointAndAngle(
  p0x: number,
  p0y: number,
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
  t: number
): { x: number; y: number; angleDeg: number } {
  const mt = 1 - t;
  const x = mt * mt * p0x + 2 * mt * t * p1x + t * t * p2x;
  const y = mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y;
  const dx = 2 * mt * (p1x - p0x) + 2 * t * (p2x - p1x);
  const dy = 2 * mt * (p1y - p0y) + 2 * t * (p2y - p1y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

export const TorMap: React.FC<TorMapProps> = ({
  territories,
  playerFaction,
  phase,
  selectedSourceId,
  selectedTargetId,
  cursorNodeId,
  aiHighlightIds,
  gamepadConnected,
  mapShaking = false,
  onSelectNode,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [fieldClueOpen, setFieldClueOpen] = useState<boolean>(false);
  const [fieldClueDismissed, setFieldClueDismissed] = useState<boolean>(false);
  const [burstMap, setBurstMap] = useState<
    Record<string, { kind: 'capture' | 'deploy'; color: string; seq: number }>
  >({});
  const [canvasBursts, setCanvasBursts] = useState<ForgeBurstEvent[]>([]);
  const prevTerritoriesRef = useRef<Record<string, { owner: string; troops: number }>>({});
  const burstSeqRef = useRef<number>(0);

  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Trigger snappy tactile ripple/pop juice whenever a province is captured or reinforced
  useEffect(() => {
    const prev = prevTerritoriesRef.current;
    const prevKeys = Object.keys(prev);
    const updates: Record<string, { kind: 'capture' | 'deploy'; color: string; seq: number }> = {};

    if (prevKeys.length > 0) {
      Object.values(territories).forEach((node) => {
        const old = prev[node.id];
        if (!old) return;
        if (old.owner !== node.owner) {
          burstSeqRef.current += 1;
          updates[node.id] = {
            kind: 'capture',
            color:
              node.owner === 'torag'
                ? '#fde047'
                : node.owner === 'kazgar'
                  ? '#f87171'
                  : '#94a3b8',
            seq: burstSeqRef.current,
          };
        } else if (node.troops > old.troops) {
          burstSeqRef.current += 1;
          updates[node.id] = {
            kind: 'deploy',
            color:
              node.owner === 'torag'
                ? '#eab308'
                : node.owner === 'kazgar'
                  ? '#ef4444'
                  : '#94a3b8',
            seq: burstSeqRef.current,
          };
        }
      });
    }

    const nextSnap: Record<string, { owner: string; troops: number }> = {};
    Object.values(territories).forEach((n) => {
      nextSnap[n.id] = { owner: n.owner, troops: n.troops };
    });
    prevTerritoriesRef.current = nextSnap;

    const changedIds = Object.keys(updates);
    if (changedIds.length > 0) {
      setBurstMap((curr) => ({ ...curr, ...updates }));

      // Emit physics particle bursts at each changed node's normalized board coordinates
      const newParticleBursts: ForgeBurstEvent[] = [];
      changedIds.forEach((id) => {
        const node = territories[id];
        const upd = updates[id];
        if (!node || !upd) return;
        newParticleBursts.push({
          id: upd.seq,
          xNorm: node.x / 1000,
          yNorm: node.y / 660,
          color: upd.color,
          count: upd.kind === 'capture' ? 28 : 11,
        });
      });

      if (newParticleBursts.length > 0) {
        setCanvasBursts((prevBursts) => [...prevBursts.slice(-14), ...newParticleBursts]);
      }

      const timer = window.setTimeout(() => {
        setBurstMap((curr) => {
          const cleaned = { ...curr };
          changedIds.forEach((id) => {
            if (cleaned[id]?.seq === updates[id].seq) {
              delete cleaned[id];
            }
          });
          return cleaned;
        });
      }, 820);
      return () => window.clearTimeout(timer);
    }
  }, [territories]);

  const allNodes = Object.values(territories);
  const livingArchEdges = getLivingArchEdges(territories);

  // Deduplicate surface roads
  const surfaceRoads: Array<[TerritoryState, TerritoryState]> = [];
  const seenRoads = new Set<string>();
  allNodes.forEach((node) => {
    node.roads.forEach((targetId) => {
      const target = territories[targetId];
      if (!target) return;
      const key = [node.id, target.id].sort().join('--');
      if (!seenRoads.has(key)) {
        seenRoads.add(key);
        surfaceRoads.push([node, target]);
      }
    });
  });

  // Determine valid targets when a source node is selected
  const validTargetIds = new Set<string>();
  if (selectedSourceId && territories[selectedSourceId]) {
    const src = territories[selectedSourceId];
    if (phase === 'ATTACK' && src.owner === playerFaction && src.troops >= 2) {
      [...src.roads, ...src.tunnels].forEach((nId) => {
        if (territories[nId] && territories[nId].owner !== playerFaction) {
          validTargetIds.add(nId);
        }
      });
    } else if (phase === 'FORTIFY' && src.owner === playerFaction && src.troops >= 2) {
      const cluster = getConnectedFriendlyCluster(selectedSourceId, territories);
      cluster.forEach((cId) => {
        if (cId !== selectedSourceId) validTargetIds.add(cId);
      });
    }
  }

  // Build progressive directional attack vectors from selectedSourceId -> each valid attack target
  const directionalVectors: Array<{
    targetId: string;
    p0x: number;
    p0y: number;
    cx: number;
    cy: number;
    p2x: number;
    p2y: number;
    isPrimaryFocus: boolean;
    mode: 'attack' | 'fortify';
  }> = [];

  if (selectedSourceId && territories[selectedSourceId]) {
    const src = territories[selectedSourceId];
    if (phase === 'ATTACK' && src.owner === playerFaction && src.troops >= 2) {
      validTargetIds.forEach((tId) => {
        const tgt = territories[tId];
        if (!tgt) return;
        const tunnelMatch = TUNNEL_CURVES.find(
          (tc) =>
            (tc.from === src.id && tc.to === tgt.id) ||
            (tc.from === tgt.id && tc.to === src.id)
        );
        const cx = tunnelMatch ? tunnelMatch.cx : (src.x + tgt.x) / 2;
        const cy = tunnelMatch ? tunnelMatch.cy : (src.y + tgt.y) / 2;
        const isPrimaryFocus =
          selectedTargetId === tgt.id ||
          hoveredId === tgt.id ||
          (gamepadConnected && cursorNodeId === tgt.id);

        directionalVectors.push({
          targetId: tgt.id,
          p0x: src.x,
          p0y: src.y,
          cx,
          cy,
          p2x: tgt.x,
          p2y: tgt.y,
          isPrimaryFocus,
          mode: 'attack',
        });
      });
    } else if (
      phase === 'FORTIFY' &&
      src.owner === playerFaction &&
      src.troops >= 2 &&
      (selectedTargetId || (hoveredId && validTargetIds.has(hoveredId)))
    ) {
      const activeFortifyId =
        selectedTargetId && validTargetIds.has(selectedTargetId)
          ? selectedTargetId
          : hoveredId && validTargetIds.has(hoveredId)
            ? hoveredId
            : null;
      if (activeFortifyId && territories[activeFortifyId]) {
        const tgt = territories[activeFortifyId];
        directionalVectors.push({
          targetId: tgt.id,
          p0x: src.x,
          p0y: src.y,
          cx: (src.x + tgt.x) / 2,
          cy: (src.y + tgt.y) / 2,
          p2x: tgt.x,
          p2y: tgt.y,
          isPrimaryFocus: true,
          mode: 'fortify',
        });
      }
    }
  }

  const inspectedNode = hoveredId
    ? territories[hoveredId]
    : cursorNodeId && gamepadConnected
      ? territories[cursorNodeId]
      : null;

  const handleZoomIn = () => setZoom((z) => Math.min(1.85, Number((z + 0.3).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.3).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging || zoom <= 1) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const limit = (zoom - 1) * 320;
    setPan({
      x: Math.max(-limit, Math.min(limit, dragRef.current.origX + dx)),
      y: Math.max(-limit, Math.min(limit, dragRef.current.origY + dy)),
    });
  };

  const onPointerUp = () => {
    dragRef.current.dragging = false;
  };

  return (
    <div
      className={`relative w-full h-full bg-[#0d0e12] overflow-hidden select-none flex items-center justify-center ${
        mapShaking ? 'animate-impact-shake' : ''
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {/* Subtle Ambient Forge Embers & Spark Streaks Beneath the Tactical Slate */}
      <ForgeEmberCanvas density={22} className="absolute inset-0 w-full h-full opacity-60" />

      {/* Interactive Vector Board */}
      <div
        className="relative z-10 w-full h-full flex items-center justify-center transition-transform duration-150 ease-out p-1.5 sm:p-2.5"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      >
        <svg
          viewBox="0 0 1000 660"
          className="w-full h-full max-h-full object-contain drop-shadow-[0_18px_38px_rgba(0,0,0,0.65)]"
          role="img"
          aria-label="Strategic Map of the Tor: 18 Territories across 4 Regions"
        >
          <defs>
            <radialGradient id="basaltBoardGrad" cx="50%" cy="44%" r="68%">
              <stop offset="0%" stopColor="#23222b" />
              <stop offset="65%" stopColor="#14141a" />
              <stop offset="100%" stopColor="#0c0d11" />
            </radialGradient>
            <linearGradient id="boardBrassRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#57534e" />
              <stop offset="50%" stopColor="#92400e" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3f3f46" />
            </linearGradient>
            <radialGradient id="toragNodeGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#423518" />
              <stop offset="100%" stopColor="#1c160b" />
            </radialGradient>
            <radialGradient id="kazgarNodeGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#451c22" />
              <stop offset="100%" stopColor="#1f0e11" />
            </radialGradient>
            <radialGradient id="neutralNodeGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#2d323d" />
              <stop offset="100%" stopColor="#16181f" />
            </radialGradient>
            <filter id="amberGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Board Slate Backing with Etched Forged Rim */}
          <rect
            x="12"
            y="12"
            width="976"
            height="636"
            rx="16"
            fill="url(#basaltBoardGrad)"
            stroke="url(#boardBrassRim)"
            strokeWidth="2.2"
          />
          <rect
            x="19"
            y="19"
            width="962"
            height="622"
            rx="12"
            fill="none"
            stroke="#e5c158"
            strokeOpacity="0.14"
            strokeWidth="1"
          />

          {/* Four Brass Corner Rivets */}
          {[
            [29, 29],
            [971, 29],
            [29, 631],
            [971, 631],
          ].map(([rx, ry], idx) => (
            <g key={`rivet-${idx}`} opacity="0.65">
              <circle cx={rx} cy={ry} r="3.5" fill="#292524" stroke="#b45309" strokeWidth="1.2" />
              <circle cx={rx - 0.8} cy={ry - 0.8} r="1" fill="#fde68a" fillOpacity="0.7" />
            </g>
          ))}

          {/* Subtle Cartographic Compass Rose in Top-Right Margin with Slow Orbital Ring */}
          <g transform="translate(932, 68)" opacity="0.26" className="pointer-events-none">
            <circle
              r="23"
              fill="none"
              stroke="#e5c158"
              strokeWidth="1.1"
              strokeDasharray="3 4"
              className="animate-rune-orbit"
            />
            <circle r="15" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="0.8" />
            <polygon points="0,-24 4,-4 0,-8 -4,-4" fill="#e5c158" />
            <polygon points="0,24 3,4 0,8 -3,4" fill="#94a3b8" />
            <polygon points="24,0 4,3 8,0 4,-3" fill="#94a3b8" />
            <polygon points="-24,0 -4,3 -8,0 -4,-3" fill="#94a3b8" />
            <circle r="3" fill="#141417" stroke="#e5c158" strokeWidth="1.2" />
          </g>

          {/* Subtle Cartographic Grid Lines */}
          {[160, 310, 460].map((yLine) => (
            <line
              key={`h-${yLine}`}
              x1="20"
              y1={yLine}
              x2="980"
              y2={yLine}
              stroke="#94a3b8"
              strokeOpacity="0.05"
              strokeWidth="1"
            />
          ))}
          {[250, 500, 750].map((xLine) => (
            <line
              key={`v-${xLine}`}
              x1={xLine}
              y1="20"
              x2={xLine}
              y2="638"
              stroke="#94a3b8"
              strokeOpacity="0.05"
              strokeWidth="1"
            />
          ))}

          {/* 4 Color-Tinted Tectonic Regions */}
          {Object.values(REGIONS).map((reg) => (
            <g key={reg.id}>
              <polygon
                points={reg.polygonPoints}
                fill={reg.tintFill}
                stroke={reg.tintStroke}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <text
                x={reg.labelX}
                y={reg.labelY}
                textAnchor="middle"
                fill="#94a3b8"
                fillOpacity="0.72"
                className="font-display text-[11.5px] font-semibold"
              >
                {reg.name} (+{reg.bonusTroops} Troops)
              </text>
            </g>
          ))}

          {/* Subterranean Deep-Seam Tunnels (Glowing Dashed Cyan/Amber Curves) */}
          {TUNNEL_CURVES.map((tc) => {
            const a = territories[tc.from];
            const b = territories[tc.to];
            if (!a || !b) return null;
            const isHighlighted =
              (selectedSourceId === a.id && validTargetIds.has(b.id)) ||
              (selectedSourceId === b.id && validTargetIds.has(a.id));
            const pathD = `M ${a.x} ${a.y} Q ${tc.cx} ${tc.cy} ${b.x} ${b.y}`;
            const midX = 0.25 * a.x + 0.5 * tc.cx + 0.25 * b.x;
            const midY = 0.25 * a.y + 0.5 * tc.cy + 0.25 * b.y;

            return (
              <g key={`${tc.from}-${tc.to}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={tc.tint}
                  strokeOpacity={isHighlighted ? '0.42' : '0.16'}
                  strokeWidth={isHighlighted ? '7' : '5'}
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={tc.tint}
                  strokeOpacity={isHighlighted ? '0.98' : '0.78'}
                  strokeWidth={isHighlighted ? '2.8' : '2'}
                  strokeDasharray="7 5"
                  className="animate-tunnel-flow"
                />
                {/* Deep-seam shaft diamond marker */}
                <polygon
                  points={`${midX},${midY - 6} ${midX + 6},${midY} ${midX},${midY + 6} ${midX - 6},${midY}`}
                  fill="#141417"
                  stroke={tc.tint}
                  strokeWidth="1.4"
                />
              </g>
            );
          })}

          {/* Surface Haul-Roads */}
          {surfaceRoads.map(([a, b]) => {
            const isHighlighted =
              (selectedSourceId === a.id && validTargetIds.has(b.id)) ||
              (selectedSourceId === b.id && validTargetIds.has(a.id));
            return (
              <g key={`road-${a.id}-${b.id}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isHighlighted ? '#f59e0b' : '#475569'}
                  strokeOpacity={isHighlighted ? '0.88' : '0.55'}
                  strokeWidth={isHighlighted ? '3.5' : '2.4'}
                />
                {isHighlighted && (
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#fef08a"
                    strokeOpacity="0.9"
                    strokeWidth="1.6"
                    strokeDasharray="6 8"
                    className="animate-route-flow"
                  />
                )}
              </g>
            );
          })}

          {/* Living Arch Glowing Chain Links between Stable Kazgar Provinces */}
          {livingArchEdges.map(([idA, idB]) => {
            const a = territories[idA];
            const b = territories[idB];
            if (!a || !b) return null;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            return (
              <g key={`arch-${idA}-${idB}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#ef4444"
                  strokeOpacity="0.52"
                  strokeWidth="4.6"
                  className="animate-forge-breathe"
                />
                <g transform={`translate(${mx}, ${my})`}>
                  <circle r="9" fill="#1c1516" stroke="#ef4444" strokeWidth="1.5" />
                  <rect
                    x="-5.5"
                    y="-2.5"
                    width="6.5"
                    height="5"
                    rx="2.2"
                    fill="none"
                    stroke="#fca5a5"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="-1"
                    y="-2.5"
                    width="6.5"
                    height="5"
                    rx="2.2"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.4"
                  />
                </g>
              </g>
            );
          })}

          {/* Progressive Directional Attack / Fortify Arrow Vectors */}
          {directionalVectors.map((vec) => {
            const steps = [
              { t: 0.27, cls: 'animate-attack-step-1', head: false },
              { t: 0.43, cls: 'animate-attack-step-2', head: false },
              { t: 0.59, cls: 'animate-attack-step-3', head: false },
              { t: 0.74, cls: 'animate-attack-step-4', head: true },
            ];
            const primaryColor =
              vec.mode === 'fortify'
                ? '#38bdf8'
                : vec.isPrimaryFocus
                  ? '#fef08a'
                  : '#f97316';
            const glowStroke =
              vec.mode === 'fortify'
                ? '#0284c7'
                : vec.isPrimaryFocus
                  ? '#ea580c'
                  : '#9a3412';

            return (
              <g key={`dir-vec-${vec.targetId}`} className="pointer-events-none">
                <path
                  d={`M ${vec.p0x} ${vec.p0y} Q ${vec.cx} ${vec.cy} ${vec.p2x} ${vec.p2y}`}
                  fill="none"
                  stroke={primaryColor}
                  strokeOpacity={vec.isPrimaryFocus ? '0.52' : '0.24'}
                  strokeWidth={vec.isPrimaryFocus ? '5.5' : '3.2'}
                />
                {steps.map((st, idx) => {
                  const pt = getQuadraticPointAndAngle(
                    vec.p0x,
                    vec.p0y,
                    vec.cx,
                    vec.cy,
                    vec.p2x,
                    vec.p2y,
                    st.t
                  );
                  const scale = vec.isPrimaryFocus ? 1.18 : 0.95;
                  return (
                    <g
                      key={`chev-${vec.targetId}-${idx}`}
                      transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${pt.angleDeg.toFixed(1)}) scale(${scale})`}
                    >
                      <g className={st.cls}>
                        {st.head ? (
                          <polygon
                            points="-7,-7 8,0 -7,7 -3.2,0"
                            fill={primaryColor}
                            stroke="#141417"
                            strokeWidth="1.3"
                            strokeLinejoin="round"
                          />
                        ) : (
                          <path
                            d="M -4.5,-5.5 L 3.5,0 L -4.5,5.5"
                            fill="none"
                            stroke={primaryColor}
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter={vec.isPrimaryFocus ? 'url(#amberGlow)' : undefined}
                          />
                        )}
                        {!st.head && (
                          <path
                            d="M -4.5,-5.5 L 3.5,0 L -4.5,5.5"
                            fill="none"
                            stroke={glowStroke}
                            strokeOpacity="0.35"
                            strokeWidth="4.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 18 Territory Interactive Nodes */}
          {allNodes.map((node) => {
            const isSelectedSource = selectedSourceId === node.id;
            const isSelectedTarget = selectedTargetId === node.id;
            const isValidTarget = validTargetIds.has(node.id);
            const isCursor = cursorNodeId === node.id && gamepadConnected;
            const isAiActive = aiHighlightIds.includes(node.id);
            const isArch = isLivingArchNode(node.id, territories);
            const isStrikeRisk = node.owner === 'torag' && node.stability <= 35;

            const isHovered = hoveredId === node.id;
            const burst = burstMap[node.id];

            const factionStroke =
              node.owner === 'torag'
                ? '#eab308'
                : node.owner === 'kazgar'
                  ? '#ef4444'
                  : '#94a3b8';

            const factionFill =
              node.owner === 'torag'
                ? 'url(#toragNodeGrad)'
                : node.owner === 'kazgar'
                  ? 'url(#kazgarNodeGrad)'
                  : 'url(#neutralNodeGrad)';

            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNode(node.id);
                }}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
              >
                {/* Invisible >=52px Touch/Click Hit Target */}
                <circle cx={node.x} cy={node.y} r="31" fill="transparent" />

                {/* Celebratory Capture / Deploy Shockwave Ring & Radiating Forge Sparks */}
                {burst && (
                  <g key={`burst-${node.id}-${burst.seq}`} className="pointer-events-none">
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={burst.kind === 'capture' ? '26' : '22'}
                      fill="none"
                      stroke={burst.color}
                      strokeWidth={burst.kind === 'capture' ? '3.5' : '2.4'}
                      className="animate-capture-ripple"
                    />
                    {burst.kind === 'capture' && (
                      <g
                        transform={`translate(${node.x}, ${node.y})`}
                        stroke={burst.color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="animate-spark-radiate"
                      >
                        <line x1="0" y1="-26" x2="0" y2="-35" />
                        <line x1="0" y1="26" x2="0" y2="35" />
                        <line x1="-26" y1="0" x2="-35" y2="0" />
                        <line x1="26" y1="0" x2="35" y2="0" />
                        <line x1="-18" y1="-18" x2="-25" y2="-25" />
                        <line x1="18" y1="-18" x2="25" y2="-25" />
                        <line x1="-18" y1="18" x2="-25" y2="25" />
                        <line x1="18" y1="18" x2="25" y2="25" />
                      </g>
                    )}
                  </g>
                )}

                {/* World Engine Orbiting Arcane Octagon Rings + Custom Engine Crown Emblem */}
                {node.isWorldEngine && (
                  <g className="pointer-events-none">
                    <polygon
                      points={getOctagonPoints(node.x, node.y, 33.5)}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2.1"
                      strokeDasharray="6 3"
                      className="animate-engine-ring"
                    />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="29.5"
                      fill="none"
                      stroke="#fde047"
                      strokeOpacity="0.42"
                      strokeWidth="1.1"
                      strokeDasharray="2 6"
                      className="animate-rune-orbit-reverse"
                    />
                    <polygon
                      points={getOctagonPoints(node.x, node.y, 26.5)}
                      fill="#d97706"
                      fillOpacity="0.14"
                      stroke="#f59e0b"
                      strokeWidth="1.5"
                    />
                    {/* Custom Miniature World Engine Crest at Crown (Canonical 3-Engine Palette) */}
                    <g transform={`translate(${node.x}, ${node.y - 27})`}>
                      {node.id === 'heart_engine' ? (
                        <>
                          <circle r="8" fill="#0B0D13" stroke="#E11D48" strokeWidth="1.5" />
                          <path
                            d="M0 4.5 L-4 0.5 C-5 -0.8 -4.5 -2.8 -2.9 -3.4 C-1.6 -3.9 -0.5 -3.1 0 -2 C0.5 -3.1 1.6 -3.9 2.9 -3.4 C4.5 -2.8 5 -0.8 4 0.5 Z"
                            fill="#E11D48"
                            fillOpacity="0.4"
                            stroke="#FB7185"
                            strokeWidth="1"
                          />
                          <path
                            d="M-3.4 0.2 H-1.5 L-0.7 -1.5 L0.3 1.7 L1.2 -0.8 L1.9 0.2 H3.4"
                            stroke="#FFE4E6"
                            strokeWidth="0.85"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      ) : node.id === 'thunders_anvil' ? (
                        <>
                          <circle r="8" fill="#0B0D13" stroke="#D97706" strokeWidth="1.5" />
                          <circle
                            r="5.6"
                            fill="none"
                            stroke="#FBBF24"
                            strokeWidth="1"
                            strokeDasharray="2 1.8"
                          />
                          <polygon
                            points="-3.5,-1.2 3.5,-1.2 2.4,1 4.2,2.8 -4.2,2.8 -2.4,1"
                            fill="#FEF3C7"
                            stroke="#D97706"
                            strokeWidth="0.6"
                          />
                        </>
                      ) : (
                        <>
                          <circle r="8" fill="#0B0D13" stroke="#0284C7" strokeWidth="1.5" />
                          <path
                            d="M-4.6 0 Q0 -3.4 4.6 0 Q0 3.4 -4.6 0 Z"
                            fill="#082F49"
                            stroke="#22D3EE"
                            strokeWidth="1"
                          />
                          <polygon points="0,-2.1 1.7,0 0,2.1 -1.7,0" fill="#67E8F9" />
                        </>
                      )}
                    </g>
                  </g>
                )}

                {/* Valid Attack / Fortify Target Ring */}
                {isValidTarget && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="28"
                    fill="none"
                    stroke={phase === 'ATTACK' ? '#f97316' : '#38bdf8'}
                    strokeWidth="2.6"
                    strokeDasharray="5 3"
                  />
                )}

                {/* Selected Source or AI Highlight Halo */}
                {(isSelectedSource || isSelectedTarget || isAiActive) && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="29"
                    fill="none"
                    stroke={isAiActive ? '#f43f5e' : '#fef08a'}
                    strokeWidth="3"
                    filter="url(#amberGlow)"
                  />
                )}

                {/* Gamepad Directional Cursor Reticle */}
                {isCursor && (
                  <g stroke="#38bdf8" strokeWidth="2.4" fill="none">
                    <path d={`M${node.x - 32},${node.y - 20} V${node.y - 32} H${node.x - 20}`} />
                    <path d={`M${node.x + 20},${node.y - 32} H${node.x + 32} V${node.y - 20}`} />
                    <path d={`M${node.x - 32},${node.y + 20} V${node.y + 32} H${node.x - 20}`} />
                    <path d={`M${node.x + 20},${node.y + 32} H${node.x + 32} V${node.y + 20}`} />
                  </g>
                )}

                {/* Main Territory Core Disc / Citadel Bastion with 3D Bevel & Hover Lift */}
                <g
                  className={burst ? 'animate-troop-pop' : undefined}
                  style={{
                    transformOrigin: `${node.x}px ${node.y}px`,
                    transform: isHovered ? 'scale(1.07)' : 'scale(1)',
                    transition: 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {node.isCitadel ? (
                    <>
                      <polygon
                        points={getOctagonPoints(node.x, node.y, 21.5)}
                        fill={factionFill}
                        stroke={isHovered ? '#fef08a' : factionStroke}
                        strokeWidth="2.8"
                      />
                      <polygon
                        points={getOctagonPoints(node.x, node.y, 17)}
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity="0.14"
                        strokeWidth="1"
                      />
                    </>
                  ) : (
                    <>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="20.5"
                        fill={factionFill}
                        stroke={isHovered ? '#fef08a' : factionStroke}
                        strokeWidth="2.6"
                      />
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="16.2"
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity="0.12"
                        strokeWidth="1"
                      />
                    </>
                  )}

                  {/* Garrison Troop Numeral */}
                  <text
                    x={node.x}
                    y={node.y + 5.5}
                    textAnchor="middle"
                    fill="#f8fafc"
                    className="font-mono font-bold text-[15px]"
                  >
                    {node.troops}
                  </text>
                </g>

                {/* Top-Right Badge: Citadel d8 or Living Arch */}
                {node.isCitadel && (
                  <g transform={`translate(${node.x + 17}, ${node.y - 16})`}>
                    <rect
                      x="-10"
                      y="-7"
                      width="20"
                      height="14"
                      rx="3"
                      fill="#141417"
                      stroke="#eab308"
                      strokeWidth="1.3"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#fde047"
                      className="font-mono font-semibold text-[8.5px]"
                    >
                      d8
                    </text>
                  </g>
                )}

                {!node.isCitadel && isArch && (
                  <g transform={`translate(${node.x + 17}, ${node.y - 16})`}>
                    <rect
                      x="-12"
                      y="-7"
                      width="24"
                      height="14"
                      rx="3"
                      fill="#141417"
                      stroke="#ef4444"
                      strokeWidth="1.3"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#fca5a5"
                      className="font-mono font-semibold text-[8px]"
                    >
                      ARCH
                    </text>
                  </g>
                )}

                {/* Top-Left Badge: Custom SVG Deep-Seam Underground Tunnel Portal */}
                {node.isUnderground && (
                  <g transform={`translate(${node.x - 18}, ${node.y - 16})`}>
                    <circle r="7.5" fill="#141417" stroke="#38bdf8" strokeWidth="1.3" />
                    <path
                      d="M-3.4 3.4 V-0.3 C-3.4 -2.2 -1.9 -3.6 0 -3.6 C1.9 -3.6 3.4 -2.2 3.4 -0.3 V3.4"
                      fill="none"
                      stroke="#7dd3fc"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <circle cx="0" cy="0.6" r="1.2" fill="#38bdf8" />
                  </g>
                )}

                {/* Low-Stability Worker Strike Warning Spark */}
                {isStrikeRisk && (
                  <g transform={`translate(${node.x - 19}, ${node.y + 14})`} className="animate-warning-pulse">
                    <polygon
                      points="0,-8 8,6 -8,6"
                      fill="#ef4444"
                      stroke="#fef08a"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="4.5"
                      textAnchor="middle"
                      fill="#141417"
                      className="font-mono font-bold text-[9px]"
                    >
                      !
                    </text>
                  </g>
                )}

                {/* Territory Label & Stability Bar */}
                <g transform={`translate(${node.x}, ${node.y + 33})`}>
                  <rect
                    x="-54"
                    y="-10"
                    width="108"
                    height="22"
                    rx="4"
                    fill="#141417"
                    fillOpacity="0.88"
                    stroke="#2d2d37"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="2"
                    textAnchor="middle"
                    fill={node.isWorldEngine ? '#fbbf24' : '#e2e8f0'}
                    className="font-sans font-semibold text-[9.5px]"
                  >
                    {node.shortName}
                  </text>
                  {/* Mini Stability Bar */}
                  <rect x="-36" y="6" width="72" height="2.6" rx="1.3" fill="#27272a" />
                  <rect
                    x="-36"
                    y="6"
                    width={Math.max(4, (node.stability / 100) * 72)}
                    height="2.6"
                    rx="1.3"
                    fill={
                      node.stability <= 25
                        ? '#ef4444'
                        : node.stability < 60
                          ? '#f59e0b'
                          : '#22c55e'
                    }
                  />
                </g>
              </g>
            );
          })}
        </svg>

        {/* Reactive Physics Spark Burst Overlay synced to Territory Captures & Deployments */}
        <ForgeEmberCanvas
          density={0}
          bursts={canvasBursts}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      </div>

      {/* Floating Map Zoom / Reset Controls (Top-Right of Map Canvas) */}
      <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#1c1c21]/90 border border-stone-800 rounded-lg p-1 backdrop-blur-sm">
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-2 text-slate-300 hover:text-white hover:bg-stone-800 rounded transition-colors cursor-pointer"
          aria-label="Zoom In"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-2 text-slate-300 hover:text-white hover:bg-stone-800 rounded transition-colors cursor-pointer"
          aria-label="Zoom Out"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        {zoom > 1 && (
          <button
            type="button"
            onClick={handleResetView}
            className="p-2 text-amber-400 hover:text-amber-300 hover:bg-stone-800 rounded transition-colors cursor-pointer"
            aria-label="Reset Map View"
            title="Reset Map View"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Compact Cartographic Legend (Bottom-Left of Map Canvas, hidden on tiny screens when drawer open) */}
      <div className="hidden sm:flex absolute bottom-3 left-3 items-center gap-3 text-[11px] text-slate-300 bg-[#141417]/90 border border-stone-800/90 px-3 py-1.5 rounded-lg backdrop-blur-sm pointer-events-none">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-slate-400 inline-block" />
          Surface Road
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-sky-400 inline-block" />
          Deep-Seam Tunnel
        </span>
        <span aria-hidden="true">·</span>
        <span className="text-amber-400 font-medium">Octagon: World Engine</span>
        <span aria-hidden="true">·</span>
        <span className="text-red-300 font-medium">Chain: Living Arch</span>
      </div>

      {/* Subtle, Dismissible In-Game Field Clue Control (Bottom-Right of Map Canvas, never blocking active controls or iPad targets) */}
      {!fieldClueDismissed && (
        <div
          className="absolute bottom-3 right-3 z-10 flex flex-col items-end gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {fieldClueOpen && (
            <div
              role="region"
              aria-label="World Engine Field Clue"
              className="w-72 sm:w-80 p-3.5 rounded-xl bg-[#16181f]/95 border border-amber-700/60 shadow-2xl backdrop-blur-sm space-y-2 text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#e5c158] inline-flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                  <span>Field Clue · {PRIMARY_GAME_FIELD_CLUE.engineLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFieldClueOpen(false)}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-stone-800 transition-colors cursor-pointer"
                  aria-label="Close Field Clue"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed italic font-serif">
                {PRIMARY_GAME_FIELD_CLUE.clueText}
              </p>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-800/90 text-[11px] text-slate-400">
                <span>{PRIMARY_GAME_FIELD_CLUE.footerNote}</span>
              </div>
            </div>
          )}

          <div className="inline-flex items-center bg-[#141417]/92 border border-stone-700/90 rounded-lg backdrop-blur-sm overflow-hidden shadow-lg">
            <button
              type="button"
              onClick={() => setFieldClueOpen((v) => !v)}
              aria-expanded={fieldClueOpen}
              className="px-2.5 py-1.5 text-[11px] font-medium text-amber-300 hover:text-amber-200 hover:bg-stone-800/70 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>{fieldClueOpen ? 'Hide Field Clue' : 'Field Clue'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFieldClueOpen(false);
                setFieldClueDismissed(true);
              }}
              className="px-1.5 py-1.5 text-slate-500 hover:text-slate-200 hover:bg-stone-800/70 border-l border-stone-800 transition-colors cursor-pointer"
              aria-label="Dismiss Field Clue"
              title="Dismiss Field Clue"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop / Controller Quick Hover Tooltip (Top-Left of Map Canvas, never covering center nodes) */}
      {inspectedNode && (
        <div className="hidden md:block absolute top-3 left-3 max-w-xs bg-[#18181d]/95 border border-stone-700/90 rounded-xl p-3.5 shadow-xl backdrop-blur-sm pointer-events-none space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-sm font-bold text-slate-100">
              {inspectedNode.name}
            </span>
            <span className="font-mono text-xs tabular-nums text-amber-300">
              {inspectedNode.troops} Troops
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {REGIONS[inspectedNode.region].name} · Owner:{' '}
            <span className="text-slate-200">{formatFactionName(inspectedNode.owner)}</span> ·
            Stability{' '}
            <span className="font-mono tabular-nums text-slate-200">{inspectedNode.stability}</span>
          </p>
          <div className="text-[11px] text-slate-300 space-y-0.5 pt-1 border-t border-stone-800">
            {inspectedNode.isWorldEngine && (
              <p className="text-amber-400 font-medium">
                {inspectedNode.engineTitle} (+3 Silver / +2 Rations · Victory Key)
              </p>
            )}
            {inspectedNode.isCitadel && (
              <p className="text-[#eab308]">Keystone Citadel: Rolls d8 Defense Dice</p>
            )}
            {isLivingArchNode(inspectedNode.id, territories) && (
              <p className="text-[#ef4444]">
                Living Arch Active: +1d6 Defense &amp; Grounds 1 Casualty
              </p>
            )}
            {inspectedNode.isHavenOrFarmland && (
              <p className="text-emerald-300">Haven / Farmland: +3 Rations (or +3 Silver at Starview)</p>
            )}
            {inspectedNode.hasHonestMark && (
              <p className="text-rose-300">Honest Mark Charter: +2 Caloric Rations/turn</p>
            )}
            {inspectedNode.tunnels.length > 0 && (
              <p className="text-sky-300">
                Deep-Seam Tunnel to{' '}
                {inspectedNode.tunnels.map((tid) => territories[tid]?.shortName).join(', ')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
