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
import { ForgeBurstEvent, ForgeEmberCanvas } from './ForgeEmberCanvas';
import {
  SANCTUM_ENGINE_TOKENS,
  SanctumArchDoorway,
  SanctumEngineIcon,
} from './SanctumEmblems';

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
    accentText: 'text-[#FB7185]',
    accentBorder: 'hover:border-[#FB7185]',
    accentBg: 'from-[#4C0519]/50 via-[#161925] to-[#0B0D13]',
    accentGlow: 'rgba(225, 29, 72, 0.24)',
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
    accentText: 'text-[#FBBF24]',
    accentBorder: 'hover:border-[#FBBF24]',
    accentBg: 'from-[#451A03]/50 via-[#161925] to-[#0B0D13]',
    accentGlow: 'rgba(217, 119, 6, 0.24)',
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
    accentText: 'text-[#22D3EE]',
    accentBorder: 'hover:border-[#22D3EE]',
    accentBg: 'from-[#082F49]/50 via-[#161925] to-[#0B0D13]',
    accentGlow: 'rgba(2, 132, 199, 0.24)',
  },
];

type UnlockedDoorsState = Record<DoorId, boolean>;
type VerifiedDestinationsState = Partial<Record<DoorId, string>>;

function readMidwayBypasses(): Record<DoorId, boolean> {
  const empty: Record<DoorId, boolean> = { heart: false, hand: false, brain: false };
  try {
    const raw = window.localStorage.getItem('unbroken_midway_master_bypasses_v1');
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    return {
      heart: Boolean(parsed.heart) || window.localStorage.getItem('unbroken_master_key_heart') === 'true',
      hand: Boolean(parsed.hands) || window.localStorage.getItem('unbroken_master_key_hands') === 'true',
      brain: Boolean(parsed.brain) || window.localStorage.getItem('unbroken_master_key_brain') === 'true',
    };
  } catch {
    return empty;
  }
}

