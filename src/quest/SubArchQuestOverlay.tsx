/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Self-contained, bilingual (EN | ES), zero-breakage overlay module for:
 * - Part A: Forged Threshold Curtain (non-blocking Play First + Sub-Arch Descent)
 * - Part B: Sub-Arch Boiler Vestibule (0.6 Hz Kintsugi veins, B&W 1927 Canvas CRT,
 *   procedural Web Audio soundscape, Mason's Haul Ledger & Brass Gauge Duck Easter eggs,
 *   3x3 Forged Keystone Slide Box, and Three Monumental World-Engine Portals)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Flame,
  KeyRound,
  Lock,
  Play,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { boilerSoundscape } from './boilerSoundscape';
import { BrainChamberExperience } from './BrainChamberExperience';
import { HandChamberExperience } from './HandChamberExperience';
import { HeartChamberExperience } from './HeartChamberExperience';
import { KeystoneSlideBox } from './KeystoneSlideBox';
import { MetropolisMonitor } from './MetropolisMonitor';
import {
  QUEST_COPY,
  QuestLang,
  SANCTUM_BRIDGE_URL,
  SubArchQuestState,
  WorldEngineId,
  loadSubArchQuestState,
  saveSubArchQuestState,
  shouldBypassThresholdCurtain,
  verifyWorldEngineShard,
} from './questConfig';

type OverlayViewMode = 'CURTAIN' | 'VESTIBULE' | 'CLOSED';

/**
 * Full-bleed Basalt & Breathing Kintsugi-Gold Vein Backdrop (0.6 Hz smooth sine, WCAG 2.3.1 safe)
 */
const KintsugiVeinsBackdrop: React.FC<{ variant: 'curtain' | 'boiler' }> = ({ variant }) => (
  <svg
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 w-full h-full opacity-90"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="boilerGlowCenter" cx="50%" cy="42%" r="60%">
        <stop offset="0%" stopColor={variant === 'boiler' ? '#451a03' : '#291a0a'} stopOpacity="0.45" />
        <stop offset="65%" stopColor="#141417" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#09090b" stopOpacity="1" />
      </radialGradient>
      <linearGradient id="kintsugiGoldVein" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="50%" stopColor="#e5c158" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>

    <rect width="1440" height="900" fill="url(#boilerGlowCenter)" />

    {/* Subtle architectural basalt arch ribs */}
    <path
      d="M120 900 V430 A600 600 0 0 1 1320 430 V900"
      fill="none"
      stroke="#27272f"
      strokeWidth="2.5"
      strokeOpacity="0.65"
    />
    <path
      d="M280 900 V450 A440 440 0 0 1 1160 450 V900"
      fill="none"
      stroke="#27272f"
      strokeWidth="1.5"
      strokeOpacity="0.5"
    />

    {/* Molten Amber & Kintsugi-Gold Veins — Primary 0.6 Hz Breathing Layer */}
    <g className="animate-kintsugi-breathe" fill="none" stroke="url(#kintsugiGoldVein)" strokeLinecap="round">
      <path
        d="M-20 210 L145 268 L230 236 L345 330 L420 315 L510 386"
        strokeWidth="2.2"
        strokeOpacity="0.72"
      />
      <path
        d="M1460 190 L1295 258 L1190 230 L1085 318 L975 300 L895 368"
        strokeWidth="2.2"
        strokeOpacity="0.72"
      />
      <path
        d="M190 900 L265 760 L235 660 L330 570 L395 595"
        strokeWidth="1.8"
        strokeOpacity="0.62"
      />
      <path
        d="M1255 900 L1180 748 L1218 648 L1120 562 L1050 588"
        strokeWidth="1.8"
        strokeOpacity="0.62"
      />
    </g>

    {/* Secondary Counter-Phased 0.6 Hz Molten Amber Hairlines */}
    <g
      className="animate-kintsugi-breathe-offset"
      fill="none"
      stroke="#d97706"
      strokeLinecap="round"
    >
      <path d="M510 386 L565 445 L535 518" strokeWidth="1.4" strokeOpacity="0.55" />
      <path d="M895 368 L845 435 L872 512" strokeWidth="1.4" strokeOpacity="0.55" />
      <path d="M0 640 L115 612 L195 670" strokeWidth="1.5" strokeOpacity="0.5" />
      <path d="M1440 618 L1315 592 L1235 654" strokeWidth="1.5" strokeOpacity="0.5" />
    </g>
  </svg>
);

/**
 * Custom Monumental Portal Emblems (Pulse-Heart & Ember, Anvil-Hand & Gear, Synapse-Crown & Compass-Eye)
 */
