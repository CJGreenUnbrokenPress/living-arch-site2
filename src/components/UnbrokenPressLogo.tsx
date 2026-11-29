/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useState } from 'react';
import { BRAND_CONFIG } from '../config/brandConfig';

interface UnbrokenPressLogoProps {
  /** 'compact' renders 28px crest icon only; 'full' renders 56px crest + UNBROKEN PRESS serif wordmark */
  variant?: 'compact' | 'full';
  className?: string;
}

function polarPt(cx: number, cy: number, r: number, deg: number): string {
  const rad = (deg * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy - r * Math.sin(rad);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}

function buildVoussoirPolygon(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  degStart: number,
  degEnd: number
): string {
  const degMid = (degStart + degEnd) / 2;
  return [
    polarPt(cx, cy, rInner, degStart),
    polarPt(cx, cy, rOuter, degStart),
    polarPt(cx, cy, rOuter, degMid),
    polarPt(cx, cy, rOuter, degEnd),
    polarPt(cx, cy, rInner, degEnd),
    polarPt(cx, cy, rInner, degMid),
  ].join(' ');
}

// 4 radial voussoir blocks on the left + 4 on the right, flanking the central Keystone (80°–100°)
const LEFT_VOUSSOIRS = [
  [178.5, 160.2],
  [157.8, 139.5],
  [137.1, 118.8],
  [116.4, 101.8],
] as const;

const RIGHT_VOUSSOIRS = [
  [78.2, 63.6],
  [61.2, 42.9],
  [40.5, 22.2],
  [19.8, 1.5],
] as const;

export const UnbrokenPressLogo: React.FC<UnbrokenPressLogoProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const customUrl = BRAND_CONFIG.logoImageUrl.trim();
  const useCustomImg = Boolean(customUrl) && !imgFailed;

  const iconPx = variant === 'compact' ? 28 : 56;

  const crestGraphic = useCustomImg ? (
    <img
      src={customUrl}
      alt="Unbroken Press Arch-and-Chain Crest"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      width={iconPx}
      height={iconPx}
      className={`${variant === 'compact' ? 'w-7 h-7' : 'w-14 h-14'} object-contain shrink-0 rounded`}
    />
  ) : (
    <svg
      viewBox="0 0 120 124"
      width={iconPx}
      height={iconPx}
      className={`${variant === 'compact' ? 'w-7 h-7' : 'w-14 h-14'} shrink-0`}
      role="img"
      aria-label="Unbroken Press Arch-and-Chain Crest"
    >
      {/* Upper-Left 3 Stepped Corner Ashlar Brick Courses */}
      <g fill="#1c2129" stroke="#f1f5f9" strokeWidth="2.1" strokeLinejoin="round">
        {/* Course 1 (Top: 2 ashlar blocks) */}
        <rect x="8" y="8" width="21" height="9" rx="1" />
        <rect x="31" y="8" width="16" height="9" rx="1" />
        {/* Course 2 (Middle stepped) */}
        <rect x="8" y="19" width="13" height="9" rx="1" />
        <rect x="23" y="19" width="14" height="9" rx="1" />
        {/* Course 3 (Lower spandrel step) */}
        <rect x="8" y="30" width="18" height="9" rx="1" />

        {/* Upper-Right 3 Stepped Corner Ashlar Brick Courses (Mirrored) */}
        <rect x="73" y="8" width="16" height="9" rx="1" />
        <rect x="91" y="8" width="21" height="9" rx="1" />
        <rect x="83" y="19" width="14" height="9" rx="1" />
        <rect x="99" y="19" width="13" height="9" rx="1" />
        <rect x="94" y="30" width="18" height="9" rx="1" />
      </g>

      {/* Semicircular Masonry Arch: 4 Radial Voussoir Blocks per Side */}
      <g fill="#222731" stroke="#f1f5f9" strokeWidth="2.2" strokeLinejoin="round">
        {LEFT_VOUSSOIRS.map(([a1, a2], idx) => (
          <polygon
            key={`lv-${idx}`}
            points={buildVoussoirPolygon(60, 58, 25, 45, a1, a2)}
          />
        ))}
        {RIGHT_VOUSSOIRS.map(([a1, a2], idx) => (
          <polygon
            key={`rv-${idx}`}
            points={buildVoussoirPolygon(60, 58, 25, 45, a1, a2)}
          />
        ))}
      </g>

      {/* Oversized Central Trapezoidal Keystone Protruding Above Crown */}
      <polygon
        points="49,8 71,8 66.5,34 53.5,34"
        fill="#2b2416"
        stroke="#e5c158"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <line
        x1="54"
        y1="13.5"
        x2="66"
        y2="13.5"
        stroke="#e5c158"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Two Horizontal Rectangular Impost Blocks at Midline */}
      <g fill="#1e232c" stroke="#e5c158" strokeWidth="2.3" strokeLinejoin="round">
        <rect x="10" y="59" width="29" height="9.5" rx="1.2" />
        <rect x="81" y="59" width="29" height="9.5" rx="1.2" />
      </g>

      {/* Lower Half: Heavy Interlocking Iron Chain Links Meeting at Pointed Heraldic V-Tip */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Left Chain Side */}
        <g transform="translate(24, 76) rotate(68)">
          <rect
            x="-9.5"
            y="-5"
            width="19"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#f1f5f9"
            strokeWidth="2.8"
          />
        </g>
        <g transform="translate(34, 91) rotate(52)">
          <rect
            x="-10"
            y="-5"
            width="20"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#e5c158"
            strokeWidth="2.8"
          />
        </g>
        <g transform="translate(47, 104) rotate(34)">
          <rect
            x="-10"
            y="-5"
            width="20"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#f1f5f9"
            strokeWidth="2.8"
          />
        </g>

        {/* Right Chain Side */}
        <g transform="translate(96, 76) rotate(-68)">
          <rect
            x="-9.5"
            y="-5"
            width="19"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#f1f5f9"
            strokeWidth="2.8"
          />
        </g>
        <g transform="translate(86, 91) rotate(-52)">
          <rect
            x="-10"
            y="-5"
            width="20"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#e5c158"
            strokeWidth="2.8"
          />
        </g>
        <g transform="translate(73, 104) rotate(-34)">
          <rect
            x="-10"
            y="-5"
            width="20"
            height="10"
            rx="5"
            fill="#14181f"
            stroke="#f1f5f9"
            strokeWidth="2.8"
          />
        </g>

        {/* Pointed Heraldic Shield V-Tip Keystone Link at Bottom Center */}
        <polygon
          points="51,106 60,101 69,106 60,119"
          fill="#2b2416"
          stroke="#e5c158"
          strokeWidth="2.8"
        />
        <circle cx="60" cy="108.5" r="2.2" fill="#f1f5f9" />
      </g>
    </svg>
  );

  if (variant === 'compact') {
    return <span className={`inline-flex items-center shrink-0 ${className}`}>{crestGraphic}</span>;
  }

  return (
    <div className={`inline-flex flex-col items-center gap-1.5 select-none ${className}`}>
      {crestGraphic}
      <span className="font-display text-xs sm:text-sm font-bold tracking-[0.22em] text-[#f1f5f9] whitespace-nowrap">
        UNBROKEN PRESS
      </span>
    </div>
  );
};