function readUnlockedDoors(): UnlockedDoorsState {
  const bypasses = readMidwayBypasses();
  const fallback: UnlockedDoorsState = {
    heart: bypasses.heart,
    hand: bypasses.hand,
    brain: bypasses.brain,
  };
  try {
    const raw = window.localStorage.getItem(LIVING_ARCH_GATE_CONFIG.storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<string, unknown>>;
    return {
      heart: bypasses.heart || (isDoorConfigured('heart') && Boolean(parsed.heart)),
      hand: bypasses.hand || (isDoorConfigured('hand') && Boolean(parsed.hand)),
      brain: bypasses.brain || (isDoorConfigured('brain') && Boolean(parsed.brain)),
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

function renderDoorEmblem(id: DoorId, className?: string) {
  return <SanctumEngineIcon engine={id} className={className} />;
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
  const [unlockBursts, setUnlockBursts] = useState<ForgeBurstEvent[]>([]);
  const unlockBurstIdRef = useRef<number>(0);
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

  // Sync live if a 1-in-10,000 Carnival Midway Master Key Bypass or Sanctum Satchel carry unlocks a door
  useEffect(() => {
    const onSync = () => {
      setUnlockedDoors(readUnlockedDoors());
      setVerifiedDestinations(readVerifiedDestinations());
    };
    window.addEventListener('unbroken:masterBypassUnlocked', onSync);
    window.addEventListener('unbroken:satchelSynced', onSync);
    return () => {
      window.removeEventListener('unbroken:masterBypassUnlocked', onSync);
      window.removeEventListener('unbroken:satchelSynced', onSync);
    };
  }, []);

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
        unlockBurstIdRef.current += 1;
        setUnlockBursts((prev) => [
          ...prev.slice(-4),
          {
            id: unlockBurstIdRef.current,
            xNorm: 0.5,
            yNorm: 0.36,
            color: activeDoor.id === 'brain' ? '#38bdf8' : '#fde047',
            count: 34,
          },
        ]);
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
      {/* Monumental Three Doors World Engine Gate (Canonical Obsidian Sanctum Standard) */}
      <div
        className="w-full max-w-5xl mx-auto rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_18px_48px_rgba(0,0,0,0.68)]"
        style={{
          background:
            'linear-gradient(180deg, var(--sanctum-stone-mid) 0%, var(--sanctum-obsidian-bg) 100%)',
          border: '1px solid var(--sanctum-stone-bevel)',
        }}
        aria-label="The Three Doors World Engine Gate"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3"
          style={{ borderBottom: '1px solid var(--sanctum-stone-bevel)' }}
        >
          <div className="flex items-center gap-2.5 text-left">
            <KeyRound className="w-4 h-4 text-[#FBBF24] shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-amber-100">
              THE THREE DOORS — WORLD ENGINE GATE
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-[#FBBF24] font-semibold">
              {unlockedCount}/3 Unsealed
            </span>
            <span aria-hidden="true" className="text-stone-700">
              ·
            </span>
            <span className="hidden sm:inline">Select an Engine to enter its Key Phrase</span>
          </div>
        </div>

        {/* Three Side-by-Side Monumental Sanctum Stone-Arch Doorways */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch pt-1">
          {DOORS.map((door) => {
            const configured = isDoorConfigured(door.id);
            const isUnlocked = unlockedDoors[door.id];
            const token = SANCTUM_ENGINE_TOKENS[door.id];
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoor(door.id)}
                className={`sanctum-engine-door ${token.doorClass} sanctum-engine-door--monument group text-center gap-4 select-none focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  !configured ? 'opacity-90 hover:opacity-100' : ''
                }`}
              >
                <div className="relative z-10 w-full flex items-center justify-center pt-1">
                  <SanctumArchDoorway
                    engine={door.id}
                    unlocked={isUnlocked}
                    dormant={!configured}
                    className="w-48 sm:w-52 md:w-full md:max-w-[228px] aspect-[220/296]"
                  />
                </div>

                <div className="relative z-10 w-full space-y-1.5 pt-2 border-t border-white/10 pointer-events-none">
                  <span
                    className="block font-display text-base sm:text-lg font-bold leading-tight tracking-wide"
                    style={{ color: configured ? token.glowVar : '#e2e8f0' }}
                  >
                    {door.cardTitle}
                  </span>
                  <p className="text-xs font-mono text-slate-300">
                    {door.subLabel} · {door.domainLabel}
                  </p>
                  <div className="pt-1 flex items-center justify-center gap-1.5">
                    {isUnlocked ? (
                      <span
                        className="px-2.5 py-0.5 rounded font-mono text-[11px] font-bold tracking-wide whitespace-nowrap text-[#0B0D13]"
                        style={{ backgroundColor: token.glowVar }}
                      >
                        UNLOCKED · OPEN PORTAL
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium"
                        style={{ color: configured ? '#fef08a' : '#94a3b8' }}
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {configured ? 'Active Gate · Enter Key Phrase' : 'LOCKED / AWAITING CLUE'}
                        </span>
                      </span>
                    )}
                  </div>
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
            className={`relative surface-war-panel animate-modal-pop w-full max-w-lg rounded-2xl overflow-hidden my-auto ${
              shakeModal ? 'animate-impact-shake' : ''
            }`}
          >
            {/* Celebratory Spark Burst Layer on Door Unlock */}
            <ForgeEmberCanvas
              density={0}
              bursts={unlockBursts}
              className="absolute inset-0 w-full h-full z-30 pointer-events-none"
            />
            {/* Modal Header */}
            <div
              className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--sanctum-obsidian-bg)',
                borderBottom: '1px solid var(--sanctum-stone-bevel)',
              }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {renderDoorEmblem(activeDoor.id, 'sanctum-icon--modal shrink-0')}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                    <span>{activeDoor.domainLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDoor.engineLoreName}</span>
                    {unlockedDoors[activeDoor.id] && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className="font-mono font-bold"
                          style={{ color: SANCTUM_ENGINE_TOKENS[activeDoor.id].glowVar }}
                        >
                          UNLOCKED
                        </span>
                      </>
                    )}
                  </div>
                  <h3
                    id="world-engine-door-title"
                    className="font-display text-lg sm:text-xl font-bold truncate"
                    style={{ color: SANCTUM_ENGINE_TOKENS[activeDoor.id].glowVar }}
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

              {!activeDoorConfigured && !unlockedDoors[activeDoor.id] ? (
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
                        className="btn-forged-gold w-full min-h-[44px] px-4 py-2.5 text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Unlock className="w-4 h-4 shrink-0" />
                        <span>Proceed Through {activeDoor.modalHeader}</span>
                        <ExternalLink className="w-4 h-4 shrink-0" />
                      </a>
                    </div>
                  )}

                  {/* Key Phrase Verification Form */}
                  {activeDoorConfigured && (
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
                          className="btn-forged-gold min-h-[44px] px-5 py-2.5 text-sm font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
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
                  )}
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
                className="btn-forged-slate min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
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
