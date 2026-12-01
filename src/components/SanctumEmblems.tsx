/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Canonical Unbroken Press 4-Site Puzzle Network Three-Engine Sanctum Visual Standard:
 * - Engine I: HEART (Crimson Pulse & Ember)
 * - Engine II: HANDS (Forged Amber-Brass & Gold)
 * - Engine III: BRAIN (Electric Cobalt-Teal & Cyan)
 *
 * Pure CSS3 + Canonical Inline SVGs (zero external image dependencies).
 */

import React, { useId } from 'react';

export type SanctumEngineKey = 'heart' | 'hand' | 'brain';

export const SANCTUM_ENGINE_TOKENS: Record<
  SanctumEngineKey,
  {
    coreVar: string;
    glowVar: string;
    deepVar: string;
    coreHex: string;
    glowHex: string;
    deepHex: string;
    veinHighlightHex: string;
    cardModifier: string;
  }
> = {
  heart: {
    coreVar: 'var(--engine-heart-core)',
    glowVar: 'var(--engine-heart-glow)',
    deepVar: 'var(--engine-heart-deep)',
    coreHex: '#E11D48',
    glowHex: '#FB7185',
    deepHex: '#4C0519',
    veinHighlightHex: '#FFE4E6',
    cardModifier: 'sanctum-doorway-card--heart',
  },
  hand: {
    coreVar: 'var(--engine-hands-core)',
    glowVar: 'var(--engine-hands-glow)',
    deepVar: 'var(--engine-hands-deep)',
    coreHex: '#D97706',
    glowHex: '#FBBF24',
    deepHex: '#451A03',
    veinHighlightHex: '#FEF3C7',
    cardModifier: 'sanctum-doorway-card--hand',
  },
  brain: {
    coreVar: 'var(--engine-brain-core)',
    glowVar: 'var(--engine-brain-glow)',
    deepVar: 'var(--engine-brain-deep)',
    coreHex: '#0284C7',
    glowHex: '#22D3EE',
    deepHex: '#082F49',
    veinHighlightHex: '#CFFAFE',
    cardModifier: 'sanctum-doorway-card--brain',
  },
};

/**
 * Exact Canonical Inline SVGs for Engine I (Heart), Engine II (Hands), and Engine III (Brain).
 */
