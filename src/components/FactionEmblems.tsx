/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React from 'react';
import { DieResult, FactionId, OwnerId } from '../types/game';

export const KeystoneEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <polygon
      points="12,10 52,10 44,54 20,54"
      fill="#1c1c21"
      stroke="#eab308"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <polygon
      points="19,16 45,16 39,47 25,47"
      fill="#eab308"
      fillOpacity="0.18"
      stroke="#facc15"
      strokeWidth="1.5"
    />
    <path
      d="M32 16V46M23 26H41M25 36H39"
      stroke="#eab308"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const LivingArchEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Load-bearing segmented masonry arch */}
    <path
      d="M10 52V32C10 18.745 20.745 8 34 8H30C43.255 8 54 18.745 54 32V52"
      stroke="#ef4444"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M18 52V33C18 24.163 25.163 17 34 17H30C38.837 17 46 24.163 46 33V52"
      stroke="#fca5a5"
      strokeWidth="1.8"
      strokeDasharray="5 3"
    />
    {/* Interlocked crew chain link at crown */}
    <rect
      x="22"
      y="30"
      width="12"
      height="8"
      rx="4"
      stroke="#f87171"
      strokeWidth="2.4"
      fill="#1c1c21"
    />
    <rect
      x="30"
      y="30"
      width="12"
      height="8"
      rx="4"
      stroke="#d97706"
      strokeWidth="2.4"
      fill="#1c1c21"
    />
  </svg>
);

export const FactionBadgeIcon: React.FC<{ owner: OwnerId; className?: string }> = ({
  owner,
  className = 'w-5 h-5',
}) => {
  if (owner === 'torag') return <KeystoneEmblem className={className} />;
  if (owner === 'kazgar') return <LivingArchEmblem className={className} />;
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon
        points="16,4 28,16 16,28 4,16"
        fill="#26262d"
        stroke="#94a3b8"
        strokeWidth="2"
      />
      <circle cx="16" cy="16" r="3.5" fill="#94a3b8" />
    </svg>
  );
};

export const SvgDie: React.FC<{
  die: DieResult;
  faction: FactionId | OwnerId;
  highlightWin?: boolean;
  rolling?: boolean;
}> = ({ die, faction, highlightWin = false, rolling = false }) => {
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

  const bgFill = highlightWin ? '#27272a' : '#16161a';

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${
        rolling ? 'animate-dice-roll' : ''
      }`}
      title={
        die.exploded && die.explosionRolls
          ? `Exploding d8! Rolled ${die.explosionRolls.join(' + ')} = ${die.value}`
          : `${die.sides === 8 ? 'd8' : 'd6'} (${die.source.replace('_', ' ')})`
      }
    >
      <svg viewBox="0 0 56 56" className="w-13 h-13">
        {die.sides === 8 ? (
          <polygon
            points="28,3 50,16 50,40 28,53 6,40 6,16"
            fill={bgFill}
            stroke={strokeColor}
            strokeWidth={highlightWin ? '2.8' : '2'}
          />
        ) : (
          <rect
            x="5"
            y="5"
            width="46"
            height="46"
            rx="8"
            fill={bgFill}
            stroke={strokeColor}
            strokeWidth={highlightWin ? '2.8' : '2'}
          />
        )}
        <text
          x="28"
          y="34"
          textAnchor="middle"
          fill="#f8fafc"
          className="font-mono font-semibold text-[20px]"
        >
          {die.value}
        </text>
        <text
          x="28"
          y="47"
          textAnchor="middle"
          fill={strokeColor}
          className="font-mono text-[8.5px]"
        >
          {die.exploded ? 'd8!' : `d${die.sides}`}
        </text>
      </svg>
    </div>
  );
};
