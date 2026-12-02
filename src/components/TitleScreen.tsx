/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Gamepad2,
  KeyRound,
  Play,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandConfig';
import { AI_PERSONAS } from '../data/mapData';
import { AIPersonaId, DifficultyId, FactionId } from '../types/game';
import { ForgeEmberCanvas } from './ForgeEmberCanvas';
import { KeystoneEmblem, LivingArchEmblem } from './FactionEmblems';
import { ThreeDoorsGate } from './ThreeDoorsGate';
import { UnbrokenPressLogo } from './UnbrokenPressLogo';

interface TitleScreenProps {
  selectedFaction: FactionId;
  onSelectFaction: (faction: FactionId) => void;
  selectedPersona: AIPersonaId;
  onSelectPersona: (persona: AIPersonaId) => void;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (difficulty: DifficultyId) => void;
  unlockedChronicleCount: number;
  onOpenArchive: () => void;
  onStartGame: () => void;
  onOpenCodex: () => void;
  muted: boolean;
  onToggleMute: () => void;
  gamepadConnected: boolean;
}

const DIFFICULTY_OPTIONS: Array<{
  id: DifficultyId;
  name: string;
  subtitle: string;
  summary: string;
}> = [
  {
    id: 'greenhorn',
    name: 'Greenhorn Crew',
    subtitle: 'Story Mode',
    summary:
      'Start with +4 bonus Silver/Rations (16 total) and +10 civic Stability across starting provinces. Rival AI launches fewer extra offensives.',
  },
  {
    id: 'standard',
    name: 'Standard Charter',
    subtitle: 'Balanced',
    summary:
      'Baseline asymmetric war-table rules. Both Covenants open with 12 resources and standard Rival Commander aggression.',
  },
  {
    id: 'iron_ledger',
    name: 'Iron Ledger',
    subtitle: 'Veteran',
    summary:
      'Rival AI starts with +4 resources, +1 garrison on its capital & closest World Engine border node, and aggressively prioritizes World Engines.',
  },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedFaction,
  onSelectFaction,
  selectedPersona,
  onSelectPersona,
  selectedDifficulty,
  onSelectDifficulty,
  unlockedChronicleCount,
  onOpenArchive,
  onStartGame,
  onOpenCodex,
  muted,
  onToggleMute,
  gamepadConnected,
}) => {
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  const enemyFaction: FactionId = selectedFaction === 'torag' ? 'kazgar' : 'torag';
  const availablePersonas = Object.values(AI_PERSONAS).filter((p) => p.faction === enemyFaction);
  const playerStartingRes = selectedDifficulty === 'greenhorn' ? 16 : 12;

  const handleFactionClick = (faction: FactionId) => {
    onSelectFaction(faction);
    const nextEnemy: FactionId = faction === 'torag' ? 'kazgar' : 'torag';
    const defaultOpponent = nextEnemy === 'kazgar' ? 'grimslam' : 'stonehand';
    onSelectPersona(defaultOpponent);
  };

  return (
    <div className="min-h-dvh bg-[#0e0f13] text-slate-100 flex flex-col relative overflow-x-hidden">
      {/* Atmospheric Radial Forge Glow + Granite Fault-Line SVG Backdrop */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full opacity-90"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="forgeGlow" cx="50%" cy="16%" r="64%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.22" />
            <stop offset="46%" stopColor="#1b1817" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0b0c10" stopOpacity="1" />
          </radialGradient>
          <radialGradient id="bottomVignette" cx="50%" cy="100%" r="58%">
            <stop offset="0%" stopColor="#7c2d12" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0b0c10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#forgeGlow)" />
        <rect width="1440" height="900" fill="url(#bottomVignette)" />
        {/* Architectural Basalt Arch Framing */}
        <path
          d="M110 900 V430 A610 610 0 0 1 1330 430 V900"
          stroke="#2b2b36"
          strokeOpacity="0.45"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M0 240 L340 190 L690 260 L1080 180 L1440 230"
          stroke="#94a3b8"
          strokeOpacity="0.14"
          strokeWidth="1"
          fill="none"
        />
        <path
          d="M0 680 L410 620 L780 700 L1160 630 L1440 670"
          stroke="#d97706"
          strokeOpacity="0.2"
          strokeWidth="1.2"
          fill="none"
        />
      </svg>

      {/* Procedural Rising Forge-Ember & Stone Dust Canvas Layer */}
      <ForgeEmberCanvas density={36} className="fixed inset-0 w-full h-full z-0" />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="relative z-10 flex items-center justify-between gap-8 px-5 lg:px-10 py-4 border-b border-stone-800/90 bg-[#101116]/88 backdrop-blur-md">
        {/* Zone 1: Brand Crest + Short Title */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <UnbrokenPressLogo variant="compact" />
          <span className="font-display text-base sm:text-lg font-bold tracking-wide text-amber-50 whitespace-nowrap shrink-0">
            {BRAND_CONFIG.shortTitle}
          </span>
        </div>

        {/* Zone 2: Concise Single-Line Navigation Controls */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={onOpenArchive}
            className="inline-flex items-center gap-1.5 text-[#e5c158] hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span className="font-mono tabular-nums">
              Archive Vault ({unlockedChronicleCount}/7)
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenCodex}
            className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Theology Codex
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Sound Muted' : 'Audio Active'}</span>
          </button>
          {gamepadConnected && (
            <span className="inline-flex items-center gap-1.5 text-amber-400 whitespace-nowrap shrink-0">
              <Gamepad2 className="w-4 h-4" />
              <span>Controller Connected</span>
            </span>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenArchive}
            className="md:hidden px-2.5 py-2 text-xs font-mono font-semibold text-[#e5c158] hover:text-amber-200 rounded-lg border border-stone-700 btn-forged-slate inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open Chainbreak Archive Vault"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{unlockedChronicleCount}/7</span>
          </button>
          <button
            type="button"
            onClick={onOpenCodex}
            className="md:hidden p-2.5 text-slate-300 hover:text-white rounded-lg border border-stone-700 btn-forged-slate cursor-pointer"
            aria-label="How to Play"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onStartGame}
            className="px-4 py-2 text-sm font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Now
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 lg:py-8 flex flex-col justify-between gap-8">
        {/* Hero Header + Prominent PLAY NOW CTA + Monumental Three Doors World Engine Gate */}
        <section className="text-center max-w-5xl w-full mx-auto space-y-5">
          <div className="max-w-3xl mx-auto space-y-2.5">
            <p className="text-xs sm:text-sm text-[#e5c158]/90 font-medium tracking-wide">
              {BRAND_CONFIG.heroSubtitle}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-amber-50 drop-shadow-[0_4px_24px_rgba(217,119,6,0.22)] text-balance">
              {BRAND_CONFIG.gameTitle}
            </h1>
            <p className="font-serif text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Beneath a fracturing granite sky, two rival covenants contest the three ancient World
              Engines. Rule from fortified bastions by Heavy Silver Tithe, or bind the Free Crews
              into a Living Arch that grounds every blow into the bedrock.
            </p>
          </div>

          {/* Primary Game Entry: Prominent Centered Forged-Brass PLAY NOW CTA */}
          <div className="pt-1 flex flex-col items-center gap-2.5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartGame}
                className="relative overflow-hidden min-h-[48px] px-9 py-3.5 text-base font-display font-bold tracking-wider text-stone-950 btn-forged-gold rounded-xl whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-amber-200"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-amber-100/45 to-transparent animate-cta-sheen"
                />
                <Play className="w-4 h-4 fill-current shrink-0 relative z-10" />
                <span className="relative z-10">PLAY NOW</span>
              </button>

              <button
                type="button"
                onClick={() => setAboutOpen((v) => !v)}
                aria-expanded={aboutOpen}
                className="min-h-[48px] px-4 py-3 text-xs sm:text-sm font-semibold text-amber-200 hover:text-amber-100 btn-forged-slate border border-stone-700/90 hover:border-amber-600/60 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>About the World &amp; Saga</span>
                {aboutOpen ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {aboutOpen && (
              <div className="w-full max-w-2xl mt-1 p-5 rounded-xl bg-[#18181e] border border-stone-800 text-left space-y-3">
                <p className="font-display text-sm sm:text-base font-bold text-[#e5c158] italic">
                  &ldquo;{BRAND_CONFIG.sagaHeadlineCreed}&rdquo;
                </p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {BRAND_CONFIG.sagaBodyCopy}
                </p>
              </div>
            )}
          </div>

          {/* Monumental Three Doors World Engine Gate directly below PLAY NOW */}
          <div className="pt-2">
            <ThreeDoorsGate />
          </div>
        </section>

        {/* Step 1: Choose Covenant Faction */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-100">
              01. Choose Your Covenant
            </h2>
            <span className="text-xs text-slate-400">
              Starts with {playerStartingRes} Resources · Win with Both Covenants for +1 Bonus Vault
              Key
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* TORAG CARD */}
            <button
              type="button"
              onClick={() => handleFactionClick('torag')}
              className={`tactile-card text-left p-6 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-5 ${
                selectedFaction === 'torag'
                  ? 'bg-gradient-to-br from-[#231f16] via-[#1c1a17] to-[#161518] border-[#eab308] shadow-[0_12px_32px_rgba(234,179,8,0.16),inset_0_1px_0_rgba(253,224,71,0.22)]'
                  : 'surface-war-panel border-stone-800 hover:border-amber-600/50'
              }`}
            >
              <div className="space-y-4 pointer-events-none">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <KeystoneEmblem className="w-11 h-11 shrink-0" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#eab308]">
                        The Path of the Keystone
                      </h3>
                      <p className="text-xs text-slate-400">
                        Torag · High Council · Starts with {playerStartingRes} Silver Tithes
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded whitespace-nowrap shrink-0 ${
                      selectedFaction === 'torag'
                        ? 'bg-[#eab308] text-stone-950'
                        : 'text-slate-400 border border-stone-700'
                    }`}
                  >
                    {selectedFaction === 'torag' ? 'Selected' : 'Select'}
                  </span>
                </div>

                <blockquote className="font-serif text-base italic text-amber-100/95 py-1">
                  &ldquo;Authority Must Be Heavy to Be Safe.&rdquo;
                </blockquote>

                <div className="space-y-2.5 text-sm text-slate-300 border-t border-stone-800 pt-3.5">
                  <p>
                    <strong className="text-slate-100">Economy (Silver Tithes):</strong> +2 Silver
                    per taxed city (+3 Starview), +3 per World Engine.
                  </p>
                  <p>
                    <strong className="text-[#eab308]">Strength (Keystone Citadel):</strong>{' '}
                    Fortified Citadels upgrade Defense Dice from <span className="font-mono">d6</span>{' '}
                    to <span className="font-mono">d8</span> and spend 3 Silver to instantly
                    conscript +2 Debt-Levies.
                  </p>
                  <p>
                    <strong className="text-amber-400">Weakness (Hollow Footing):</strong> High
                    Tithes drop Stability by 20/turn. At{' '}
                    <span className="font-mono">&le; 20</span> Stability, a Worker Strike halves the
                    garrison and flips the province!
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-400 pt-2 border-t border-stone-800/80 pointer-events-none">
                Decrees: Enforce Debt-Lien (+4 Silver, -20 Stability) · Raise Keystone Wall (5
                Silver)
              </div>
            </button>

            {/* KAZGAR CARD */}
            <button
              type="button"
              onClick={() => handleFactionClick('kazgar')}
              className={`tactile-card text-left p-6 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-5 ${
                selectedFaction === 'kazgar'
                  ? 'bg-gradient-to-br from-[#27181a] via-[#1f1719] to-[#161417] border-[#ef4444] shadow-[0_12px_32px_rgba(239,68,68,0.18),inset_0_1px_0_rgba(252,165,165,0.2)]'
                  : 'surface-war-panel border-stone-800 hover:border-red-500/50'
              }`}
            >
              <div className="space-y-4 pointer-events-none">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <LivingArchEmblem className="w-11 h-11 shrink-0" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#ef4444]">
                        The Path of the Living Arch
                      </h3>
                      <p className="text-xs text-slate-400">
                        Kazgar · Free Crews · Starts with {playerStartingRes} Caloric Rations
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded whitespace-nowrap shrink-0 ${
                      selectedFaction === 'kazgar'
                        ? 'bg-[#ef4444] text-white'
                        : 'text-slate-400 border border-stone-700'
                    }`}
                  >
                    {selectedFaction === 'kazgar' ? 'Selected' : 'Select'}
                  </span>
                </div>

                <blockquote className="font-serif text-base italic text-red-100/95 py-1">
                  &ldquo;Lords Build Thrones. We Hold the Ceiling. No Living Being Is Rubble for
                  Another.&rdquo;
                </blockquote>

                <div className="space-y-2.5 text-sm text-slate-300 border-t border-stone-800 pt-3.5">
                  <p>
                    <strong className="text-slate-100">Economy (Bread &amp; Honest Marks):</strong>{' '}
                    +3 Rations per Farmland/Haven node and +2 per Honest Mark Charter.
                  </p>
                  <p>
                    <strong className="text-[#ef4444]">Strength (Living Arch):</strong> Nodes linked
                    to 2+ friendly nodes at Stability <span className="font-mono">&ge; 60</span>{' '}
                    gain +1 bonus <span className="font-mono">d6</span> defense die (max 3) and
                    ground 1 casualty per battle harmlessly!
                  </p>
                  <p>
                    <strong className="text-amber-400">Weakness (Caloric Debt):</strong> Extra
                    offensives from the same crew chain cost 2 Rations. At{' '}
                    <span className="font-mono">0</span> Rations, crews suffer Caloric Burnout (
                    <span className="font-mono">-1</span> to attack dice).
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-400 pt-2 border-t border-stone-800/80 pointer-events-none">
                Decrees: Mint Honest Mark (3 Rations: +25 Stability &amp; +1 Troop) · Shared Loaf
                Feast (+5 Rations)
              </div>
            </button>
          </div>
        </section>

        {/* Step 2: Choose Opponent AI Commander */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-100">
              02. Select Rival AI Commander (
              {enemyFaction === 'torag' ? 'Torag Council' : 'Kazgar Crews'})
            </h2>
            <span className="text-xs text-slate-400">
              Interactive RPS Defense &amp; Gold Archive Seals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {availablePersonas.map((persona) => {
              const active = selectedPersona === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSelectPersona(persona.id)}
                  className={`tactile-card p-5 rounded-xl border text-left transition-all cursor-pointer select-none flex flex-col justify-between ${
                    active
                      ? 'bg-gradient-to-br from-[#28231d] via-[#1e1d24] to-[#17181e] border-[#d97706] shadow-[0_8px_24px_rgba(217,119,6,0.15),inset_0_1px_0_rgba(251,191,36,0.18)]'
                      : 'surface-war-panel border-stone-800 hover:border-stone-600'
                  }`}
                >
                  <div className="pointer-events-none">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-100">
                          {persona.name}
                        </h3>
                        <p className="text-xs text-amber-400/90">{persona.title}</p>
                      </div>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#d97706] text-stone-950 font-semibold'
                            : 'text-slate-400 border border-stone-700'
                        }`}
                      >
                        {active ? 'Active Rival' : 'Choose'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{persona.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Campaign Difficulty Tier */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-100">
              03. Select Campaign Difficulty
            </h2>
            <span className="text-xs text-slate-400">
              All 3 Tiers Qualify for Chainbreak Archive Unlocks
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {DIFFICULTY_OPTIONS.map((diff) => {
              const active = selectedDifficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => onSelectDifficulty(diff.id)}
                  className={`tactile-card p-4 rounded-xl border text-left transition-all cursor-pointer select-none flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-gradient-to-br from-[#28231d] via-[#1e1d24] to-[#17181e] border-[#d97706] shadow-[0_8px_24px_rgba(217,119,6,0.14),inset_0_1px_0_rgba(251,191,36,0.18)]'
                      : 'surface-war-panel border-stone-800 hover:border-stone-600'
                  }`}
                >
                  <div className="space-y-1.5 pointer-events-none">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-bold text-slate-100">
                          {diff.name}
                        </h3>
                        <p className="text-xs text-amber-400/90">{diff.subtitle}</p>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#d97706] text-stone-950 font-semibold'
                            : 'text-slate-400 border border-stone-700'
                        }`}
                      >
                        {active ? 'Selected' : 'Select'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pt-1">{diff.summary}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom Launch Bar */}
        <section className="pt-4 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#eab308]" />
              Win Instantly: 2+ World Engines &amp; 11+ Stable Provinces (&ge;40)
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#d97706]" />
              Granite Shears: Seasons 4, 8 &amp; 12
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onOpenArchive}
              className="btn-forged-slate min-h-[44px] px-4 py-2.5 text-sm font-medium text-[#e5c158] rounded-lg whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span className="font-mono tabular-nums">
                Archive Vault ({unlockedChronicleCount}/7)
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenCodex}
              className="btn-forged-slate min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>How to Play</span>
            </button>
            <button
              type="button"
              onClick={onStartGame}
              className="btn-forged-gold flex-1 sm:flex-initial min-h-[44px] px-7 py-2.5 text-sm font-display font-bold tracking-wide rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Now
            </button>
          </div>
        </section>
      </main>

      {/* Contextual Below-the-Fold Book Bridge — Dark Obsidian & Kintsugi-Gold Showcase */}
      <section
        aria-label="Unbroken Press Book Bridge"
        className="relative z-10 px-5 sm:px-8 pt-6 pb-2"
      >
        <div className="max-w-6xl mx-auto rounded-2xl border border-[#e5c158]/40 bg-gradient-to-br from-[#14131a] via-[#0d0e14] to-[#17130c] shadow-[0_18px_48px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(253,224,71,0.16)] overflow-hidden relative">
          {/* Subtle Kintsugi-Gold hairline top accent */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#e5c158] to-transparent opacity-80"
          />
          <div className="p-5 sm:p-7 flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold tracking-[0.14em] uppercase text-[#e5c158]">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Read the Saga Behind the World Engines · Unbroken Press</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-50">
                  Step From the War-Table Into The Unbroken Mark™
                </h2>
              </div>
              <a
                href="https://unbrokenpress.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-forged-gold min-h-[42px] px-5 py-2.5 text-xs sm:text-sm font-display font-bold tracking-wide rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <span>Visit UnbrokenPress.com</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a
                href="https://unbrokenpress.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-stone-800/90 hover:border-[#e5c158]/65 bg-[#0e1017]/90 p-4 transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90">
                      Omnibus Edition
                    </span>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#e5c158] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-amber-50 group-hover:text-[#fde68a] transition-colors">
                    The Living Arch (Omnibus One)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Experience the opening arc of the Tor, thermodynamic iron-craft, and the Free
                    Crews who hold the granite ceiling together.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#e5c158]/90">
                  Explore Omnibus One →
                </span>
              </a>

              <a
                href="https://unbrokenpress.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-stone-800/90 hover:border-[#e5c158]/65 bg-[#0e1017]/90 p-4 transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90">
                      Kindle · Print · Audible
                    </span>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#e5c158] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-amber-50 group-hover:text-[#fde68a] transition-colors">
                    Unbroken, Uncrowned
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Available in Kindle, Print, and Audible narrated by{' '}
                    <strong className="text-amber-100 font-semibold">EC Hart</strong>—hear the
                    creed of Kazgar and the High Council come alive.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#e5c158]/90">
                  Read or Listen Now →
                </span>
              </a>

              <a
                href="https://unbrokenpress.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-stone-800/90 hover:border-[#e5c158]/65 bg-[#0e1017]/90 p-4 transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#fde047]">
                      Arriving Dec 24, 2026
                    </span>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#e5c158] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-amber-50 group-hover:text-[#fde68a] transition-colors">
                    Cold Iron Road
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    The next chapter on the iron frontier arrives{' '}
                    <strong className="text-amber-100 font-semibold">December 24, 2026</strong>.
                    Follow Unbroken Press for release dispatches and pre-orders.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#e5c158]/90">
                  Preview Cold Iron Road →
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Official Unbroken Press LLC Footer (Zone 2 Community + Zone 3 Indie Contact + Legal Notice) */}
      <footer className="relative z-10 border-t border-stone-800/90 bg-[#0f1216] px-5 sm:px-8 py-7 mt-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <UnbrokenPressLogo variant="full" />

          <div className="flex-1 space-y-3 text-center md:text-right">
            {/* Zone 2 & Zone 3 Outbound Links */}
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2 text-xs text-slate-300">
              <a
                href={BRAND_CONFIG.links.facebookCommunityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 underline decoration-amber-700/60 underline-offset-4 transition-colors"
              >
                {BRAND_CONFIG.links.facebookCommunityLabel} ↗
              </a>
              <span aria-hidden="true" className="text-stone-700 hidden sm:inline">
                ·
              </span>
              <a
                href={BRAND_CONFIG.links.feedbackEmailUrl}
                className="hover:text-white underline decoration-stone-600 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {BRAND_CONFIG.links.feedbackEmailLabel}
              </a>
              <span aria-hidden="true" className="text-stone-700 hidden sm:inline">
                ·
              </span>
              <a
                href={BRAND_CONFIG.links.publisherWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline decoration-stone-600 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {BRAND_CONFIG.links.publisherWebsiteLabel} ↗
              </a>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed max-w-3xl md:ml-auto">
              {BRAND_CONFIG.copyrightNotice}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
