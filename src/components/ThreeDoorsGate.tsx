/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HelpCircle,
  KeyRound,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { soundFX } from '../utils/sound';

/**
 * Centralized Three Doors World Engine Gate Configuration (Gate 1 — Engine I • The Heart).
 * Doors II & III display as "LOCKED / AWAITING CLUE" automatically while their phrases are empty.
 */
export const LIVING_ARCH_GATE_CONFIG = {
  storageKey: 'unbroken_hunt_doors',
  phraseHashes: {
    // SHA-256 hex digest of normalized (.trim().toLowerCase()) Engine I key phrase
    heart: 'bc55aba01bda9d32bd95d4555b12784b6f00a15712eb55bea7a48c525bfc4d17',
    hand: '',
    brain: '',
  },
  destinations: {
    heart: 'https://unbrokenpress.com',
    hand: 'https://unbrokenpress.com',
    brain: 'https://unbrokenpress.com',
  },
  clues: {
    heart:
      'Cold iron turns the World Engines, yet only what warms the home outlasts the siege. Look for the two words of an unbroken hearth.',
  },
} as const;

export const PRIMARY_GAME_FIELD_CLUE = {
  engineLabel: 'Engine I • The Heart',
  title: 'Field Clue — World Engine I',
  clueText: LIVING_ARCH_GATE_CONFIG.clues.heart,
  footerNote: 'Enter this phrase at Door I (The Heart) on the Title Gate.',
} as const;

export type DoorId = 'heart' | 'hand' | 'brain';

function isDoorConfigured(id: DoorId): boolean {
  return LIVING_ARCH_GATE_CONFIG.phraseHashes[id].trim().length > 0;
}

interface DoorDefinition {
  id: DoorId;
  roman: 'I' | 'II' | 'III';
  cardTitle: string;
  subLabel: string;
  modalHeader: string;
  domainLabel: string;
  engineLoreName: string;
  riddle: string;
  clueHint: string;
  awaitingNotice: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
  accentGlow: string;
}

const DOORS: DoorDefinition[] = [
  {
    id: 'heart',
    roman: 'I',
    cardTitle: 'Door I — The Heart',
    subLabel: 'Engine I • Heart',
    modalHeader: 'Engine I • The Heart',
    domainLabel: 'Empathy & Story',
    engineLoreName: 'Heart of the Mountain',
    riddle:
      'Deep beneath the Southern Iron Ridge beats the first World Engine—sustained not by heavy crowns, but by the solidarity of crews who share bread in the dark. Speak the Key Phrase forged in empathy and story to unseal the Heart Gate.',
    clueHint: LIVING_ARCH_GATE_CONFIG.clues.heart,
    awaitingNotice: 'Gate 1 is awaiting its Key Phrase.',
    accentText: 'text-amber-300',
    accentBorder: 'hover:border-amber-500/70',
    accentBg: 'from-amber-950/35 via-[#181920] to-[#14151a]',
    accentGlow: 'rgba(245, 158, 11, 0.16)',
  },
  {
    id: 'hand',
    roman: 'II',
    cardTitle: 'Door II — The Hand',
    subLabel: 'Engine II • Hand',
    modalHeader: 'Engine II • The Hand',
    domainLabel: 'Craft & Action',
    engineLoreName: "Thunder's Anvil",
    riddle:
      'High upon the Northern Caldera, the great drop-hammer answers only to calloused palms, honest iron, and the weight of craft under strain.',
    clueHint:
      "Gate 2 is not open yet. Watch for upcoming clues across Mr. Green's Evo Crush and Unbroken Press.",
    awaitingNotice:
      'This World Engine seal is currently dormant. Gate 2 (The Hand) will open once its clue is forged and released.',
    accentText: 'text-[#e5c158]',
    accentBorder: 'hover:border-[#e5c158]/60',
    accentBg: 'from-orange-950/20 via-[#181920] to-[#14151a]',
    accentGlow: 'rgba(229, 193, 88, 0.14)',
  },
  {
    id: 'brain',
    roman: 'III',
    cardTitle: 'Door III — The Brain',
    subLabel: 'Engine III • Brain',
    modalHeader: 'Engine III • The Brain',
    domainLabel: 'Logic & Science',
    engineLoreName: 'The Sunken Needle',
    riddle:
      'Along the Western Sunken Coast, the barometric spire reads every fracture in the granite sky through pattern, pressure, and disciplined reason.',
    clueHint:
      "Gate 3 is not open yet. Watch for upcoming clues across Mr. Green's Brain Blaster and Unbroken Press.",
    awaitingNotice:
      'This World Engine seal is currently dormant. Gate 3 (The Brain) will open once its clue is decoded and released.',
    accentText: 'text-sky-300',
    accentBorder: 'hover:border-sky-400/60',
    accentBg: 'from-sky-950/20 via-[#181920] to-[#14151a]',
    accentGlow: 'rgba(56, 189, 248, 0.14)',
  },
];