export const SanctumEngineIcon: React.FC<{
  engine: SanctumEngineKey;
  className?: string;
}> = ({ engine, className = 'w-10 h-10' }) => {
  if (engine === 'heart') {
    return (
      <svg
        className={`sanctum-icon sanctum-icon-heart ${className}`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.55"
        />
        <circle cx="32" cy="32" r="23.5" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
        <polygon points="32,7 34.5,11.5 32,16 29.5,11.5" fill="currentColor" />
        <path
          d="M32 50C32 50 14 37.5 14 24.5C14 18.5 18.8 14 24.5 14C28.1 14 30.8 16.1 32 18.8C33.2 16.1 35.9 14 39.5 14C45.2 14 50 18.5 50 24.5C50 37.5 32 50 32 50Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 30H25L28 23L32 37L36 26L39 30H46"
          stroke="#FFE4E6"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (engine === 'hand') {
    return (
      <svg
        className={`sanctum-icon sanctum-icon-hands ${className}`}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="27.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeDasharray="6 4"
          opacity="0.7"
        />
        <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
        <path
          d="M23 35V22.5C23 21.1 24.1 20 25.5 20C26.9 20 28 21.1 28 22.5V30M28 29V18.5C28 17.1 29.1 16 30.5 16C31.9 16 33 17.1 33 18.5V29M33 29V19.5C33 18.1 34.1 17 35.5 17C36.9 17 38 18.1 38 19.5V30M38 30V23.5C38 22.1 39.1 21 40.5 21C41.9 21 43 22.1 43 23.5V36.5C43 43.4 38.2 48 31.5 48C25.5 48 21 44 19.5 38.5L17.5 31.5C17.1 30.1 18 28.7 19.4 28.4C20.8 28.1 22.1 29 22.6 30.4L23 32"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="26,37 38,37 36,41 40,44 24,44 28,41" fill="#FEF3C7" opacity="0.92" />
      </svg>
    );
  }

  return (
    <svg
      className={`sanctum-icon sanctum-icon-brain ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="3 4"
        opacity="0.6"
      />
      <circle cx="32" cy="23.5" r="23.5" stroke="currentColor" strokeWidth="0" opacity="0" />
      <circle cx="32" cy="32" r="23.5" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
      <circle cx="32" cy="10.5" r="2.2" fill="#CFFAFE" />
      <circle cx="21" cy="14" r="1.8" fill="currentColor" />
      <circle cx="43" cy="14" r="1.8" fill="currentColor" />
      <path
        d="M30.5 18C25 18 21 21 20.5 25.5C17.5 26.8 16 30 16.5 33.5C17 37 19.5 39.5 22 40.5C22.5 44.5 26 47 30.5 47V18Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M33.5 18C39 18 43 21 43.5 25.5C46.5 26.8 48 30 47.5 33.5C47 37 44.5 39.5 42 40.5C41.5 44.5 38 47 33.5 47V18Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 32Q32 25.5 40.5 32Q32 38.5 23.5 32Z"
        fill="#082F49"
        stroke="#CFFAFE"
        strokeWidth="1.8"
      />
      <polygon points="32,28.8 34.6,32 32,35.2 29.4,32" fill="#67E8F9" />
    </svg>
  );
};

/**
 * Monumental Obsidian Stone-Arch Sanctum Doorway SVG modeled directly on the 3 Official
 * Unbroken Press Reference Plates (Heart Door, Hand Door, Brain Door):
 * - Beveled obsidian stone arch, flanked fluted pillars & keystone capstone crest
 * - Carved glowing runes on arch voussoirs & columns
 * - Riveted double iron doors with branching glowing energy fissures radiating from center
 * - Central stone-rimmed medallion housing the exact Canonical Engine Emblem
 */
export const SanctumArchDoorway: React.FC<{
  engine: SanctumEngineKey;
  unlocked?: boolean;
  dormant?: boolean;
  className?: string;
}> = ({ engine, unlocked = false, dormant = false, className = 'w-28 h-36' }) => {
  const uid = useId();
  const token = SANCTUM_ENGINE_TOKENS[engine];
  const glowIntensity = unlocked ? 1 : dormant ? 0.52 : 0.82;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 230" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <radialGradient id={`${uid}-aura`} cx="50%" cy="57%" r="48%">
            <stop offset="0%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.62' : '0.38'} />
            <stop offset="52%" stopColor={token.coreHex} stopOpacity={unlocked ? '0.28' : '0.14'} />
            <stop offset="100%" stopColor="#0B0D13" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-stone`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A3042" />
            <stop offset="48%" stopColor="#161925" />
            <stop offset="100%" stopColor="#0B0D13" />
          </linearGradient>
          <linearGradient id={`${uid}-doorLeaf`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1A1F2E" />
            <stop offset="55%" stopColor="#121520" />
            <stop offset="100%" stopColor="#0B0D13" />
          </linearGradient>
          <linearGradient id={`${uid}-edgeGlow`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.95' : '0.68'} />
            <stop offset="50%" stopColor={token.coreHex} stopOpacity={unlocked ? '0.78' : '0.45'} />
            <stop offset="100%" stopColor={token.deepHex} stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Ambient Sanctum Aura Behind Doorway */}
        <ellipse
          cx="90"
          cy="132"
          rx="74"
          ry="84"
          fill={`url(#${uid}-aura)`}
          opacity={glowIntensity}
          className={dormant ? undefined : 'animate-forge-breathe'}
        />

        {/* Outer Obsidian Stone Arch Voussoirs */}
        <path
          d="M22 100 C22 44 52 16 90 16 C128 16 158 44 158 100 V218 H22 Z"
          fill={`url(#${uid}-stone)`}
          stroke={`url(#${uid}-edgeGlow)`}
          strokeWidth={unlocked ? '2.4' : '1.8'}
          strokeLinejoin="round"
        />

        {/* Inner Arch Molded Stone Rim */}
        <path
          d="M36 104 C36 58 60 34 90 34 C120 34 144 58 144 104 V212 H36 Z"
          fill="#0B0D13"
          stroke="#2A3042"
          strokeWidth="2.2"
        />

        {/* Flanking Carved Stone Pillars & Pedestal Bases */}
        <rect
          x="10"
          y="96"
          width="30"
          height="12"
          rx="2"
          fill={`url(#${uid}-stone)`}
          stroke={token.coreHex}
          strokeOpacity={glowIntensity * 0.75}
          strokeWidth="1.4"
        />
        <rect
          x="140"
          y="96"
          width="30"
          height="12"
          rx="2"
          fill={`url(#${uid}-stone)`}
          stroke={token.coreHex}
          strokeOpacity={glowIntensity * 0.75}
          strokeWidth="1.4"
        />
        <rect
          x="15"
          y="108"
          width="22"
          height="90"
          fill={`url(#${uid}-stone)`}
          stroke="#2A3042"
          strokeWidth="1.6"
        />
        <rect
          x="143"
          y="108"
          width="22"
          height="90"
          fill={`url(#${uid}-stone)`}
          stroke="#2A3042"
          strokeWidth="1.6"
        />
        <rect
          x="10"
          y="198"
          width="30"
          height="22"
          rx="2"
          fill="#121520"
          stroke={token.coreHex}
          strokeOpacity={glowIntensity * 0.6}
          strokeWidth="1.5"
        />
        <rect
          x="140"
          y="198"
          width="30"
          height="22"
          rx="2"
          fill="#121520"
          stroke={token.coreHex}
          strokeOpacity={glowIntensity * 0.6}
          strokeWidth="1.5"
        />

        {/* Carved Glowing Runes along Arch Arms & Flanking Pillars */}
        <g
          stroke={token.glowHex}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={unlocked ? 0.95 : dormant ? 0.35 : 0.78}
          className="sanctum-door-runes"
        >
          {/* Left Arch Runes */}
          <path d="M35 80 L40 73 L44 80 M47 64 L52 57 L55 62 M60 51 L65 45" />
          {/* Right Arch Runes */}
          <path d="M120 45 L125 51 M131 57 L135 64 M140 73 L145 80" />
          {/* Left Pillar Runes */}
          <path d="M23 124 L29 124 L23 132 L29 132 M26 144 V156 M23 150 L29 147 M23 168 L29 174 L23 180" />
          {/* Right Pillar Runes */}
          <path d="M151 124 L157 124 L151 132 L157 132 M154 144 V156 M151 147 L157 150 M151 168 L157 174 L151 180" />
        </g>

        {/* Double Iron Arched Door Leaves */}
        <path
          d="M44 106 C44 66 64 44 88 43 V210 H44 Z"
          fill={`url(#${uid}-doorLeaf)`}
          stroke="#2A3042"
          strokeWidth="1.8"
        />
        <path
          d="M92 43 C116 44 136 66 136 106 V210 H92 Z"
          fill={`url(#${uid}-doorLeaf)`}
          stroke="#2A3042"
          strokeWidth="1.8"
        />
        {/* Pointed Sub-Panel Recesses */}
        <path
          d="M52 108 C52 78 66 60 82 56 V202 H52 Z"
          fill="#0B0D13"
          fillOpacity="0.65"
          stroke="#2A3042"
          strokeWidth="1.2"
        />
        <path
          d="M98 56 C114 60 128 78 128 108 V202 H98 Z"
          fill="#0B0D13"
          fillOpacity="0.65"
          stroke="#2A3042"
          strokeWidth="1.2"
        />
        {/* Horizontal Crossbars & Center Iron Seam */}
        <line x1="44" y1="132" x2="136" y2="132" stroke="#2A3042" strokeWidth="4" />
        <line
          x1="90"
          y1="43"
          x2="90"
          y2="210"
          stroke="#0B0D13"
          strokeWidth="3.2"
        />
        {/* Hover-Illuminated Center Door Seam Crack (ignites on doorway hover or unlock) */}
        <g
          className={`sanctum-door-seam ${unlocked ? 'sanctum-door-seam--lit' : ''}`}
          style={{ color: token.glowHex }}
        >
          <line
            x1="90"
            y1="44"
            x2="90"
            y2="209"
            stroke={token.coreHex}
            strokeWidth="4.4"
            strokeOpacity="0.52"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1="44"
            x2="90"
            y2="209"
            stroke={token.glowHex}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1="48"
            x2="90"
            y2="205"
            stroke={token.veinHighlightHex}
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>

        {/* Branching Glowing Energy Veins Radiating from Central Medallion */}
        <g
          fill="none"
          stroke={token.coreHex}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={glowIntensity}
          className={dormant ? undefined : 'animate-forge-breathe'}
        >
          {/* Upper Left Branch */}
          <path d="M74 104 Q66 86 58 76 M68 92 Q74 80 77 68 M63 85 L54 88" />
          {/* Upper Right Branch */}
          <path d="M106 104 Q114 86 122 76 M112 92 Q106 80 103 68 M117 85 L126 88" />
          {/* Lower Left Branch */}
          <path d="M74 158 Q66 174 56 186 M69 170 Q75 182 78 194 M62 178 L52 174" />
          {/* Lower Right Branch */}
          <path d="M106 158 Q114 174 124 186 M111 170 Q105 182 102 194 M118 178 L128 174" />
        </g>
        {/* Bright Inner Core Vein Highlight */}
        <g
          fill="none"
          stroke={token.veinHighlightHex}
          strokeWidth="1"
          strokeLinecap="round"
          opacity={glowIntensity * 0.8}
        >
          <path d="M74 104 Q66 86 58 76 M106 104 Q114 86 122 76 M74 158 Q66 174 56 186 M106 158 Q114 174 124 186" />
        </g>

        {/* Forged Iron Door Rivets along Center Stile & Borders */}
        {[58, 74, 90, 174, 190, 204].map((ry) => (
          <g key={`riv-${ry}`} fill="#2A3042" stroke="#0B0D13" strokeWidth="0.7">
            <circle cx="85.5" cy={ry} r="1.7" />
            <circle cx="94.5" cy={ry} r="1.7" />
            <circle cx="48" cy={ry} r="1.5" />
            <circle cx="132" cy={ry} r="1.5" />
          </g>
        ))}

        {/* Floating Ember / Energy Motes inside Door Panels */}
        <g fill={token.glowHex} opacity={glowIntensity * 0.85}>
          <circle cx="62" cy="116" r="1.6" />
          <circle cx="118" cy="114" r="1.4" />
          <circle cx="65" cy="154" r="1.3" />
          <circle cx="119" cy="162" r="1.8" />
          <circle cx="72" cy="188" r="1.2" />
          <circle cx="112" cy="190" r="1.5" />
        </g>

        {/* Top Keystone Capstone Block (Illuminates on Hover) */}
        <g
          className={`sanctum-door-keystone ${unlocked ? 'sanctum-door-keystone--lit' : ''}`}
          style={{ color: token.glowHex }}
        >
          <polygon
            points="66,6 114,6 106,46 74,46"
            fill={`url(#${uid}-stone)`}
            stroke={token.glowHex}
            strokeOpacity={unlocked ? '0.95' : '0.72'}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="72,11 108,11 102,41 78,41"
            fill={token.deepHex}
            fillOpacity="0.86"
            stroke={token.coreHex}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>

        {/* Central Circular Stone-Rimmed Medallion Frame */}
        <circle
          cx="90"
          cy="132"
          r="35"
          fill="#161925"
          stroke="#2A3042"
          strokeWidth="4"
        />
        <circle
          cx="90"
          cy="132"
          r="31.5"
          fill={token.deepHex}
          fillOpacity={unlocked ? '0.92' : '0.78'}
          stroke={token.glowHex}
          strokeWidth={unlocked ? '2.4' : '1.8'}
        />
        <circle
          cx="90"
          cy="132"
          r="37"
          fill="none"
          stroke={token.coreHex}
          strokeOpacity={glowIntensity * 0.75}
          strokeWidth="1.2"
          strokeDasharray="4 5"
          className={dormant ? undefined : 'animate-rune-orbit'}
        />
      </svg>

      {/* Miniature Canonical Engine Crest mounted inside the Top Keystone Capstone */}
      <div className="pointer-events-none absolute top-[5.8%] left-1/2 -translate-x-1/2 w-[15%] aspect-square flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
        <SanctumEngineIcon engine={engine} className="w-full h-full" />
      </div>

      {/* Primary Canonical Engine Emblem centered in the Glowing Medallion */}
      <div className="pointer-events-none absolute top-[57.4%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[31%] aspect-square flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
        <SanctumEngineIcon engine={engine} className="w-full h-full" />
      </div>
    </div>
  );
};

/**
 * Standardized Three-Engine Sanctum HUD Shard / Status Plaque
 */
export const SanctumShardBadge: React.FC<{
  engine: SanctumEngineKey;
  label: string;
  statusText?: string;
  active?: boolean;
  className?: string;
}> = ({ engine, label, statusText, active = false, className = '' }) => {
  const token = SANCTUM_ENGINE_TOKENS[engine];
  return (
    <span
      className={`sanctum-shard-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-xs transition-colors ${className}`}
      style={{
        borderColor: active ? token.glowVar : 'var(--sanctum-stone-bevel)',
        backgroundColor: active
          ? `color-mix(in srgb, ${token.deepVar} 78%, var(--sanctum-obsidian-bg))`
          : 'var(--sanctum-obsidian-bg)',
        boxShadow: active
          ? `0 0 16px color-mix(in srgb, ${token.coreVar} 28%, transparent)`
          : undefined,
      }}
    >
      <SanctumEngineIcon engine={engine} className="w-4 h-4 shrink-0" />
      <span
        className="font-semibold"
        style={{ color: active ? token.glowVar : '#cbd5e1' }}
      >
        {label}
      </span>
      {statusText && (
        <>
          <span aria-hidden="true" className="text-stone-600">
            ·
          </span>
          <span style={{ color: active ? '#fef08a' : '#94a3b8' }}>{statusText}</span>
        </>
      )}
    </span>
  );
};