const PortalEmblem: React.FC<{
  id: WorldEngineId;
  unlocked: boolean;
  className?: string;
}> = ({ id, unlocked, className = 'w-16 h-16' }) => {
  if (id === 'heart') {
    return (
      <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="#1a1114"
          stroke={unlocked ? '#f87171' : '#991b1b'}
          strokeWidth="2.4"
        />
        {/* Crimson Kintsugi Vein Cracks */}
        <path
          d="M12 34 L26 40 L20 54 M68 30 L55 39 L61 52"
          stroke="#e5c158"
          strokeOpacity={unlocked ? '0.95' : '0.55'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Pulse-Heart */}
        <path
          d="M40 59 L21 41 C16.5 36 17.5 27.5 23.5 24 C29 21 35.5 23.5 40 29 C44.5 23.5 51 21 56.5 24 C62.5 27.5 63.5 36 59 41 Z"
          fill={unlocked ? '#7f1d1d' : '#311319'}
          stroke={unlocked ? '#fca5a5' : '#ef4444'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Inner Ember Flame & Pulse Line */}
        <path
          d="M40 31 C44 37 46 42 40 49 C34 42 36 37 40 31 Z"
          fill="#f59e0b"
          stroke="#fde68a"
          strokeWidth="1.2"
        />
        <path
          d="M24 40 H32 L36 34 L41 46 L45 38 L49 40 H56"
          stroke="#fef08a"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'hand') {
    return (
      <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="#191510"
          stroke={unlocked ? '#fbbf24' : '#b45309'}
          strokeWidth="2.4"
        />
        {/* Forged Outer Gear Ring */}
        <circle
          cx="40"
          cy="40"
          r="27"
          stroke="#d97706"
          strokeOpacity={unlocked ? '0.9' : '0.5'}
          strokeWidth="3.2"
          strokeDasharray="5 5"
        />
        {/* Anvil Base */}
        <path
          d="M19 57 H61 L55 50 H25 Z"
          fill="#27272f"
          stroke="#e5c158"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Forged Gauntlet Hand */}
        <path
          d="M28 47 V30 C28 28 30 26.5 32 26.5 H34 V24 C34 22.5 36 21 38 21 H42 C44 21 46 22.5 46 24 V26.5 H48 C50 26.5 52 28 52 30 V41 C52 44.5 49 47 45.5 47 H28 Z"
          fill={unlocked ? '#451a03' : '#26211c'}
          stroke={unlocked ? '#fde68a' : '#f59e0b'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M34 26.5 V36 M40 22 V36 M46 26.5 V36 M28.5 36 H51.5"
          stroke="#fcd34d"
          strokeOpacity="0.8"
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
      <circle
        cx="40"
        cy="40"
        r="34"
        fill="#0d1720"
        stroke={unlocked ? '#2dd4bf' : '#0284c7'}
        strokeWidth="2.4"
      />
      {/* Synapse-Crown Radiating Arcs */}
      <path
        d="M22 30 L30 22 L40 18 L50 22 L58 30"
        stroke="#5eead4"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="30" r="2.2" fill="#38bdf8" />
      <circle cx="40" cy="18" r="2.6" fill="#fde047" />
      <circle cx="58" cy="30" r="2.2" fill="#38bdf8" />
      {/* Compass-Eye Diamond */}
      <path
        d="M18 44 Q40 27 62 44 Q40 61 18 44 Z"
        fill={unlocked ? '#0f3443' : '#112233'}
        stroke={unlocked ? '#5eead4' : '#38bdf8'}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="44" r="7.5" fill="#082f49" stroke="#7dd3fc" strokeWidth="1.8" />
      <polygon points="40,36 42.6,44 40,52 37.4,44" fill="#fde047" />
      <path d="M40 55 V64 M31 59 L40 55 L49 59" stroke="#38bdf8" strokeWidth="1.5" />
    </svg>
  );
};

/**
 * Boiler Pressure Gauge with Tiny Brass Rubber Duck Easter Egg perched on top
 */
const PressureGaugeWithBrassDuck: React.FC<{
  label: string;
  reading: string;
  duckTitle: string;
  duckBobbing: boolean;
  onClickDuck: () => void;
}> = ({ label, reading, duckTitle, duckBobbing, onClickDuck }) => (
  <div className="rounded-xl bg-[#0e0f13] border border-stone-700/90 p-3 flex items-center gap-3.5">
    <div className="relative shrink-0 pt-5">
      {/* Tiny Brass Rubber Duck Perched Atop the Pressure Gauge */}
      <button
        type="button"
        onClick={onClickDuck}
        title={duckTitle}
        aria-label={duckTitle}
        className={`absolute -top-0.5 left-1/2 -translate-x-1/2 p-1 rounded-md hover:bg-amber-500/15 focus-visible:outline-2 focus-visible:outline-amber-300 transition-transform duration-150 cursor-pointer ${
          duckBobbing ? '-translate-y-1 rotate-6' : 'hover:-translate-y-0.5'
        }`}
      >
        <svg viewBox="0 0 36 28" className="w-8 h-6" fill="none" aria-hidden="true">
          {/* Brass Rubber Duck Body */}
          <path
            d="M7 18 C7 14 11 13 15 14 L18 11 C17.5 7.5 20 5 23.5 5 C27 5 29 7.5 28.5 10.5 L33 11.5 L28.5 13.5 C28.5 19.5 24 23 16.5 23 C10.5 23 7 21 7 18 Z"
            fill="#d9a441"
            stroke="#fef08a"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Wing Seam */}
          <path
            d="M13 17.5 C16 16 20 16.5 22 18.5"
            stroke="#78350f"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Tiny Rivet Eye */}
          <circle cx="24.8" cy="8.8" r="1.2" fill="#1c1917" />
        </svg>
      </button>

      {/* Brass Steam Pressure Gauge Dial */}
      <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="#18181d" stroke="#b45309" strokeWidth="3.2" />
        <circle cx="32" cy="32" r="23" fill="#0d0e12" stroke="#78716c" strokeWidth="1.2" />
        {/* Pressure Tick Arc */}
        <path
          d="M15 41 A20 20 0 1 1 49 41"
          stroke="#e5c158"
          strokeWidth="2"
          strokeDasharray="3 4"
        />
        {/* Brass Needle */}
        <line
          x1="32"
          y1="32"
          x2="45"
          y2="20"
          stroke="#ef4444"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="32" r="3.5" fill="#e5c158" />
      </svg>
    </div>

    <div className="min-w-0 flex-1 space-y-1">
      <p className="text-[11px] font-mono text-stone-400 truncate">{label}</p>
      <p className="text-xs font-mono font-semibold text-[#e5c158] tabular-nums">{reading}</p>
      <button
        type="button"
        onClick={onClickDuck}
        className="text-[11px] text-amber-300/90 hover:text-amber-200 underline decoration-amber-700/70 underline-offset-2 cursor-pointer"
      >
        {duckTitle}
      </button>
    </div>
  </div>
);

