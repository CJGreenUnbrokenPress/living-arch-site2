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
    doorClass: string;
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
    doorClass: 'engine-heart',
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
    doorClass: 'engine-hands',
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
    doorClass: 'engine-brain',
  },
};

/**
 * Exact Canonical Inline SVGs for Engine I (Heart), Engine II (Hands), and Engine III (Brain).
 */
export const SanctumEngineIcon: React.FC<{
  engine: SanctumEngineKey;
  className?: string;
}> = ({ engine, className = '' }) => {
  if (engine === 'heart') {
    return (
      <svg
        className={`sanctum-icon sanctum-icon-heart ${className}`.trim()}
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
        className={`sanctum-icon sanctum-icon-hands ${className}`.trim()}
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
      className={`sanctum-icon sanctum-icon-brain ${className}`.trim()}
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

export type SanctumDecoyVariant = 'rift' | 'shaft';

/**
 * Exact Canonical Inline SVGs for Networked Wrong / Decoy / Detour Doors:
 * - Route A ('rift'): Dusk-Amethyst Labyrinth Drift (Diamond Fork)
 * - Route B ('shaft'): Weathered Pewter & Moss Service Shaft (Octagon Service-Grate)
 */
export const SanctumDecoyIcon: React.FC<{
  variant: SanctumDecoyVariant;
  className?: string;
}> = ({ variant, className = '' }) => {
  if (variant === 'rift') {
    return (
      <svg
        className={`sanctum-decoy-icon ${className}`.trim()}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="32,5 59,32 32,59 5,32"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="32,11 53,32 32,53 11,32"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.55"
        />
        <path
          d="M32 46V33M32 33L22 24M32 33L42 24"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="22,29 22,24 27,24"
          stroke="#DDD6FE"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="37,24 42,24 42,29"
          stroke="#DDD6FE"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="16" r="1.6" fill="currentColor" />
        <circle cx="32" cy="48" r="1.6" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      className={`sanctum-decoy-icon ${className}`.trim()}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="21,7 43,7 57,21 57,43 43,57 21,57 7,43 7,21"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="23,12 41,12 52,23 52,41 41,52 23,52 12,41 12,23"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.45"
      />
      <path
        d="M24 18V46M32 16V48M40 18V46M19 26H45M19 38H45"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect
        x="28.5"
        y="28.5"
        width="7"
        height="7"
        rx="1"
        fill="#0B0D13"
        stroke="#ECFCCB"
        strokeWidth="1.8"
      />
    </svg>
  );
};

/**
 * Helper to generate a sculpted toothed gear path for Engine II (Hands) medallion
 */
function buildForgeGearPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  innerR: number
): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i += 1) {
    const isOuter = i % 2 === 0;
    const r = isOuter ? outerR : innerR;
    const a1 = i * step - step * 0.28;
    const a2 = i * step + step * 0.28;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  return `${pts.join(' ')} Z`;
}

const HANDS_MEDALLION_GEAR_PATH = buildForgeGearPath(110, 174, 12, 41.5, 35.5);

/**
 * Monumental Obsidian Stone-Arch Sanctum Doorway SVG modeled directly on the 3 Official
 * Unbroken Press Reference Plates (Heart Door, Hand Door, Brain Door):
 * - Segmented beveled obsidian stone arch voussoirs, stepped Gothic capitals & cracked plinths
 * - Carved glowing runes along arch arms and flanking fluted stone pillars
 * - Riveted double iron doors with multi-tier branching glowing energy veins & floating motes
 * - Engine-specific sculpted Top Keystone Capstone (Heart ember gem / Hands forge gear / Brain royal crown)
 * - Engine-specific Central Stone-Rimmed Medallion Boss framing the exact Canonical Engine Emblem
 */
export const SanctumArchDoorway: React.FC<{
  engine: SanctumEngineKey;
  unlocked?: boolean;
  dormant?: boolean;
  className?: string;
}> = ({ engine, unlocked = false, dormant = false, className = 'w-44 h-60' }) => {
  const uid = useId();
  const token = SANCTUM_ENGINE_TOKENS[engine];
  const glowIntensity = unlocked ? 1 : dormant ? 0.62 : 0.9;
  const runeOpacity = unlocked ? 0.98 : dormant ? 0.48 : 0.84;

  // Radial stone voussoir seam coordinates around arch center (110, 124)
  const voussoirAngles = [165, 146, 126, 54, 34, 15];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 220 296" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <radialGradient id={`${uid}-aura`} cx="50%" cy="58%" r="50%">
            <stop offset="0%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.72' : '0.46'} />
            <stop offset="46%" stopColor={token.coreHex} stopOpacity={unlocked ? '0.36' : '0.2'} />
            <stop offset="100%" stopColor="#0B0D13" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-medallionGlow`} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor={token.veinHighlightHex} stopOpacity={unlocked ? '0.42' : '0.26'} />
            <stop offset="45%" stopColor={token.coreHex} stopOpacity={unlocked ? '0.52' : '0.35'} />
            <stop offset="100%" stopColor={token.deepHex} stopOpacity="0.96" />
          </radialGradient>
          <linearGradient id={`${uid}-stone`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#353D54" />
            <stop offset="44%" stopColor="#1C2131" />
            <stop offset="100%" stopColor="#0D1018" />
          </linearGradient>
          <linearGradient id={`${uid}-stoneDark`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#262C3E" />
            <stop offset="100%" stopColor="#0E111A" />
          </linearGradient>
          <linearGradient id={`${uid}-doorLeaf`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22283A" />
            <stop offset="48%" stopColor="#141824" />
            <stop offset="100%" stopColor="#0B0D13" />
          </linearGradient>
          <linearGradient id={`${uid}-edgeGlow`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.98' : '0.76'} />
            <stop offset="48%" stopColor={token.coreHex} stopOpacity={unlocked ? '0.84' : '0.52'} />
            <stop offset="100%" stopColor={token.deepHex} stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`${uid}-pillarRim`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.8' : '0.52'} />
            <stop offset="50%" stopColor="#333B52" stopOpacity="0.9" />
            <stop offset="100%" stopColor={token.glowHex} stopOpacity={unlocked ? '0.8' : '0.52'} />
          </linearGradient>
          <filter id={`${uid}-veinBlur`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground Shadow Plinth & Ambient Backlight Aura */}
        <ellipse cx="110" cy="285" rx="94" ry="9" fill="#040508" opacity="0.88" />
        <ellipse
          cx="110"
          cy="168"
          rx="94"
          ry="108"
          fill={`url(#${uid}-aura)`}
          opacity={glowIntensity}
          className={dormant ? undefined : 'animate-forge-breathe'}
        />

        {/* Outer Stepped Obsidian Stone Archway Shell */}
        <path
          d="M24 126 C24 54 62 20 110 20 C158 20 196 54 196 126 V282 H24 Z"
          fill={`url(#${uid}-stone)`}
          stroke={`url(#${uid}-edgeGlow)`}
          strokeWidth={unlocked ? '2.6' : '2'}
          strokeLinejoin="round"
        />

        {/* Segmented Stone Arch Voussoir Block Seams & Chiseled Weathering */}
        <g stroke="#0A0C12" strokeWidth="2.1" strokeLinecap="round" opacity="0.88">
          {voussoirAngles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 110 + 62 * Math.cos(rad);
            const y1 = 124 - 62 * Math.sin(rad);
            const x2 = 110 + 88 * Math.cos(rad);
            const y2 = 124 - 88 * Math.sin(rad);
            return <line key={`vs-${deg}`} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)} />;
          })}
          {/* Highlight bevels beside voussoir seams */}
          <path
            d="M32 122 C32 62 66 30 110 30 C154 30 188 62 188 122"
            stroke={token.glowHex}
            strokeWidth="0.9"
            strokeOpacity={glowIntensity * 0.42}
            fill="none"
          />
        </g>

        {/* Deep Molded Inner Stone Arch Recess */}
        <path
          d="M44 130 C44 74 73 46 110 46 C147 46 176 74 176 130 V276 H44 Z"
          fill="#090B10"
          stroke="#31394F"
          strokeWidth="2.4"
        />

        {/* Left & Right Heavy Stepped Gothic Column Capitals */}
        <g>
          {/* Left Capital */}
          <polygon
            points="9,120 48,120 45,134 12,134"
            fill={`url(#${uid}-stone)`}
            stroke={token.glowHex}
            strokeOpacity={glowIntensity * 0.72}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect
            x="13"
            y="134"
            width="31"
            height="7"
            rx="1"
            fill="#141824"
            stroke="#364059"
            strokeWidth="1.2"
          />
          {/* Right Capital */}
          <polygon
            points="172,120 211,120 208,134 175,134"
            fill={`url(#${uid}-stone)`}
            stroke={token.glowHex}
            strokeOpacity={glowIntensity * 0.72}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect
            x="176"
            y="134"
            width="31"
            height="7"
            rx="1"
            fill="#141824"
            stroke="#364059"
            strokeWidth="1.2"
          />

          {/* Fluted Carved Stone Column Shafts */}
          <rect
            x="16"
            y="141"
            width="27"
            height="108"
            fill={`url(#${uid}-stoneDark)`}
            stroke={`url(#${uid}-pillarRim)`}
            strokeWidth="1.5"
          />
          <rect
            x="177"
            y="141"
            width="27"
            height="108"
            fill={`url(#${uid}-stoneDark)`}
            stroke={`url(#${uid}-pillarRim)`}
            strokeWidth="1.5"
          />
          {/* Recessed Column Flute Channels */}
          <rect x="21" y="147" width="17" height="96" rx="1.5" fill="#0B0E15" stroke="#283044" strokeWidth="1.1" />
          <rect x="182" y="147" width="17" height="96" rx="1.5" fill="#0B0E15" stroke="#283044" strokeWidth="1.1" />

          {/* Pointed Gothic Pedestal Crowns & Heavy Cracked Base Blocks */}
          <polygon
            points="12,249 21,239 29.5,246 38,239 46,249 46,257 12,257"
            fill={`url(#${uid}-stone)`}
            stroke={token.coreHex}
            strokeOpacity={glowIntensity * 0.65}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon
            points="174,249 182,239 190.5,246 199,239 208,249 208,257 174,257"
            fill={`url(#${uid}-stone)`}
            stroke={token.coreHex}
            strokeOpacity={glowIntensity * 0.65}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <rect
            x="8"
            y="257"
            width="40"
            height="27"
            rx="2"
            fill="#141824"
            stroke={token.coreHex}
            strokeOpacity={glowIntensity * 0.72}
            strokeWidth="1.6"
          />
          <rect
            x="172"
            y="257"
            width="40"
            height="27"
            rx="2"
            fill="#141824"
            stroke={token.coreHex}
            strokeOpacity={glowIntensity * 0.72}
            strokeWidth="1.6"
          />
          {/* Chiseled Pedestal Stone Cracks */}
          <path d="M16 263 L23 270 L19 279 M34 261 L30 272" stroke="#080A0F" strokeWidth="1.5" />
          <path d="M204 263 L197 270 L201 279 M186 261 L190 272" stroke="#080A0F" strokeWidth="1.5" />
          {/* Threshold Stone Sill */}
          <rect x="48" y="274" width="124" height="10" fill="#131722" stroke="#2D354A" strokeWidth="1.4" />
        </g>

        {/* Glowing Engraved Arch & Pillar Runes (Flare Brightly on Hover) */}
        <g
          stroke={token.glowHex}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={runeOpacity}
          className="sanctum-door-runes"
          style={{ color: token.glowHex }}
        >
          {/* Left Arch Voussoir Runes */}
          <path d="M38 104 L43 96 L48 104 M40 101 H46" />
          <path d="M47 84 L54 76 L58 83 M51 79 L56 79" />
          <path d="M60 66 L67 59 M63 62 L69 67" />
          <path d="M74 52 L80 47 L82 55" />
          {/* Right Arch Voussoir Runes */}
          <path d="M138 55 L140 47 L146 52" />
          <path d="M151 67 L157 62 M153 59 L160 66" />
          <path d="M162 83 L166 76 L173 84 M164 79 L169 79" />
          <path d="M172 104 L177 96 L182 104 M174 101 H180" />
          {/* Left Pillar Runes */}
          <path d="M26 160 L33 160 L26 169 L33 169" />
          <path d="M29.5 182 V198 M26 188 L33 185 M26 193 L33 196" />
          <path d="M26 212 L33 219 L26 226 M29.5 212 V226" />
          {/* Right Pillar Runes */}
          <path d="M187 160 L194 160 L187 169 L194 169" />
          <path d="M190.5 182 V198 M187 185 L194 188 M187 196 L194 193" />
          <path d="M194 212 L187 219 L194 226 M190.5 212 V226" />
        </g>

        {/* Riveted Double Iron Arched Door Leaves */}
        <path
          d="M52 132 C52 84 78 58 108 57 V274 H52 Z"
          fill={`url(#${uid}-doorLeaf)`}
          stroke="#31394F"
          strokeWidth="2"
        />
        <path
          d="M112 57 C142 58 168 84 168 132 V274 H112 Z"
          fill={`url(#${uid}-doorLeaf)`}
          stroke="#31394F"
          strokeWidth="2"
        />

        {/* Gothic Pointed Recessed Sub-Panels inside Each Door Leaf */}
        <path
          d="M61 134 C61 98 78 77 100 72 V168 H61 Z"
          fill="#0B0D14"
          fillOpacity="0.72"
          stroke="#2C3449"
          strokeWidth="1.4"
        />
        <path
          d="M120 72 C142 77 159 98 159 134 V168 H120 Z"
          fill="#0B0D14"
          fillOpacity="0.72"
          stroke="#2C3449"
          strokeWidth="1.4"
        />
        <path
          d="M61 180 H100 V264 H61 Z"
          fill="#0B0D14"
          fillOpacity="0.74"
          stroke="#2C3449"
          strokeWidth="1.4"
        />
        <path
          d="M120 180 H159 V264 H120 Z"
          fill="#0B0D14"
          fillOpacity="0.74"
          stroke="#2C3449"
          strokeWidth="1.4"
        />

        {/* Forged Iron Transom Crossbars & Vertical Center Seam */}
        <rect x="52" y="168" width="116" height="10" fill="#1C2131" stroke="#31394F" strokeWidth="1.4" />
        <line x1="110" y1="57" x2="110" y2="274" stroke="#080A0F" strokeWidth="4.2" />

        {/* Hover-Illuminated Center Double-Door Seam Crack */}
        <g
          className={`sanctum-door-seam ${unlocked ? 'sanctum-door-seam--lit' : ''}`}
          style={{ color: token.glowHex }}
        >
          <line
            x1="110"
            y1="58"
            x2="110"
            y2="273"
            stroke={token.coreHex}
            strokeWidth="5.4"
            strokeOpacity="0.58"
            strokeLinecap="round"
          />
          <line
            x1="110"
            y1="58"
            x2="110"
            y2="273"
            stroke={token.glowHex}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="110"
            y1="62"
            x2="110"
            y2="269"
            stroke={token.veinHighlightHex}
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>

        {/* Multi-Tier Branching Glowing Energy Veins Radiating from Central Medallion */}
        <g
          className={`sanctum-door-veins ${dormant ? '' : 'animate-forge-breathe'}`.trim()}
          filter={`url(#${uid}-veinBlur)`}
          opacity={glowIntensity}
        >
          {/* Outer Luminous Aura Veins */}
          <g
            fill="none"
            stroke={token.coreHex}
            strokeWidth="4.2"
            strokeOpacity="0.58"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Upper Left Dendrite Tree */}
            <path d="M90 142 Q80 120 68 104 Q63 96 58 88 M80 126 Q88 108 93 90 M74 114 Q65 112 58 117 M85 114 L96 104" />
            {/* Upper Right Dendrite Tree */}
            <path d="M130 142 Q140 120 152 104 Q157 96 162 88 M140 126 Q132 108 127 90 M146 114 Q155 112 162 117 M135 114 L124 104" />
            {/* Lower Left Dendrite Tree */}
            <path d="M90 206 Q80 226 67 244 Q62 252 58 260 M82 222 Q90 238 95 256 M74 232 L60 229 M87 236 L98 245" />
            {/* Lower Right Dendrite Tree */}
            <path d="M130 206 Q140 226 153 244 Q158 252 162 260 M138 222 Q130 238 125 256 M146 232 L160 229 M133 236 L122 245" />
          </g>
          {/* Mid-Core Glowing Veins */}
          <g
            fill="none"
            stroke={token.glowHex}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M90 142 Q80 120 68 104 Q63 96 58 88 M80 126 Q88 108 93 90 M74 114 Q65 112 58 117" />
            <path d="M130 142 Q140 120 152 104 Q157 96 162 88 M140 126 Q132 108 127 90 M146 114 Q155 112 162 117" />
            <path d="M90 206 Q80 226 67 244 Q62 252 58 260 M82 222 Q90 238 95 256 M74 232 L60 229" />
            <path d="M130 206 Q140 226 153 244 Q158 252 162 260 M138 222 Q130 238 125 256 M146 232 L160 229" />
          </g>
          {/* White-Hot Inner Filament */}
          <g
            fill="none"
            stroke={token.veinHighlightHex}
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.9"
          >
            <path d="M90 142 Q80 120 68 104 M130 142 Q140 120 152 104 M90 206 Q80 226 67 244 M130 206 Q140 226 153 244" />
          </g>
        </g>

        {/* Forged Iron Rivets Down Center Stiles & Perimeter */}
        {[72, 88, 104, 120, 224, 240, 256, 268].map((ry) => (
          <g key={`riv-${ry}`} fill="#323A50" stroke="#080A0F" strokeWidth="0.9">
            <circle cx="104.5" cy={ry} r="2" />
            <circle cx="115.5" cy={ry} r="2" />
            <circle cx="56.5" cy={ry} r="1.7" />
            <circle cx="163.5" cy={ry} r="1.7" />
          </g>
        ))}

        {/* Floating Glowing Energy Motes / Sparks */}
        <g fill={token.veinHighlightHex} opacity={glowIntensity * 0.92}>
          <circle cx="71" cy="144" r="1.8" fill={token.glowHex} />
          <circle cx="149" cy="140" r="1.6" fill={token.glowHex} />
          <circle cx="66" cy="196" r="1.7" />
          <circle cx="153" cy="204" r="2" fill={token.glowHex} />
          <circle cx="80" cy="252" r="1.5" />
          <circle cx="140" cy="250" r="1.6" fill={token.glowHex} />
          <circle cx="96" cy="84" r="1.3" />
          <circle cx="124" cy="86" r="1.4" fill={token.glowHex} />
        </g>

        {/* Top Oversized Beveled Keystone Capstone (Engine-Specific Sculpted Crest) */}
        <g
          className={`sanctum-door-keystone ${unlocked ? 'sanctum-door-keystone--lit' : ''}`}
          style={{ color: token.glowHex }}
        >
          <polygon
            points="78,6 142,6 132,62 88,62"
            fill={`url(#${uid}-stone)`}
            stroke={token.glowHex}
            strokeOpacity={unlocked ? '0.98' : '0.82'}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <polygon
            points="85,12 135,12 127,56 93,56"
            fill={token.deepHex}
            fillOpacity="0.92"
            stroke={token.coreHex}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Corner Keystone Bolts */}
          <circle cx="86" cy="15" r="1.6" fill="#475569" />
          <circle cx="134" cy="15" r="1.6" fill="#475569" />
          <circle cx="93" cy="52" r="1.5" fill="#475569" />
          <circle cx="127" cy="52" r="1.5" fill="#475569" />

          {/* Brain Keystone Royal Crown Accent */}
          {engine === 'brain' && (
            <path
              d="M97 23 L101 16 L106 21 L110 14 L114 21 L119 16 L123 23 Z"
              fill={token.glowHex}
              fillOpacity="0.35"
              stroke={token.veinHighlightHex}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}
          {/* Hands Keystone Toothed Gear Halo */}
          {engine === 'hand' && (
            <circle
              cx="110"
              cy="34"
              r="16"
              fill="none"
              stroke={token.glowHex}
              strokeWidth="2"
              strokeDasharray="3.5 2.5"
              opacity="0.82"
            />
          )}
          {/* Heart Keystone Diamond Ember Halo */}
          {engine === 'heart' && (
            <polygon
              points="110,15 113.5,20 110,25 106.5,20"
              fill={token.veinHighlightHex}
              opacity="0.9"
            />
          )}
        </g>

        {/* Central Sculpted Stone-Rimmed Medallion Boss */}
        <g>
          {/* Outer Carved Stone Medallion Collar */}
          <circle
            cx="110"
            cy="174"
            r="49"
            fill="#1B2030"
            stroke="#364059"
            strokeWidth="4.2"
          />
          <circle
            cx="110"
            cy="174"
            r="45"
            fill="#0D1018"
            stroke={token.coreHex}
            strokeOpacity={glowIntensity * 0.85}
            strokeWidth="2"
          />

          {/* Engine-Specific Medallion Architectural Ornaments */}
          {engine === 'hand' && (
            <path
              d={HANDS_MEDALLION_GEAR_PATH}
              fill={token.deepHex}
              stroke={token.glowHex}
              strokeWidth="2"
              strokeLinejoin="round"
              opacity={glowIntensity}
            />
          )}

          {engine === 'brain' && (
            <g opacity={glowIntensity}>
              {/* 4-Point Celestial Compass Star Ring (matches Brain Door plate) */}
              <polygon
                points="110,130 117,166 154,174 117,182 110,218 103,182 66,174 103,166"
                fill={token.coreHex}
                fillOpacity="0.26"
                stroke={token.glowHex}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Royal 5-Point Crown Crest at Top of Medallion */}
              <path
                d="M92 146 L96 135 L103 142 L110 131 L117 142 L124 135 L128 146 Z"
                fill={token.coreHex}
                fillOpacity="0.45"
                stroke={token.veinHighlightHex}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {engine === 'heart' && (
            <g opacity={glowIntensity}>
              {/* Crimson Ember Compass Rays behind Heart Medallion */}
              <polygon
                points="110,131 116,167 151,174 116,181 110,217 104,181 69,174 104,167"
                fill={token.coreHex}
                fillOpacity="0.24"
                stroke={token.glowHex}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Inner Glowing Medallion Dish */}
          <circle
            cx="110"
            cy="174"
            r="35.5"
            fill={`url(#${uid}-medallionGlow)`}
            stroke={token.glowHex}
            strokeWidth={unlocked ? '2.6' : '2'}
          />

          {/* Orbiting Arcane Ring */}
          <circle
            cx="110"
            cy="174"
            r="47.5"
            fill="none"
            stroke={token.glowHex}
            strokeOpacity={glowIntensity * 0.72}
            strokeWidth="1.3"
            strokeDasharray="5 6"
            className={dormant ? undefined : 'animate-rune-orbit'}
          />
        </g>
      </svg>

      {/* Miniature Canonical Engine Crest Mounted Inside the Top Keystone Capstone */}
      <div className="pointer-events-none absolute top-[6.8%] left-1/2 -translate-x-1/2 w-[16.5%] aspect-square flex items-center justify-center transition-transform duration-200 group-hover:scale-115">
        <SanctumEngineIcon engine={engine} className="sanctum-icon--fill" />
      </div>

      {/* Primary Canonical Engine Emblem Centered Inside the Sculpted Glowing Medallion */}
      <div className="pointer-events-none absolute top-[58.8%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[29.5%] aspect-square flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
        <SanctumEngineIcon engine={engine} className="sanctum-icon--fill" />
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
      <SanctumEngineIcon engine={engine} className="sanctum-icon--badge shrink-0" />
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
