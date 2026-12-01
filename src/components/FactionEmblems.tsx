/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useId } from 'react';
import { DieResult, FactionId, OwnerId, StanceId } from '../types/game';

export const KeystoneEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-goldRim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id={`${uid}-stoneBody`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#352f23" />
          <stop offset="55%" stopColor="#1e1b17" />
          <stop offset="100%" stopColor="#111014" />
        </linearGradient>
        <radialGradient id={`${uid}-crownGlow`} cx="50%" cy="40%" r="48%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Subtle Ambient Gold Crown Aura */}
      <circle cx="32" cy="30" r="24" fill={`url(#${uid}-crownGlow)`} />
      {/* Forged Keystone Silhouette with Chamfered Metallic Bevel */}
      <polygon
        points="10,9 54,9 45,55 19,55"
        fill={`url(#${uid}-stoneBody)`}
        stroke={`url(#${uid}-goldRim)`}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Top & Diagonal Specular Bevel Sheen */}
      <line x1="14.5" y1="12.5" x2="49.5" y2="12.5" stroke="#fef9c3" strokeOpacity="0.6" strokeWidth="1.4" />
      <polygon
        points="18.5,16 45.5,16 39.5,48 24.5,48"
        fill="#eab308"
        fillOpacity="0.14"
        stroke="#facc15"
        strokeOpacity="0.88"
        strokeWidth="1.4"
      />
      {/* Engraved Keystone Structural Flutes */}
      <path
        d="M32 15.5V48M22.5 25.5H41.5M24.5 36.5H39.5"
        stroke={`url(#${uid}-goldRim)`}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Faceted Topaz Sovereign Jewel at Center */}
      <polygon
        points="32,20.5 36.5,25.5 32,30.5 27.5,25.5"
        fill="#fde047"
        stroke="#fef9c3"
        strokeWidth="1"
      />
      <circle cx="32" cy="25.5" r="1.3" fill="#ffffff" />
      {/* Corner Rivets */}
      <circle cx="15.5" cy="14" r="1.2" fill="#fde047" fillOpacity="0.7" />
      <circle cx="48.5" cy="14" r="1.2" fill="#fde047" fillOpacity="0.7" />
    </svg>
  );
};

export const LivingArchEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-crimsonArch`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fecaca" />
          <stop offset="42%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={`${uid}-goldLink`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id={`${uid}-hearthCore`} cx="50%" cy="56%" r="48%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#ef4444" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Warm Hearth Radial Backdrop */}
      <circle cx="32" cy="35" r="24" fill={`url(#${uid}-hearthCore)`} />
      {/* Grounded Basalt Arch Pedestals */}
      <rect x="6.5" y="49" width="10" height="4.5" rx="1.2" fill="#272024" stroke="#ef4444" strokeWidth="1.2" />
      <rect x="47.5" y="49" width="10" height="4.5" rx="1.2" fill="#272024" stroke="#ef4444" strokeWidth="1.2" />
      {/* Load-bearing Segmented Masonry Arch */}
      <path
        d="M11 49V32C11 19.3 20.4 9 32 9C43.6 9 53 19.3 53 32V49"
        stroke={`url(#${uid}-crimsonArch)`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      {/* Voussoir Mortar Joint Notches */}
      <path
        d="M18.5 50V33C18.5 24.4 24.5 17.5 32 17.5C39.5 17.5 45.5 24.4 45.5 33V50"
        stroke="#fca5a5"
        strokeOpacity="0.85"
        strokeWidth="1.7"
        strokeDasharray="4.5 3"
      />
      {/* Crown Keystone Spark */}
      <polygon points="32,5 35.5,11 32,14.5 28.5,11" fill="#fde047" stroke="#991b1b" strokeWidth="0.9" />
      {/* Interlocked Forged Crew Chain Link at Center */}
      <rect
        x="20.5"
        y="29.5"
        width="13.5"
        height="9"
        rx="4.5"
        stroke="#f87171"
        strokeWidth="2.6"
        fill="#1a1214"
      />
      <rect
        x="30"
        y="29.5"
        width="13.5"
        height="9"
        rx="4.5"
        stroke={`url(#${uid}-goldLink)`}
        strokeWidth="2.6"
        fill="#1a1214"
      />
      {/* Specular Rivet Spark at Link Crossing */}
      <circle cx="32" cy="34" r="1.8" fill="#fef08a" />
    </svg>
  );
};

