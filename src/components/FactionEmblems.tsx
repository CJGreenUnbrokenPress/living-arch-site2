/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useId } from 'react';
import { DieResult, FactionId, OwnerId } from '../types/game';

export const KeystoneEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-goldRim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id={`${uid}-stoneBody`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2c2820" />
          <stop offset="100%" stopColor="#141316" />
        </linearGradient>
      </defs>
      {/* Forged Keystone Silhouette with Metallic Bevel */}
      <polygon
        points="11,9 53,9 44.5,55 19.5,55"
        fill={`url(#${uid}-stoneBody)`}
        stroke={`url(#${uid}-goldRim)`}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Top Specular Edge */}
      <line x1="15" y1="12.5" x2="49" y2="12.5" stroke="#fef9c3" strokeOpacity="0.45" strokeWidth="1.3" />
      <polygon
        points="19,16 45,16 39,47 25,47"
        fill="#eab308"
        fillOpacity="0.16"
        stroke="#facc15"
        strokeOpacity="0.85"
        strokeWidth="1.5"
      />
      <path
        d="M32 16V46M23 26H41M25 36H39"
        stroke={`url(#${uid}-goldRim)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="26" r="2.4" fill="#fef08a" />
    </svg>
  );
};

export const LivingArchEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-crimsonArch`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="45%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id={`${uid}-goldLink`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Subtle Hearth Radial Backdrop */}
      <circle cx="32" cy="34" r="22" fill="#ef4444" fillOpacity="0.09" />
      {/* Load-bearing segmented masonry arch */}
      <path
        d="M10 52V32C10 18.745 20.745 8 34 8H30C43.255 8 54 18.745 54 32V52"
        stroke={`url(#${uid}-crimsonArch)`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M18 52V33C18 24.163 25.163 17 34 17H30C38.837 17 46 24.163 46 33V52"
        stroke="#fca5a5"
        strokeOpacity="0.85"
        strokeWidth="1.8"
        strokeDasharray="5 3"
      />
      {/* Interlocked crew chain link at crown */}
      <rect
        x="21.5"
        y="29.5"
        width="12.5"
        height="8.5"
        rx="4.2"
        stroke="#f87171"
        strokeWidth="2.4"
        fill="#191416"
      />
      <rect
        x="30"
        y="29.5"
        width="12.5"
        height="8.5"
        rx="4.2"
        stroke={`url(#${uid}-goldLink)`}
        strokeWidth="2.4"
        fill="#191416"
      />
    </svg>
  );
};

export const FactionBadgeIcon: React.FC<{ owner: OwnerId; className?: string }> = ({
  owner,
  className = 'w-5 h-5',
}) => {
  if (owner === 'torag') return <KeystoneEmblem className={className} />;
  if (owner === 'kazgar') return <LivingArchEmblem className={className} />;
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon
        points="16,3.5 28.5,16 16,28.5 3.5,16"
        fill="#23252d"
        stroke="#94a3b8"
        strokeWidth="2"
      />
      <polygon
        points="16,7.5 24.5,16 16,24.5 7.5,16"
        fill="none"
        stroke="#cbd5e1"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <circle cx="16" cy="16" r="3.5" fill="#cbd5e1" />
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
      ? '#16384d'
      : '#342c1d'
    : '#24252e';
  const bottomShade = highlightWin ? '#18181f' : '#121318';

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none transition-transform duration-150 ${
        rolling ? 'animate-dice-roll' : highlightWin ? 'scale-105' : ''
      }`}
      title={
        die.exploded && die.explosionRolls
          ? `Exploding d8! Rolled ${die.explosionRolls.join(' + ')} = ${die.value}`
          : `${die.sides === 8 ? 'd8' : 'd6'} (${die.source.replace('_', ' ')})`
      }
    >
      <svg viewBox="0 0 60 60" className="w-14 h-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
        <defs>
          <linearGradient id={`${uid}-dieFace`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={topShade} />
            <stop offset="100%" stopColor={bottomShade} />
          </linearGradient>
          <radialGradient id={`${uid}-winAura`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Celebratory Halo for Winning Die or Exploding Conduit Surge d8! */}
        {(highlightWin || die.exploded) && (
          <circle cx="30" cy="30" r="29" fill={`url(#${uid}-winAura)`} />
        )}

        {/* Exploding Conduit Surge Starburst Rays */}
        {die.exploded && (
          <g stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.9">
            <line x1="30" y1="1" x2="30" y2="5" />
            <line x1="30" y1="55" x2="30" y2="59" />
            <line x1="1" y1="30" x2="5" y2="30" />
            <line x1="55" y1="30" x2="59" y2="30" />
          </g>
        )}

        {die.sides === 8 ? (
          <>
            <polygon
              points="30,4 53,17 53,43 30,56 7,43 7,17"
              fill={`url(#${uid}-dieFace)`}
              stroke={highlightWin ? '#fef08a' : strokeColor}
              strokeWidth={highlightWin ? '2.8' : '2.1'}
              strokeLinejoin="round"
            />
            {/* Inner 3D Crystal Facet Lines */}
            <polygon
              points="30,9 48,19.5 48,40.5 30,51 12,40.5 12,19.5"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            <polyline
              points="12,19.5 30,9 48,19.5"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />
          </>
        ) : (
          <>
            <rect
              x="6"
              y="6"
              width="48"
              height="48"
              rx="10"
              fill={`url(#${uid}-dieFace)`}
              stroke={highlightWin ? '#fef08a' : strokeColor}
              strokeWidth={highlightWin ? '2.8' : '2.1'}
            />
            {/* Top Bevel Specular Highlight */}
            <rect
              x="9.5"
              y="9.5"
              width="41"
              height="41"
              rx="7"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.1"
              strokeWidth="1.1"
            />
          </>
        )}

        <text
          x="30"
          y="36"
          textAnchor="middle"
          fill={highlightWin ? '#fef9c3' : '#f8fafc'}
          className="font-mono font-bold text-[21px]"
        >
          {die.value}
        </text>
        <text
          x="30"
          y="49"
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
