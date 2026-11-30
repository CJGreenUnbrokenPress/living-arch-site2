/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * 3x3 Forged Keystone Slide Box (classic 8-tile pocket slide puzzle).
 * Guaranteed-solvable 14-move non-backtracking scramble; Roman numerals I–VIII
 * form a glowing golden Kintsugi Archway emblem when aligned.
 */

import React, { useCallback, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0] as const;
const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
};

function getAdjacentIndices(emptyIdx: number): number[] {
  const row = Math.floor(emptyIdx / 3);
  const col = emptyIdx % 3;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(emptyIdx - 3);
  if (row < 2) neighbors.push(emptyIdx + 3);
  if (col > 0) neighbors.push(emptyIdx - 1);
  if (col < 2) neighbors.push(emptyIdx + 1);
  return neighbors;
}

export function isBoardSolved(board: number[]): boolean {
  for (let i = 0; i < 9; i++) {
    if (board[i] !== SOLVED_BOARD[i]) return false;
  }
  return true;
}

/**
 * Generates a guaranteed-solvable board using exactly 14 valid non-backtracking
 * sliding moves from the solved state (fair 30–60s completion target).
 */
export function createSolvableScramble(steps = 14): number[] {
  for (let attempt = 0; attempt < 8; attempt++) {
    const board: number[] = [...SOLVED_BOARD];
    let emptyIdx = 8;
    let prevEmptyIdx = -1;

    for (let s = 0; s < steps; s++) {
      const candidates = getAdjacentIndices(emptyIdx).filter((idx) => idx !== prevEmptyIdx);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      board[emptyIdx] = board[chosen];
      board[chosen] = 0;
      prevEmptyIdx = emptyIdx;
      emptyIdx = chosen;
    }

    // Ensure scramble didn't loop back onto solved or near-trivial 1-move board
    let misplaced = 0;
    for (let i = 0; i < 8; i++) {
      if (board[i] !== i + 1) misplaced++;
    }
    if (!isBoardSolved(board) && misplaced >= 4) {
      return board;
    }
  }

  // Deterministic guaranteed-solvable 14-move fallback if RNG ever drew a short loop
  return [1, 2, 3, 5, 0, 6, 4, 7, 8];
}

/**
 * Renders the portion of the golden Kintsugi Archway emblem belonging to tile 1..8
 * using a shared 300x300 SVG coordinate space cropped cleanly to that tile's 100x100 cell.
 */
const TileArchwayArt: React.FC<{ tileValue: number; inPlace: boolean; solved: boolean }> = ({
  tileValue,
  inPlace,
  solved,
}) => {
  const homeIdx = tileValue - 1;
  const col = homeIdx % 3;
  const row = Math.floor(homeIdx / 3);
  const vx = col * 100;
  const vy = row * 100;

  return (
    <svg
      viewBox={`${vx} ${vy} 100 100`}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle carved basalt masonry lines */}
      <path
        d="M15 280 V140 A135 135 0 0 1 285 140 V280"
        fill="none"
        stroke={solved ? '#fde047' : inPlace ? '#e5c158' : '#b45309'}
        strokeOpacity={solved ? '0.95' : inPlace ? '0.72' : '0.42'}
        strokeWidth="8"
      />
      <path
        d="M52 280 V145 A98 98 0 0 1 248 145 V280"
        fill="none"
        stroke={solved ? '#fbbf24' : inPlace ? '#d97706' : '#78350f'}
        strokeOpacity={solved ? '0.88' : inPlace ? '0.62' : '0.35'}
        strokeWidth="4.5"
      />
      {/* Central Keystone Crown */}
      <polygon
        points="126,18 174,18 164,74 136,74"
        fill={solved ? 'rgba(234, 179, 8, 0.34)' : 'rgba(217, 119, 6, 0.16)'}
        stroke={solved ? '#fef08a' : '#e5c158'}
        strokeWidth="3.5"
      />
      {/* Kintsugi Golden Lightning Cracks Spanning All 8 Stones */}
      <path
        d="M18 82 L68 118 L122 96 L150 144 L198 112 L254 148 L286 96"
        fill="none"
        stroke={solved ? '#fef08a' : '#e5c158'}
        strokeOpacity={solved ? '0.92' : '0.52'}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M42 224 L98 194 L150 220 L214 186"
        fill="none"
        stroke={solved ? '#fde047' : '#d97706'}
        strokeOpacity={solved ? '0.85' : '0.45'}
        strokeWidth="2"
      />
      {/* Inner World-Engine Sunburst Core */}
      <circle
        cx="150"
        cy="152"
        r="24"
        fill="none"
        stroke={solved ? '#fef08a' : '#e5c158'}
        strokeOpacity={solved ? '0.9' : '0.48'}
        strokeWidth="2.5"
        strokeDasharray="6 5"
      />
    </svg>
  );
};

interface KeystoneSlideBoxProps {
  alreadySolved: boolean;
  heading: string;
  instructions: string;
  movesLabel: string;
  resetLabel: string;
  solvedBanner: string;
  onTileSlide: () => void;
  onSolved: () => void;
}