type UnlockedDoorsState = Record<DoorId, boolean>;
type VerifiedDestinationsState = Partial<Record<DoorId, string>>;

function readUnlockedDoors(): UnlockedDoorsState {
  const fallback: UnlockedDoorsState = { heart: false, hand: false, brain: false };
  try {
    const raw = window.localStorage.getItem(LIVING_ARCH_GATE_CONFIG.storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
    return {
      heart: isDoorConfigured('heart') && Boolean(parsed.heart),
      hand: isDoorConfigured('hand') && Boolean(parsed.hand),
      brain: isDoorConfigured('brain') && Boolean(parsed.brain),
    };
  } catch {
    return fallback;
  }
}

function readVerifiedDestinations(): VerifiedDestinationsState {
  try {
    const raw = window.localStorage.getItem(LIVING_ARCH_GATE_CONFIG.storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { verifiedDestinations?: Record<string, unknown> };
    const stored = parsed?.verifiedDestinations;
    if (!stored || typeof stored !== 'object') return {};
    const result: VerifiedDestinationsState = {};
    (['heart', 'hand', 'brain'] as DoorId[]).forEach((id) => {
      const candidate = stored[id];
      if (typeof candidate === 'string' && candidate.startsWith('https://')) {
        result[id] = candidate;
      }
    });
    return result;
  } catch {
    return {};
  }
}

function saveUnlockedDoor(
  doorId: DoorId,
  verifiedDestinationUrl: string
): { doors: UnlockedDoorsState; destinations: VerifiedDestinationsState } {
  const current = readUnlockedDoors();
  const next: UnlockedDoorsState = { ...current, [doorId]: true };
  const currentDestinations = readVerifiedDestinations();
  const nextDestinations: VerifiedDestinationsState = {
    ...currentDestinations,
    [doorId]: verifiedDestinationUrl,
  };
  try {
    const existingRaw = window.localStorage.getItem(LIVING_ARCH_GATE_CONFIG.storageKey);
    const existingObj =
      existingRaw && typeof JSON.parse(existingRaw) === 'object' && JSON.parse(existingRaw) !== null
        ? (JSON.parse(existingRaw) as Record<string, unknown>)
        : {};
    window.localStorage.setItem(
      LIVING_ARCH_GATE_CONFIG.storageKey,
      JSON.stringify({ ...existingObj, ...next, verifiedDestinations: nextDestinations })
    );
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
  return { doors: next, destinations: nextDestinations };
}

function normalizePhrase(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Door I — Glowing Star-Iron / Arcane Heart Emblem
 */
const EngineHeartEmblem: React.FC<{ unlocked?: boolean; className?: string }> = ({
  unlocked = false,
  className = 'w-11 h-11',
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="heartCoreGlow" cx="50%" cy="48%" r="50%">
        <stop offset="0%" stopColor={unlocked ? '#fde68a' : '#f59e0b'} stopOpacity="0.9" />
        <stop offset="55%" stopColor="#dc2626" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#1c1917" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Octagonal Forged Brass Outer Frame */}
    <polygon
      points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20"
      fill="#12141a"
      stroke={unlocked ? '#e5c158' : '#78716c'}
      strokeWidth="2"
    />
    <circle cx="32" cy="32" r="21" fill="url(#heartCoreGlow)" />
    {/* Subtle Arcane Rune Ring */}
    <circle
      cx="32"
      cy="32"
      r="22"
      stroke="#d97706"
      strokeOpacity={unlocked ? '0.85' : '0.45'}
      strokeWidth="1.2"
      strokeDasharray="3 4"
    />
    {/* Faceted Star-Iron Heart */}
    <path
      d="M32 49 L16 33.5 C12.5 29.5 13 22.5 18 19.5 C22.5 16.8 28 18.6 32 23.2 C36 18.6 41.5 16.8 46 19.5 C51 22.5 51.5 29.5 48 33.5 Z"
      fill="#26181a"
      stroke={unlocked ? '#fbbf24' : '#f59e0b'}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Inner Star-Iron Facet Lattice & Glowing Core */}
    <path
      d="M32 23.5 L25 32 L32 43 L39 32 Z"
      fill={unlocked ? '#f59e0b' : '#b45309'}
      fillOpacity="0.45"
      stroke="#fde68a"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path
      d="M20 28 L25 32 M44 28 L39 32 M32 23.5 V48"
      stroke="#fbbf24"
      strokeOpacity="0.7"
      strokeWidth="1.1"
    />
    <circle cx="32" cy="32" r="3" fill="#fef08a" />
  </svg>
);

/**
 * Door II — Forged Gauntlet / Anvil Hand Emblem
 */
const EngineHandEmblem: React.FC<{ unlocked?: boolean; className?: string }> = ({
  unlocked = false,
  className = 'w-11 h-11',
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="handForgeGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#e5c158" stopOpacity="0.6" />
        <stop offset="65%" stopColor="#d97706" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#141417" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Octagonal Forged Brass Outer Frame */}
    <polygon
      points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20"
      fill="#12141a"
      stroke={unlocked ? '#e5c158' : '#78716c'}
      strokeWidth="2"
    />
    <circle cx="32" cy="32" r="21" fill="url(#handForgeGlow)" />
    {/* Anvil Base */}
    <path
      d="M15 47 H49 L45 41 H19 Z"
      fill="#27272f"
      stroke="#a8a29e"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M13 38 H51 L46 41 H18 Z"
      fill="#3f3f46"
      stroke={unlocked ? '#fde047' : '#d97706'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Forged Gauntlet Fist Rising Above the Anvil */}
    <path
      d="M22 36 V22 C22 20.5 23.5 19.5 25 19.5 H27 V17.5 C27 16 28.5 15 30 15 H34 C35.5 15 37 16 37 17.5 V19.5 H39 C40.5 19.5 42 20.5 42 22 V31 C42 34 39.5 36 36.5 36 H22 Z"
      fill="#22242c"
      stroke={unlocked ? '#fde047' : '#e5c158'}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Gauntlet Knuckle Plates & Glowing Rune Seam */}
    <path
      d="M26.5 19.5 V27 M32 16 V27 M37.5 19.5 V27 M22.5 27 H41.5"
      stroke="#94a3b8"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Thumb Clasp */}
    <path
      d="M22 26 L18 28.5 V34 L22 36"
      fill="#1b1d24"
      stroke="#e5c158"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Forge Rune Spark */}
    <polygon points="32,29 35.5,32 32,35 28.5,32" fill="#fbbf24" />
  </svg>
);

/**
 * Door III — Geometric Circuit / Gear Brain Emblem
 */
const EngineBrainEmblem: React.FC<{ unlocked?: boolean; className?: string }> = ({
  unlocked = false,
  className = 'w-11 h-11',
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="brainArcaneGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
        <stop offset="65%" stopColor="#0284c7" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#141417" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Octagonal Forged Brass Outer Frame */}
    <polygon
      points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20"
      fill="#12141a"
      stroke={unlocked ? '#38bdf8' : '#78716c'}
      strokeWidth="2"
    />
    <circle cx="32" cy="32" r="21" fill="url(#brainArcaneGlow)" />
    {/* Precision Gear Teeth Ring */}
    <circle
      cx="32"
      cy="32"
      r="21"
      stroke={unlocked ? '#7dd3fc' : '#38bdf8'}
      strokeOpacity="0.65"
      strokeWidth="2.4"
      strokeDasharray="4 4.2"
    />
    {/* Geometric Brain Hemispheres */}
    <path
      d="M31 16 C23 16 17 21.5 17 29.5 C17 35 19.5 39.5 23.5 42.5 L26 47 H31 Z"
      fill="#152230"
      stroke="#38bdf8"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M33 16 C41 16 47 21.5 47 29.5 C47 35 44.5 39.5 40.5 42.5 L38 47 H33 Z"
      fill="#152230"
      stroke="#7dd3fc"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Circuit Traces & Nodes */}
    <path
      d="M23 24 H28 V30 H22 M25 36 H29 V41 M41 24 H36 V30 H42 M39 36 H35 V41"
      stroke="#bae6fd"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="23" cy="24" r="1.8" fill="#fde047" />
    <circle cx="41" cy="24" r="1.8" fill="#fde047" />
    <circle cx="22" cy="30" r="1.6" fill="#38bdf8" />
    <circle cx="42" cy="30" r="1.6" fill="#38bdf8" />
    <circle cx="25" cy="36" r="1.6" fill="#7dd3fc" />
    <circle cx="39" cy="36" r="1.6" fill="#7dd3fc" />
  </svg>
);

function renderDoorEmblem(id: DoorId, unlocked: boolean, className?: string) {
  if (id === 'heart') return <EngineHeartEmblem unlocked={unlocked} className={className} />;
  if (id === 'hand') return <EngineHandEmblem unlocked={unlocked} className={className} />;
  return <EngineBrainEmblem unlocked={unlocked} className={className} />;
}

export const ThreeDoorsGate: React.FC = () => {
  const [unlockedDoors, setUnlockedDoors] = useState<UnlockedDoorsState>(() => readUnlockedDoors());
  const [verifiedDestinations, setVerifiedDestinations] = useState<VerifiedDestinationsState>(() =>
    readVerifiedDestinations()
  );
  const [activeDoorId, setActiveDoorId] = useState<DoorId | null>(null);
  const [phraseInput, setPhraseInput] = useState<string>('');
  const [clueVisible, setClueVisible] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justUnlocked, setJustUnlocked] = useState<boolean>(false);
  const [shakeModal, setShakeModal] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeDoor = activeDoorId ? DOORS.find((d) => d.id === activeDoorId) ?? null : null;
  const activeDoorConfigured = activeDoor ? isDoorConfigured(activeDoor.id) : false;
  const unlockedCount =
    Number(unlockedDoors.heart) + Number(unlockedDoors.hand) + Number(unlockedDoors.brain);

  const openDoor = (doorId: DoorId) => {
    soundFX.playClick();
    setActiveDoorId(doorId);
    setPhraseInput('');
    setClueVisible(false);
    setErrorMessage(null);
    setJustUnlocked(false);
  };

  const closeModal = () => {
    soundFX.playClick();
    setActiveDoorId(null);
    setErrorMessage(null);
    setJustUnlocked(false);
  };

  // Focus text input when modal opens for an active sealed door
  useEffect(() => {
    if (activeDoorId && isDoorConfigured(activeDoorId) && !unlockedDoors[activeDoorId]) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [activeDoorId, unlockedDoors]);

  // Escape-key support while the Door modal is open
  useEffect(() => {
    if (!activeDoorId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setActiveDoorId(null);
        setErrorMessage(null);
        setJustUnlocked(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [activeDoorId]);

  const handleVerifyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoor || !isDoorConfigured(activeDoor.id)) return;

    const cleanedInput = normalizePhrase(phraseInput);
    if (!cleanedInput) {
      setErrorMessage('Enter a Key Phrase to test the World Engine seal.');
      return;
    }

    const expectedHash = LIVING_ARCH_GATE_CONFIG.phraseHashes[activeDoor.id].trim().toLowerCase();
    try {
      const candidateHash = await sha256Hex(cleanedInput);
      if (expectedHash && candidateHash === expectedHash) {
        soundFX.playAnvilClang();
        const baseDestination = LIVING_ARCH_GATE_CONFIG.destinations[activeDoor.id].replace(
          /\/+$/,
          ''
        );
        const unlockedUrl = `${baseDestination}/#key=${encodeURIComponent(cleanedInput)}`;
        const updated = saveUnlockedDoor(activeDoor.id, unlockedUrl);
        setUnlockedDoors(updated.doors);
        setVerifiedDestinations(updated.destinations);
        setErrorMessage(null);
        setJustUnlocked(true);
        setPhraseInput('');
      } else {
        soundFX.playClick();
        setErrorMessage(
          'The forged seal holds fast. That Key Phrase does not resonate with this World Engine.'
        );
        setShakeModal(true);
        window.setTimeout(() => setShakeModal(false), 200);
      }
    } catch {
      setErrorMessage('Unable to verify the Key Phrase in this browser context.');
    }
  };

  return (
    <>
      {/* Compact Horizontal Three Doors Gate Bar */}
      <div
        className="w-full max-w-4xl mx-auto rounded-xl bg-[#16171d]/95 border border-stone-700/85 p-3.5 sm:p-4 shadow-[0_12px_32px_rgba(0,0,0,0.45)] space-y-3"
        aria-label="The Three Doors World Engine Gate"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-800/90">
          <div className="flex items-center gap-2 text-left">
            <KeyRound className="w-4 h-4 text-[#e5c158] shrink-0" />
            <h2 className="font-display text-xs sm:text-sm font-bold tracking-wider text-amber-100">
              THE THREE DOORS — WORLD ENGINE GATE
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-[#e5c158] font-semibold">
              {unlockedCount}/3 Unsealed
            </span>
            <span aria-hidden="true" className="text-stone-700">
              ·
            </span>
            <span className="hidden sm:inline">Select an Engine to enter its Key Phrase</span>
          </div>
        </div>

        {/* Three Side-by-Side Door Cards (Stack Cleanly on Narrow Mobile Viewports) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 items-stretch">
          {DOORS.map((door) => {
            const configured = isDoorConfigured(door.id);
            const isUnlocked = configured && unlockedDoors[door.id];
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoor(door.id)}
                className={`group relative text-left p-3 rounded-lg bg-gradient-to-br ${door.accentBg} border transition-all duration-150 cursor-pointer select-none flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  isUnlocked
                    ? 'border-[#e5c158]/80 shadow-[0_0_22px_rgba(229,193,88,0.16)]'
                    : configured
                      ? `border-amber-700/70 ${door.accentBorder}`
                      : 'border-stone-800 hover:border-stone-600 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="shrink-0 transition-transform duration-150 group-hover:scale-105">
                  {renderDoorEmblem(door.id, isUnlocked, 'w-11 h-11 sm:w-12 sm:h-12')}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5 pointer-events-none">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`font-display text-xs sm:text-sm font-bold truncate ${
                        configured ? door.accentText : 'text-slate-300'
                      }`}
                    >
                      {door.cardTitle}
                    </span>
                    {isUnlocked ? (
                      <span className="px-1.5 py-0.5 rounded bg-[#e5c158] text-stone-950 font-mono text-[10px] font-bold tracking-wide whitespace-nowrap shrink-0">
                        UNLOCKED
                      </span>
                    ) : (
                      <Lock
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          configured
                            ? 'text-amber-400/80 group-hover:text-amber-300'
                            : 'text-stone-500'
                        }`}
                      />
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-slate-200 truncate">{door.subLabel}</p>
                  <p
                    className={`text-[10.5px] font-mono truncate ${
                      isUnlocked
                        ? 'text-[#e5c158]'
                        : configured
                          ? 'text-slate-300 font-sans text-[11px]'
                          : 'text-slate-400'
                    }`}
                  >
                    {isUnlocked
                      ? 'Gate Unsealed · Open Portal'
                      : configured
                        ? `${door.domainLabel} · Active Gate`
                        : 'LOCKED / AWAITING CLUE'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive World Engine Door Modal */}
      {activeDoor && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="world-engine-door-title"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg bg-[#16181f] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden my-auto ${
              shakeModal ? 'animate-impact-shake' : ''
            }`}
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 bg-[#111318] border-b border-stone-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {renderDoorEmblem(
                  activeDoor.id,
                  activeDoorConfigured && unlockedDoors[activeDoor.id],
                  'w-12 h-12 shrink-0'
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                    <span>{activeDoor.domainLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDoor.engineLoreName}</span>
                    {activeDoorConfigured && unlockedDoors[activeDoor.id] && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-bold text-[#e5c158]">UNLOCKED</span>
                      </>
                    )}
                  </div>
                  <h3
                    id="world-engine-door-title"
                    className={`font-display text-lg sm:text-xl font-bold truncate ${activeDoor.accentText}`}
                  >
                    {activeDoor.modalHeader}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                aria-label="Close Door Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Atmospheric Riddle */}
              <div className="p-4 rounded-xl bg-[#111318] border border-stone-800 space-y-2">
                <p className="text-sm text-slate-200 leading-relaxed italic font-serif">
                  &ldquo;{activeDoor.riddle}&rdquo;
                </p>
              </div>

              {!activeDoorConfigured ? (
                /* Placeholder Dormant Gate State for Doors II & III until configured */
                <div className="p-4 rounded-xl bg-[#111318] border border-stone-700/90 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>LOCKED / AWAITING CLUE</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeDoor.awaitingNotice}
                  </p>
                </div>
              ) : (
                <>
                  {/* Unlocked State Banner + Portal Destination Link */}
                  {unlockedDoors[activeDoor.id] && (
                    <div className="p-4 rounded-xl bg-[#201c13] border border-[#e5c158]/70 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-[#e5c158] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-amber-100">
                              {justUnlocked
                                ? `${activeDoor.modalHeader} Unsealed!`
                                : `${activeDoor.modalHeader} Unsealed`}
                            </p>
                            <span className="px-1.5 py-0.5 rounded bg-[#e5c158] text-stone-950 font-mono text-[10px] font-bold tracking-wide">
                              UNLOCKED
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            The World Engine lock has yielded to your Key Phrase. Proceed to the
                            Unbroken Press destination below.
                          </p>
                        </div>
                      </div>

                      <a
                        href={
                          verifiedDestinations[activeDoor.id] ??
                          LIVING_ARCH_GATE_CONFIG.destinations[activeDoor.id]
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-2.5 text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Unlock className="w-4 h-4 shrink-0" />
                        <span>Proceed Through {activeDoor.modalHeader}</span>
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      </a>
                    </div>
                  )}

                  {/* Key Phrase Verification Form */}
                  <form onSubmit={handleVerifyKey} className="space-y-3">
                    <label
                      htmlFor="door-key-phrase"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      {unlockedDoors[activeDoor.id] ? 'Re-verify Key Phrase' : 'Engine Key Phrase'}
                    </label>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        ref={inputRef}
                        id="door-key-phrase"
                        type="text"
                        value={phraseInput}
                        onChange={(e) => {
                          setPhraseInput(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder="Enter Key Phrase..."
                        autoComplete="off"
                        spellCheck={false}
                        className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#111318] border border-stone-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d97706]"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <KeyRound className="w-4 h-4" />
                        <span>Unlock Gate</span>
                      </button>
                    </div>

                    {errorMessage && (
                      <p className="text-xs text-rose-400 leading-relaxed" role="alert">
                        {errorMessage}
                      </p>
                    )}
                  </form>
                </>
              )}

              {/* Optional Reveal Clue Toggle */}
              <div className="pt-1 border-t border-stone-800/90 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setClueVisible((v) => !v)}
                  aria-expanded={clueVisible}
                  className="text-xs font-medium text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{clueVisible ? 'Hide Clue' : 'Reveal Clue'}</span>
                  {clueVisible ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {clueVisible && (
                  <p className="p-3.5 rounded-lg bg-[#111318] border border-stone-800 text-xs text-slate-300 leading-relaxed">
                    {activeDoor.clueHint}
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-6 py-3.5 bg-[#111318] border-t border-stone-800 flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-500">
                Press Esc or click outside to return
              </span>
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 bg-[#23252e] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Close / Return to Title
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