export const FactionBadgeIcon: React.FC<{ owner: OwnerId; className?: string }> = ({
  owner,
  className = 'w-5 h-5',
}) => {
  const uid = useId();
  if (owner === 'torag') return <KeystoneEmblem className={className} />;
  if (owner === 'kazgar') return <LivingArchEmblem className={className} />;
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-ironRim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <polygon
        points="16,3 29,16 16,29 3,16"
        fill="#20232b"
        stroke={`url(#${uid}-ironRim)`}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="16,7.5 24.5,16 16,24.5 7.5,16"
        fill="#334155"
        fillOpacity="0.35"
        stroke="#cbd5e1"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <polygon points="16,12 20,16 16,20 12,16" fill="#cbd5e1" />
    </svg>
  );
};

/**
 * Custom Bespoke Tactical Stance SVG Icons for CombatModal (Heavy Press / Ledger & Bread / Conduit Surge)
 */
export const StanceIcon: React.FC<{
  stance: StanceId;
  active?: boolean;
  className?: string;
}> = ({ stance, active = false, className = 'w-5 h-5' }) => {
  const uid = useId();
  if (stance === 'HEAVY_PRESS') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-press`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={active ? '#fef08a' : '#e2e8f0'} />
            <stop offset="100%" stopColor={active ? '#d97706' : '#94a3b8'} />
          </linearGradient>
        </defs>
        {/* Forged Tower Shield & Crushing Wedge */}
        <path
          d="M6 7.5 L16 4 L26 7.5 V16.5 C26 22.2 21.5 26.2 16 28.5 C10.5 26.2 6 22.2 6 16.5 Z"
          fill={active ? '#2b2113' : '#1b1d24'}
          stroke={`url(#${uid}-press)`}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M11 13.5 H21 M16 9 V23 M12.5 19 L16 22.5 L19.5 19"
          stroke={active ? '#fde047' : '#cbd5e1'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (stance === 'LEDGER_BREAD') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ledger`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={active ? '#fde68a' : '#cbd5e1'} />
            <stop offset="100%" stopColor={active ? '#f59e0b' : '#64748b'} />
          </linearGradient>
        </defs>
        {/* Balanced Scales of Honest Marks & Shared Bread */}
        <path
          d="M16 5 V25 M10 25 H22 M7 10.5 H25"
          stroke={`url(#${uid}-ledger)`}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M7 10.5 L4.5 17.5 C5.6 19.2 8.4 19.2 9.5 17.5 Z"
          fill={active ? '#332613' : '#1e2028'}
          stroke={active ? '#fbbf24' : '#94a3b8'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M25 10.5 L22.5 17.5 C23.6 19.2 26.4 19.2 27.5 17.5 Z"
          fill={active ? '#332613' : '#1e2028'}
          stroke={active ? '#fbbf24' : '#94a3b8'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="10.5" r="2.2" fill={active ? '#fef08a' : '#cbd5e1'} />
      </svg>
    );
  }

  // CONDUIT_SURGE
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-surge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      {/* Octagonal Star-Iron Conduit Prism + Arcing Bolt */}
      <polygon
        points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
        fill={active ? '#122a3a' : '#161b24'}
        stroke={`url(#${uid}-surge)`}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <polygon
        points="17.5,7.5 10.5,17 15.8,17 14.2,24.5 21.5,14.8 16.2,14.8"
        fill={active ? '#7dd3fc' : '#38bdf8'}
        stroke="#e0f2fe"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const SvgDie: React.FC<{
  die: DieResult;
  faction: FactionId | OwnerId;
  highlightWin?: boolean;
  rolling?: boolean;
}> = ({ die, faction, highlightWin = false, rolling = false }) => {
  const uid = useId();
  const strokeColor =
    die.source === 'conduit_surge'
      ? '#38bdf8'
      : die.source === 'living_arch'
        ? '#f97316'
        : faction === 'torag'
          ? '#eab308'
          : faction === 'kazgar'
            ? '#ef4444'
            : '#94a3b8';

  const topShade = highlightWin
    ? die.source === 'conduit_surge'
      ? '#17435c'
      : '#3b301b'
    : '#272933';
  const bottomShade = highlightWin ? '#17171f' : '#111218';

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none transition-transform duration-150 ${
        rolling ? 'animate-dice-roll' : highlightWin ? 'animate-die-slam scale-105' : 'animate-die-slam'
      }`}
      title={
        die.exploded && die.explosionRolls
          ? `Exploding d8! Rolled ${die.explosionRolls.join(' + ')} = ${die.value}`
          : `${die.sides === 8 ? 'd8' : 'd6'} (${die.source.replace('_', ' ')})`
      }
    >
      <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_6px_14px_rgba(0,0,0,0.7)]">
        <defs>
          <linearGradient id={`${uid}-dieFace`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={topShade} />
            <stop offset="100%" stopColor={bottomShade} />
          </linearGradient>
          <linearGradient id={`${uid}-dieRim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={highlightWin ? '#fef9c3' : '#e2e8f0'} stopOpacity={highlightWin ? '1' : '0.85'} />
            <stop offset="45%" stopColor={strokeColor} />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.65" />
          </linearGradient>
          <radialGradient id={`${uid}-winAura`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={die.exploded ? '#7dd3fc' : strokeColor} stopOpacity="0.52" />
            <stop offset="65%" stopColor={strokeColor} stopOpacity="0.16" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Celebratory Halo for Winning Die or Exploding Conduit Surge d8! */}
        {(highlightWin || die.exploded) && (
          <circle
            cx="32"
            cy="32"
            r="31"
            fill={`url(#${uid}-winAura)`}
            className={die.exploded ? 'animate-starburst' : 'animate-forge-breathe'}
          />
        )}

        {/* Exploding Conduit Surge 8-Point Starburst Rays */}
        {die.exploded && (
          <g
            stroke="#bae6fd"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="animate-starburst"
          >
            <line x1="32" y1="1.5" x2="32" y2="6.5" />
            <line x1="32" y1="57.5" x2="32" y2="62.5" />
            <line x1="1.5" y1="32" x2="6.5" y2="32" />
            <line x1="57.5" y1="32" x2="62.5" y2="32" />
            <line x1="10" y1="10" x2="14" y2="14" stroke="#38bdf8" />
            <line x1="54" y1="10" x2="50" y2="14" stroke="#38bdf8" />
            <line x1="10" y1="54" x2="14" y2="50" stroke="#38bdf8" />
            <line x1="54" y1="54" x2="50" y2="50" stroke="#38bdf8" />
          </g>
        )}

        {die.sides === 8 ? (
          <>
            <polygon
              points="32,5 55.5,18.5 55.5,45.5 32,59 8.5,45.5 8.5,18.5"
              fill={`url(#${uid}-dieFace)`}
              stroke={`url(#${uid}-dieRim)`}
              strokeWidth={highlightWin ? '2.8' : '2.2'}
              strokeLinejoin="round"
            />
            {/* Inner 3D Crystal Facets & Top Specular Edge */}
            <polygon
              points="32,10.5 50.5,21 50.5,43 32,53.5 13.5,43 13.5,21"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <polyline
              points="13.5,21 32,10.5 50.5,21"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.3"
              strokeWidth="1.3"
            />
            <line x1="32" y1="5" x2="32" y2="10.5" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1" />
            <line x1="8.5" y1="18.5" x2="13.5" y2="21" stroke={strokeColor} strokeOpacity="0.35" strokeWidth="1" />
            <line x1="55.5" y1="18.5" x2="50.5" y2="21" stroke={strokeColor} strokeOpacity="0.35" strokeWidth="1" />
          </>
        ) : (
          <>
            <rect
              x="7.5"
              y="7.5"
              width="49"
              height="49"
              rx="10.5"
              fill={`url(#${uid}-dieFace)`}
              stroke={`url(#${uid}-dieRim)`}
              strokeWidth={highlightWin ? '2.8' : '2.2'}
            />
            {/* Inner Bevel Frame & Engraved Corner Studs */}
            <rect
              x="11.5"
              y="11.5"
              width="41"
              height="41"
              rx="7"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.14"
              strokeWidth="1.1"
            />
            <line x1="16" y1="11.5" x2="48" y2="11.5" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.2" />
            <circle cx="15" cy="15" r="1" fill={strokeColor} fillOpacity="0.5" />
            <circle cx="49" cy="15" r="1" fill={strokeColor} fillOpacity="0.5" />
            <circle cx="15" cy="49" r="1" fill={strokeColor} fillOpacity="0.4" />
            <circle cx="49" cy="49" r="1" fill={strokeColor} fillOpacity="0.4" />
          </>
        )}

        <text
          x="32"
          y="38"
          textAnchor="middle"
          fill={highlightWin ? '#fef9c3' : '#f8fafc'}
          className="font-mono font-bold text-[22px]"
        >
          {die.value}
        </text>
        <text
          x="32"
          y="51.5"
          textAnchor="middle"
          fill={die.exploded ? '#7dd3fc' : strokeColor}
          className="font-mono font-semibold text-[8.5px]"
        >
          {die.exploded ? 'd8!' : `d${die.sides}`}
        </text>
      </svg>
    </div>
  );
};