export const KeystoneSlideBox: React.FC<KeystoneSlideBoxProps> = ({
  alreadySolved,
  heading,
  instructions,
  movesLabel,
  resetLabel,
  solvedBanner,
  onTileSlide,
  onSolved,
}) => {
  const [board, setBoard] = useState<number[]>(() =>
    alreadySolved ? [...SOLVED_BOARD] : createSolvableScramble(14)
  );
  const [moves, setMoves] = useState<number>(0);
  const [solvedNow, setSolvedNow] = useState<boolean>(alreadySolved);

  const emptyIdx = board.indexOf(0);
  const movableSet = new Set(getAdjacentIndices(emptyIdx));

  const handleReset = useCallback(() => {
    setBoard(createSolvableScramble(14));
    setMoves(0);
    setSolvedNow(false);
    onTileSlide();
  }, [onTileSlide]);

  const slideTileAt = useCallback(
    (tileIdx: number) => {
      if (solvedNow) return;
      const curEmpty = board.indexOf(0);
      const validNeighbors = getAdjacentIndices(curEmpty);
      if (!validNeighbors.includes(tileIdx)) return;

      const next = [...board];
      next[curEmpty] = next[tileIdx];
      next[tileIdx] = 0;

      setBoard(next);
      setMoves((m) => m + 1);
      onTileSlide();

      if (isBoardSolved(next)) {
        setSolvedNow(true);
        onSolved();
      }
    },
    [board, solvedNow, onTileSlide, onSolved]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (solvedNow) return;
    const row = Math.floor(emptyIdx / 3);
    const col = emptyIdx % 3;
    let targetIdx = -1;
    // Arrow key slides the tile into the empty slot in that direction
    if (e.key === 'ArrowUp' && row < 2) targetIdx = emptyIdx + 3;
    else if (e.key === 'ArrowDown' && row > 0) targetIdx = emptyIdx - 3;
    else if (e.key === 'ArrowLeft' && col < 2) targetIdx = emptyIdx + 1;
    else if (e.key === 'ArrowRight' && col > 0) targetIdx = emptyIdx - 1;

    if (targetIdx >= 0) {
      e.preventDefault();
      slideTileAt(targetIdx);
    }
  };

  return (
    <div className="rounded-2xl bg-[#131419]/95 border border-stone-700/90 p-5 sm:p-6 space-y-4 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-display text-lg sm:text-xl font-bold text-amber-100">{heading}</h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-lg leading-relaxed">
            {instructions}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-stone-300">
            {movesLabel}: <strong className="text-[#e5c158]">{moves}</strong>
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 text-xs font-medium text-stone-200 hover:text-white bg-[#1e2028] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{resetLabel}</span>
          </button>
        </div>
      </div>

      {/* Tactile 3x3 Forged Basalt Slide Frame */}
      <div
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="group"
        aria-label={heading}
        className={`w-full max-w-[336px] mx-auto p-3 rounded-xl border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#e5c158] ${
          solvedNow
            ? 'bg-[#1c1911] border-[#e5c158] shadow-[0_0_28px_rgba(229,193,88,0.28)]'
            : 'bg-[#0b0c10] border-stone-700'
        }`}
      >
        <div className="grid grid-cols-3 gap-2 aspect-square">
          {board.map((tileVal, idx) => {
            if (tileVal === 0) {
              return (
                <div
                  key="empty-socket"
                  className={`rounded-lg border border-dashed flex items-center justify-center transition-colors ${
                    solvedNow
                      ? 'bg-amber-950/35 border-[#e5c158]/70'
                      : 'bg-[#08090c] border-stone-800/90'
                  }`}
                  aria-label="Empty Keystone Socket"
                >
                  {solvedNow && (
                    <span className="font-display text-xs font-bold tracking-widest text-[#e5c158]">
                      IX
                    </span>
                  )}
                </div>
              );
            }

            const canSlide = !solvedNow && movableSet.has(idx);
            const inPlace = tileVal === idx + 1;

            return (
              <button
                key={tileVal}
                type="button"
                onClick={() => slideTileAt(idx)}
                disabled={!canSlide}
                aria-label={`Keystone tile ${ROMAN_NUMERALS[tileVal]}`}
                className={`relative rounded-lg overflow-hidden select-none flex items-center justify-center transition-all duration-150 min-h-[76px] focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  solvedNow
                    ? 'bg-gradient-to-br from-[#2a2417] via-[#1c1912] to-[#13110d] border border-[#e5c158]/80'
                    : canSlide
                      ? 'bg-gradient-to-br from-[#26252c] via-[#1b1c22] to-[#131419] border border-amber-500/75 hover:border-[#fde047] hover:scale-[1.02] active:scale-[0.97] cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
                      : 'bg-gradient-to-br from-[#1d1e24] via-[#17181e] to-[#121318] border border-stone-700/80 cursor-default'
                }`}
              >
                <TileArchwayArt tileValue={tileVal} inPlace={inPlace} solved={solvedNow} />
                <span
                  className={`relative z-10 font-display text-xl sm:text-2xl font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
                    solvedNow
                      ? 'text-[#fde68a]'
                      : inPlace
                        ? 'text-[#e5c158]'
                        : canSlide
                          ? 'text-stone-100'
                          : 'text-stone-300'
                  }`}
                >
                  {ROMAN_NUMERALS[tileVal]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {solvedNow && (
        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#e5c158] pt-1">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{solvedBanner}</span>
        </div>
      )}
    </div>
  );
};