export const SubArchQuestOverlay: React.FC = () => {
  const [questState, setQuestState] = useState<SubArchQuestState>(() => loadSubArchQuestState());
  const [viewMode, setViewMode] = useState<OverlayViewMode>(() =>
    shouldBypassThresholdCurtain() ? 'CLOSED' : 'CURTAIN'
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [showSlideBoxOverride, setShowSlideBoxOverride] = useState<boolean>(false);
  const [bulkheadRumbling, setBulkheadRumbling] = useState<boolean>(false);

  const [ledgerOpen, setLedgerOpen] = useState<boolean>(false);
  const [duckToast, setDuckToast] = useState<string | null>(null);
  const [duckBobbing, setDuckBobbing] = useState<boolean>(false);
  const [heartChamberOpen, setHeartChamberOpen] = useState<boolean>(false);
  const [handChamberOpen, setHandChamberOpen] = useState<boolean>(false);
  const [brainChamberOpen, setBrainChamberOpen] = useState<boolean>(false);

  const [activePortalId, setActivePortalId] = useState<WorldEngineId | null>(null);
  const [shardInput, setShardInput] = useState<string>('');
  const [shardError, setShardError] = useState<string | null>(null);
  const [shardVerifiedNow, setShardVerifiedNow] = useState<boolean>(false);
  const [modalShake, setModalShake] = useState<boolean>(false);
  const shardInputRef = useRef<HTMLInputElement | null>(null);

  const copy = QUEST_COPY[questState.lang];

  const persistState = useCallback(
    (updater: (prev: SubArchQuestState) => SubArchQuestState) => {
      setQuestState((prev) => {
        const next = updater(prev);
        saveSubArchQuestState(next);
        return next;
      });
    },
    []
  );

  // Stop procedural audio cleanly if the user exits the vestibule or unmounts
  useEffect(() => {
    if (viewMode !== 'VESTIBULE' && boilerSoundscape.isRunning()) {
      boilerSoundscape.stop();
      setSoundEnabled(false);
    }
  }, [viewMode]);

  useEffect(() => {
    return () => {
      boilerSoundscape.stop();
    };
  }, []);

  // Focus Keystone Shard input when opening a sealed portal modal
  useEffect(() => {
    if (activePortalId && !questState.unlockedEngines[activePortalId]) {
      const id = window.setTimeout(() => {
        shardInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [activePortalId, questState.unlockedEngines]);

  // Escape key closes nested modals first, then exits curtain/vestibule cleanly
  useEffect(() => {
    if (viewMode === 'CLOSED') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      if (heartChamberOpen) {
        setHeartChamberOpen(false);
      } else if (handChamberOpen) {
        setHandChamberOpen(false);
      } else if (brainChamberOpen) {
        setBrainChamberOpen(false);
      } else if (activePortalId) {
        setActivePortalId(null);
        setShardError(null);
        setShardVerifiedNow(false);
      } else if (ledgerOpen) {
        setLedgerOpen(false);
      } else {
        setViewMode('CLOSED');
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [viewMode, heartChamberOpen, handChamberOpen, brainChamberOpen, activePortalId, ledgerOpen]);

  const handleSetLang = (lang: QuestLang) => {
    persistState((prev) => ({ ...prev, lang }));
  };

  const handleToggleCalmLights = () => {
    persistState((prev) => ({ ...prev, calmLights: !prev.calmLights }));
  };

  const handleToggleSoundscape = () => {
    if (soundEnabled) {
      boilerSoundscape.stop();
      setSoundEnabled(false);
    } else {
      boilerSoundscape.start();
      setSoundEnabled(true);
    }
  };

  // Immediate <5ms synchronous dismissal into core Living Arch gameplay
  const handlePlayNow = () => {
    setHeartChamberOpen(false);
    setHandChamberOpen(false);
    setBrainChamberOpen(false);
    setActivePortalId(null);
    setLedgerOpen(false);
    setViewMode('CLOSED');
  };

  const handleDescendToBoiler = () => {
    setViewMode('VESTIBULE');
  };

  const handleTileSlide = useCallback(() => {
    boilerSoundscape.playStoneSlide();
  }, []);

  const handleSlideBoxSolved = useCallback(() => {
    boilerSoundscape.playBulkheadRumble();
    setBulkheadRumbling(true);
    persistState((prev) => ({ ...prev, slideSolved: true }));
    window.setTimeout(() => {
      setBulkheadRumbling(false);
      setShowSlideBoxOverride(false);
    }, 650);
  }, [persistState]);

  const handleInspectLedger = () => {
    setLedgerOpen(true);
    persistState((prev) => ({ ...prev, ledgerInspected: true }));
  };

  const handleClickBrassDuck = () => {
    boilerSoundscape.playDuckSqueak();
    setDuckBobbing(true);
    window.setTimeout(() => setDuckBobbing(false), 260);
    const nextIdx = questState.duckClicks % copy.duckQuips.length;
    setDuckToast(copy.duckQuips[nextIdx]);
    persistState((prev) => ({ ...prev, duckClicks: prev.duckClicks + 1 }));
  };

  const handleOpenPortal = (id: WorldEngineId) => {
    if (id === 'heart') {
      if (boilerSoundscape.isRunning()) {
        boilerSoundscape.stop();
        setSoundEnabled(false);
      }
      setHeartChamberOpen(true);
      return;
    }
    if (id === 'hand') {
      if (boilerSoundscape.isRunning()) {
        boilerSoundscape.stop();
        setSoundEnabled(false);
      }
      setHandChamberOpen(true);
      return;
    }
    if (id === 'brain') {
      if (boilerSoundscape.isRunning()) {
        boilerSoundscape.stop();
        setSoundEnabled(false);
      }
      setBrainChamberOpen(true);
      return;
    }
    setActivePortalId(id);
    setShardInput('');
    setShardError(null);
    setShardVerifiedNow(false);
  };

  const handleVerifyShard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePortalId) return;

    if (!shardInput.trim()) {
      setShardError(copy.modalEmptyError);
      return;
    }

    const matched = await verifyWorldEngineShard(activePortalId, shardInput);
    if (matched) {
      boilerSoundscape.playSealResonate(true);
      persistState((prev) => ({
        ...prev,
        unlockedEngines: {
          ...prev.unlockedEngines,
          [activePortalId]: true,
        },
      }));
      setShardError(null);
      setShardVerifiedNow(true);
      setShardInput('');
    } else {
      boilerSoundscape.playSealResonate(false);
      setShardError(copy.modalMismatchError);
      setModalShake(true);
      window.setTimeout(() => setModalShake(false), 200);
    }
  };

  // Subtle forged-gold corner toggle when overlay is closed (zero disruption to core game)
  if (viewMode === 'CLOSED') {
    const solvedTotal =
      Number(questState.unlockedEngines.heart) +
      Number(questState.unlockedEngines.hand) +
      Number(questState.unlockedEngines.brain);

    return (
      <button
        type="button"
        onClick={() => setViewMode('VESTIBULE')}
        className="fixed bottom-14 left-3 lg:bottom-3 lg:left-3 z-40 px-3 py-1.5 rounded-lg bg-[#161519]/95 hover:bg-[#231f18] border border-[#e5c158]/55 hover:border-[#fde047] text-[#e5c158] text-xs font-medium shadow-[0_6px_20px_rgba(0,0,0,0.55)] transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
        title={copy.cornerToggleLabel}
      >
        <span aria-hidden="true">⚒️</span>
        <span>{copy.cornerToggleLabel}</span>
        {solvedTotal > 0 && (
          <span className="font-mono tabular-nums text-[11px] text-amber-200/90">
            · {solvedTotal}/3
          </span>
        )}
      </button>
    );
  }

  const langSwitcher = (
    <div
      className="inline-flex items-center p-0.5 bg-[#121318] border border-stone-700 rounded-lg shrink-0"
      role="group"
      aria-label="Language"
    >
      {(['en', 'es'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => handleSetLang(code)}
          className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            questState.lang === code
              ? 'bg-[#e5c158] text-stone-950'
              : 'text-stone-400 hover:text-stone-100'
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );

  // =========================================================================
  // PART A: FORGED THRESHOLD CURTAIN (ENGLISH ONLY)
  // =========================================================================
  if (viewMode === 'CURTAIN') {
    const curtainCopy = QUEST_COPY.en;
    const sockets: Array<{ id: WorldEngineId; icon: string; label: string }> = [
      { id: 'heart', icon: '❤', label: curtainCopy.socketHeart },
      { id: 'hand', icon: '🛠', label: curtainCopy.socketHand },
      { id: 'brain', icon: '🧠', label: curtainCopy.socketBrain },
    ];

    return (
      <div
        className={`fixed inset-0 z-[70] bg-[#0b0b0e] text-slate-100 overflow-y-auto flex flex-col ${
          questState.calmLights ? 'quest-calm-lights' : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={curtainCopy.curtainHeroTitle}
      >
        <KintsugiVeinsBackdrop variant="curtain" />

        {/* Quiet Top Utility Bar */}
        <div className="relative z-10 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 shrink-0">
          <span className="text-xs font-mono text-stone-400 truncate">
            {curtainCopy.curtainKicker}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleCalmLights}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                questState.calmLights
                  ? 'bg-amber-950/60 border-[#e5c158]/70 text-amber-200'
                  : 'bg-[#15161c] border-stone-700 text-stone-300 hover:text-white'
              }`}
            >
              🌙 {questState.calmLights ? curtainCopy.calmLightsOn : curtainCopy.calmLightsOff}
            </button>
          </div>
        </div>

        {/* Centerpiece Layout: Hero Play Action (~75% Visual Weight) + Sub-Arch Descent Below */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-8 pb-8 pt-2 max-w-4xl mx-auto w-full gap-7">
          {/* HERO CENTERPIECE */}
          <section className="w-full rounded-2xl bg-[#131419]/92 border border-[#e5c158]/45 px-6 sm:px-10 py-9 sm:py-12 text-center shadow-[0_24px_64px_rgba(0,0,0,0.72)] space-y-6">
            {/* Minimal Kintsugi Arch Crest */}
            <svg
              viewBox="0 0 120 56"
              className="w-24 h-11 mx-auto"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 52 V40 A48 48 0 0 1 108 40 V52"
                stroke="#e5c158"
                strokeWidth="3.5"
              />
              <path
                d="M28 52 V41 A32 32 0 0 1 92 41 V52"
                stroke="#d97706"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              <polygon
                points="51,6 69,6 65,24 55,24"
                fill="#292012"
                stroke="#fde047"
                strokeWidth="2"
              />
            </svg>

            <div className="space-y-2.5">
              <p className="text-xs font-mono text-[#e5c158] tracking-wide">
                {curtainCopy.brandSubtitle}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-amber-50">
                {curtainCopy.curtainHeroTitle}
              </h1>
              <p className="text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
                {curtainCopy.curtainHeroSubtitle}
              </p>
            </div>

            {/* Giant Dominant PLAY NOW Button */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={handlePlayNow}
                className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 text-base sm:text-lg font-display font-bold tracking-wide text-stone-950 bg-gradient-to-b from-[#f3d16b] via-[#e5c158] to-[#c99728] hover:from-[#fde082] hover:to-[#d9a430] rounded-xl shadow-[0_12px_36px_rgba(229,193,88,0.34)] transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] cursor-pointer inline-flex items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-amber-200"
              >
                <Play className="w-5 h-5 fill-stone-950 shrink-0" />
                <span>{curtainCopy.curtainPlayButton}</span>
              </button>
              <p className="text-xs text-stone-400">{curtainCopy.curtainPlaySubnote}</p>
            </div>
          </section>

          {/* BELOW CENTERPIECE: Sub-Arch Boiler Descent + 3 Engine Status Sockets + Sanctum Link */}
          <section className="w-full max-w-2xl rounded-xl bg-[#121318]/90 border border-stone-800 px-5 py-4 space-y-3.5 text-center">
            <button
              type="button"
              onClick={handleDescendToBoiler}
              className="w-full px-5 py-3 text-xs sm:text-sm font-semibold text-amber-100 bg-[#221a12] hover:bg-[#2d2115] border border-amber-700/75 hover:border-[#e5c158] rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{curtainCopy.curtainDescendButton}</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-mono text-stone-300">
              {sockets.map((s) => {
                const isOpen = questState.unlockedEngines[s.id];
                return (
                  <span
                    key={s.id}
                    className={`inline-flex items-center gap-1.5 ${
                      isOpen ? 'text-[#e5c158] font-semibold' : 'text-stone-400'
                    }`}
                  >
                    <span>
                      [ {s.icon} {s.label} · {isOpen ? curtainCopy.socketOpen : curtainCopy.socketSealed} ]
                    </span>
                  </span>
                );
              })}
            </div>

            <div className="pt-1 border-t border-stone-800/80">
              <a
                href={SANCTUM_BRIDGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-amber-300/90 hover:text-amber-200 underline decoration-amber-700/60 underline-offset-4 inline-flex items-center gap-1.5"
              >
                <span>{curtainCopy.curtainSanctumLink}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // PART B: SUB-ARCH BOILER VESTIBULE & THREE WORLD-ENGINE PORTALS
  // =========================================================================
  const showPortals = questState.slideSolved && !showSlideBoxOverride;
  const activePortalCopy = activePortalId ? copy.engines[activePortalId] : null;
  const activePortalUnlocked = activePortalId ? questState.unlockedEngines[activePortalId] : false;

  const portalStyles: Record<
    WorldEngineId,
    { border: string; hoverBorder: string; accentText: string; bg: string; emoji: string }
  > = {
    heart: {
      border: 'border-rose-900/80',
      hoverBorder: 'hover:border-rose-500/80',
      accentText: 'text-rose-300',
      bg: 'from-rose-950/35 via-[#17151b] to-[#121216]',
      emoji: '❤️',
    },
    hand: {
      border: 'border-amber-800/80',
      hoverBorder: 'hover:border-[#e5c158]',
      accentText: 'text-amber-300',
      bg: 'from-amber-950/35 via-[#18161a] to-[#121216]',
      emoji: '🛠️',
    },
    brain: {
      border: 'border-cyan-900/80',
      hoverBorder: 'hover:border-teal-400/80',
      accentText: 'text-teal-300',
      bg: 'from-cyan-950/35 via-[#141820] to-[#111318]',
      emoji: '🧠',
    },
  };

  return (
    <div
      className={`fixed inset-0 z-[70] bg-[#0b0b0e] text-slate-100 overflow-y-auto flex flex-col ${
        questState.calmLights ? 'quest-calm-lights' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={copy.chamberTitle}
    >
      <KintsugiVeinsBackdrop variant="boiler" />

      {/* Always-Visible Sub-Arch Corner Utility Header */}
      <header className="relative z-20 px-4 sm:px-6 py-3.5 bg-[#0f1014]/90 border-b border-stone-800/90 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setViewMode('CURTAIN')}
            className="px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1a1b22] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToCurtain}</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-lg font-bold text-amber-100 truncate">
              {copy.chamberTitle}
            </h2>
            <p className="text-[11px] text-stone-400 truncate hidden sm:block">
              {copy.chamberSubtitle}
            </p>
          </div>
        </div>

        {/* Always-Visible Calm Lights, Mute/Soundscape, EN|ES & Return to Game Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleCalmLights}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              questState.calmLights
                ? 'bg-amber-950/60 border-[#e5c158]/70 text-amber-200'
                : 'bg-[#1a1b22] border-stone-700 text-stone-300 hover:text-white'
            }`}
          >
            🌙 {questState.calmLights ? copy.calmLightsOn : copy.calmLightsOff}
          </button>

          <button
            type="button"
            onClick={handleToggleSoundscape}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-amber-950/55 border-amber-600/80 text-amber-200'
                : 'bg-[#1a1b22] border-stone-700 text-stone-300 hover:text-white'
            }`}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{copy.muteLabel}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>{copy.unmuteLabel}</span>
              </>
            )}
          </button>

          {langSwitcher}

          <button
            type="button"
            onClick={handlePlayNow}
            className="px-3.5 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.returnToGame}
          </button>
        </div>
      </header>

      {/* Main Subterranean Chamber Workspace */}
      <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Alcove Column: 1927 B&W Cathode Monitor + Unbroken Press Easter Eggs */}
        <aside className="lg:col-span-4 space-y-4">
          <MetropolisMonitor
            calmLights={questState.calmLights}
            label={copy.monitorLabel}
            caption={copy.monitorCaption}
            calmCaption={copy.monitorCalmCaption}
          />

          {/* Pressure Gauge + Tiny Brass Rubber Duck Easter Egg */}
          <PressureGaugeWithBrassDuck
            label={copy.pressureGaugeLabel}
            reading={copy.pressureReading}
            duckTitle={copy.duckTooltipTitle}
            duckBobbing={duckBobbing}
            onClickDuck={handleClickBrassDuck}
          />

          {duckToast && (
            <div className="rounded-xl bg-[#1d1912] border border-amber-700/70 p-3 flex items-start justify-between gap-2.5 text-xs text-amber-100 leading-relaxed">
              <span>{duckToast}</span>
              <button
                type="button"
                onClick={() => setDuckToast(null)}
                className="text-stone-400 hover:text-white cursor-pointer shrink-0"
                aria-label="Dismiss note"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Inspectable Mason's Haul Ledger Easter Egg */}
          <button
            type="button"
            onClick={handleInspectLedger}
            className="w-full text-left rounded-xl bg-[#121318] hover:bg-[#191a22] border border-stone-700/90 hover:border-[#e5c158]/70 p-3.5 transition-colors cursor-pointer space-y-1.5 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <BookOpen className="w-3.5 h-3.5 text-[#e5c158] shrink-0" />
                <span>{copy.ledgerButtonTitle}</span>
              </span>
              <span className="text-[11px] font-mono text-stone-400 shrink-0">
                {questState.ledgerInspected ? '✓' : '↗'}
              </span>
            </div>
            <p className="text-xs font-serif italic text-stone-300">
              &ldquo;{copy.ledgerEngraving}&rdquo;
            </p>
          </button>
        </aside>

        {/* Right Primary Chamber Column: 3x3 Keystone Slide Box OR Three Monumental World-Engine Doors */}
        <main
          className={`lg:col-span-8 space-y-5 transition-transform ${
            bulkheadRumbling ? 'animate-impact-shake' : ''
          }`}
        >
          {!showPortals ? (
            <div className="space-y-4">
              <KeystoneSlideBox
                alreadySolved={questState.slideSolved}
                heading={copy.slideHeading}
                instructions={copy.slideInstructions}
                movesLabel={copy.slideMovesLabel}
                resetLabel={copy.slideResetButton}
                solvedBanner={copy.slideSolvedBanner}
                onTileSlide={handleTileSlide}
                onSolved={handleSlideBoxSolved}
              />

              {questState.slideSolved ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSlideBoxOverride(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
                  >
                    {copy.slideHideButton}
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#111217]/90 border border-stone-800 px-5 py-4 flex items-center gap-3.5">
                  <Lock className="w-5 h-5 text-stone-500 shrink-0" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-stone-200">{copy.bulkheadTitle}</p>
                    <p className="text-xs text-stone-400">{copy.bulkheadSubtitle}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <section className="rounded-2xl bg-[#131419]/92 border border-[#e5c158]/45 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.6)]">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-stone-800">
                <div className="space-y-1">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-100">
                    {copy.portalsHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-300">{copy.portalsSubtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSlideBoxOverride(true)}
                  className="px-3 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1b1c24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.slideReopenButton}
                </button>
              </div>

              {/* Three Monumental Doors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                {(['heart', 'hand', 'brain'] as WorldEngineId[]).map((engineId) => {
                  const info = copy.engines[engineId];
                  const style = portalStyles[engineId];
                  const isUnlocked = questState.unlockedEngines[engineId];

                  return (
                    <button
                      key={engineId}
                      type="button"
                      onClick={() => handleOpenPortal(engineId)}
                      className={`group text-left rounded-xl bg-gradient-to-b ${style.bg} border ${
                        isUnlocked ? 'border-[#e5c158]/85' : style.border
                      } ${style.hoverBorder} p-5 flex flex-col justify-between gap-5 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-lg" aria-hidden="true">
                            {style.emoji}
                          </span>
                          <span
                            className={`text-[11px] font-mono font-semibold inline-flex items-center gap-1 ${
                              isUnlocked ? 'text-[#e5c158]' : 'text-stone-400'
                            }`}
                          >
                            {isUnlocked ? (
                              <Unlock className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isUnlocked
                                ? questState.lang === 'es'
                                  ? 'COMPLETADO'
                                  : 'CLEARED'
                                : info.sealedStatus}
                            </span>
                          </span>
                        </div>

                        <div className="flex justify-center py-1 transition-transform duration-150 group-hover:scale-105">
                          <PortalEmblem id={engineId} unlocked={isUnlocked} className="w-20 h-20" />
                        </div>

                        <div className="space-y-1 text-center">
                          <h4 className={`font-display text-base font-bold ${style.accentText}`}>
                            {info.portalTitle}
                          </h4>
                          <p className="text-[11px] text-stone-400 leading-snug">
                            {info.engineSubtitle}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-800/80 text-center text-xs font-semibold text-stone-200 group-hover:text-amber-200">
                        {isUnlocked
                          ? questState.lang === 'es'
                            ? 'CLEARED · Ver Relicario'
                            : 'CLEARED · Open Reliquary'
                          : copy.portalInspectAction}{' '}
                        →
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1 flex justify-end">
                <a
                  href={SANCTUM_BRIDGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-amber-300 hover:text-amber-200 underline decoration-amber-700/60 underline-offset-4 inline-flex items-center gap-1.5"
                >
                  <span>{copy.modalBridgeButton}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Inspectable Mason's Haul Ledger Modal */}
      {ledgerOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={copy.ledgerHeading}
          onClick={() => setLedgerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#16151a] border border-amber-700/70 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#101014] border-b border-stone-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-[#e5c158] shrink-0" />
                <h3 className="font-display text-base font-bold text-amber-100 truncate">
                  {copy.ledgerHeading}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLedgerOpen(false)}
                className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 cursor-pointer"
                aria-label={copy.ledgerClose}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-mono text-[#e5c158]">{copy.ledgerEngraving}</p>
              <p className="text-sm text-stone-200 leading-relaxed font-serif italic">
                &ldquo;{copy.ledgerBody}&rdquo;
              </p>
              <p className="text-xs font-mono text-stone-400 pt-2 border-t border-stone-800">
                {copy.ledgerStamp}
              </p>
            </div>

            <div className="px-5 py-3 bg-[#101014] border-t border-stone-800 flex justify-end">
              <button
                type="button"
                onClick={() => setLedgerOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg cursor-pointer"
              >
                {copy.ledgerClose}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bilingual World-Engine Seal Modal (SHA-256 Keystone Shard Verifier) */}
      {activePortalId && activePortalCopy && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="world-engine-seal-modal-title"
          onClick={() => {
            setActivePortalId(null);
            setShardError(null);
            setShardVerifiedNow(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl bg-[#15161c] border border-stone-700 shadow-2xl overflow-hidden my-auto ${
              modalShake ? 'animate-impact-shake' : ''
            }`}
          >
            <div className="px-5 py-4 bg-[#101116] border-b border-stone-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <PortalEmblem
                  id={activePortalId}
                  unlocked={activePortalUnlocked}
                  className="w-12 h-12 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-stone-400 truncate">
                    {activePortalCopy.engineSubtitle}
                  </p>
                  <h3
                    id="world-engine-seal-modal-title"
                    className={`font-display text-lg font-bold truncate ${portalStyles[activePortalId].accentText}`}
                  >
                    {activePortalCopy.portalTitle}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePortalId(null);
                  setShardError(null);
                  setShardVerifiedNow(false);
                }}
                className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 cursor-pointer shrink-0"
                aria-label={copy.modalCloseButton}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Bilingual Lore Inscription */}
              <div className="p-4 rounded-xl bg-[#0f1015] border border-stone-800 space-y-1.5">
                <p className="text-[11px] font-mono text-[#e5c158]">
                  {activePortalCopy.loreHeading}
                </p>
                <p className="text-sm text-stone-200 leading-relaxed font-serif italic">
                  &ldquo;{activePortalCopy.loreInscription}&rdquo;
                </p>
              </div>

              {/* Verified / Unsealed State Banner */}
              {activePortalUnlocked && (
                <div className="p-4 rounded-xl bg-[#211c12] border border-[#e5c158]/70 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-amber-100">
                    <CheckCircle2 className="w-4 h-4 text-[#e5c158] shrink-0" />
                    <span>
                      {shardVerifiedNow
                        ? copy.modalVerifiedBanner
                        : activePortalCopy.unsealedStatus}
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {activePortalCopy.unsealedMessage}
                  </p>
                </div>
              )}

              {/* SHA-256 Keystone Shard Verification Form */}
              <form onSubmit={handleVerifyShard} className="space-y-2.5">
                <label
                  htmlFor="keystone-shard-input"
                  className="block text-xs font-semibold text-stone-300"
                >
                  {activePortalCopy.shardPrompt}
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    ref={shardInputRef}
                    id="keystone-shard-input"
                    type="text"
                    value={shardInput}
                    onChange={(e) => {
                      setShardInput(e.target.value);
                      if (shardError) setShardError(null);
                    }}
                    placeholder={activePortalCopy.shardPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#0f1015] border border-stone-700 rounded-lg text-slate-100 placeholder:text-stone-500 focus:outline-none focus:border-[#e5c158]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{copy.modalVerifyButton}</span>
                  </button>
                </div>
                {shardError && (
                  <p className="text-xs text-rose-400" role="alert">
                    {shardError}
                  </p>
                )}
              </form>

              {/* Safe Bridge Button to Unbroken Press Sanctum */}
              <a
                href={SANCTUM_BRIDGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 bg-[#231d14] hover:bg-[#2f2618] border border-amber-700/75 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>{copy.modalBridgeButton}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>

            <div className="px-5 py-3 bg-[#101116] border-t border-stone-800 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setActivePortalId(null);
                  setShardError(null);
                  setShardVerifiedNow(false);
                }}
                className="px-4 py-1.5 text-xs font-medium text-stone-200 bg-[#21232c] hover:bg-stone-700 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.modalCloseButton}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Heart Chamber III ("The Kintsugi Hearth & Ceiling-Holders' Vigil") + Two-Door Detour */}
      {heartChamberOpen && (
        <HeartChamberExperience
          questState={questState}
          onSetLang={handleSetLang}
          onToggleCalmLights={handleToggleCalmLights}
          onPersistState={persistState}
          onBackToBoiler={() => setHeartChamberOpen(false)}
          onReturnToGame={handlePlayNow}
        />
      )}

      {/* Hand Chamber III ("Thunder's Anvil Forge & The Ceiling-Holders' Buttress") + Two-Door Detour */}
      {handChamberOpen && (
        <HandChamberExperience
          questState={questState}
          onSetLang={handleSetLang}
          onToggleCalmLights={handleToggleCalmLights}
          onPersistState={persistState}
          onBackToBoiler={() => setHandChamberOpen(false)}
          onReturnToGame={handlePlayNow}
        />
      )}

      {/* Brain Chamber III ("The Navigator's Astrolabe & Socratic World-Engine") + Two-Door Detour */}
      {brainChamberOpen && (
        <BrainChamberExperience
          questState={questState}
          onSetLang={handleSetLang}
          onToggleCalmLights={handleToggleCalmLights}
          onPersistState={persistState}
          onBackToBoiler={() => setBrainChamberOpen(false)}
          onReturnToGame={handlePlayNow}
        />
      )}
    </div>
  );
};
