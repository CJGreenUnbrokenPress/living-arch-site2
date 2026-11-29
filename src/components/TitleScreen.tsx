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
    <div className="min-h-dvh bg-[#141417] text-slate-100 flex flex-col relative overflow-x-hidden">
      {/* Subtle geometric granite fault-line SVG background */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full opacity-20"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="forgeGlow" cx="50%" cy="22%" r="60%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#141417" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#141417" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#forgeGlow)" />
        <path
          d="M0 240 L340 190 L690 260 L1080 180 L1440 230"
          stroke="#94a3b8"
          strokeOpacity="0.18"
          strokeWidth="1"
          fill="none"
        />
        <path
          d="M0 680 L410 620 L780 700 L1160 630 L1440 670"
          stroke="#d97706"
          strokeOpacity="0.22"
          strokeWidth="1"
          fill="none"
        />
      </svg>

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="relative z-10 flex items-center justify-between gap-8 px-5 lg:px-10 py-4 border-b border-stone-800/90 bg-[#141417]/90 backdrop-blur-sm">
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
            className="md:hidden px-2.5 py-2 text-xs font-mono font-semibold text-[#e5c158] hover:text-amber-200 rounded-lg border border-stone-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open Chainbreak Archive Vault"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{unlockedChronicleCount}/7</span>
          </button>
          <button
            type="button"
            onClick={onOpenCodex}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg border border-stone-700 cursor-pointer"
            aria-label="How to Play"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onStartGame}
            className="px-4 py-2 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play Now
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 lg:py-8 flex flex-col justify-between gap-8">
        {/* Hero Header + Prominent PLAY NOW CTA + Compact Three Doors World Engine Gate */}
        <section className="text-center max-w-4xl w-full mx-auto space-y-4">
          <div className="max-w-3xl mx-auto space-y-2.5">
            <p className="text-xs sm:text-sm text-[#94a3b8] tracking-wide">
              {BRAND_CONFIG.heroSubtitle}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 text-balance">
              {BRAND_CONFIG.gameTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Beneath a fracturing granite sky, two rival covenants contest the three ancient World
              Engines. Rule from fortified bastions by Heavy Silver Tithe, or bind the Free Crews
              into a Living Arch that grounds every blow into the bedrock.
            </p>
          </div>

          {/* Primary Game Entry: Prominent Centered PLAY NOW CTA */}
          <div className="pt-1 flex flex-col items-center gap-2.5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartGame}
                className="px-8 py-3.5 text-base font-display font-bold tracking-wider text-stone-950 bg-[#d97706] hover:bg-amber-500 active:scale-[0.99] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_28px_rgba(217,119,6,0.32)] inline-flex items-center gap-2.5"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>PLAY NOW</span>
              </button>

              <button
                type="button"
                onClick={() => setAboutOpen((v) => !v)}
                aria-expanded={aboutOpen}
                className="px-4 py-3 text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 bg-[#1b1b21] hover:bg-[#23232b] border border-stone-700/90 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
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

          {/* Compact Horizontal Three Doors Gate Bar directly below PLAY NOW */}
          <div className="pt-1">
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
              className={`text-left p-6 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-5 ${
                selectedFaction === 'torag'
                  ? 'bg-[#1e1c18] border-[#eab308] shadow-[0_0_28px_rgba(234,179,8,0.14)]'
                  : 'bg-[#1c1c21] border-stone-800 hover:border-stone-600'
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

                <blockquote className="text-sm italic text-amber-100/90 py-1">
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
              className={`text-left p-6 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-5 ${
                selectedFaction === 'kazgar'
                  ? 'bg-[#21191a] border-[#ef4444] shadow-[0_0_28px_rgba(239,68,68,0.15)]'
                  : 'bg-[#1c1c21] border-stone-800 hover:border-stone-600'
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

                <blockquote className="text-sm italic text-red-100/90 py-1">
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
                  className={`p-5 rounded-xl border text-left transition-all cursor-pointer select-none flex flex-col justify-between ${
                    active
                      ? 'bg-[#25252c] border-[#d97706] shadow-sm'
                      : 'bg-[#1c1c21] border-stone-800 hover:border-stone-600'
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
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer select-none flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[#25252c] border-[#d97706] shadow-sm'
                      : 'bg-[#1c1c21] border-stone-800 hover:border-stone-600'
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
              className="px-4 py-2.5 text-sm font-medium text-[#e5c158] bg-[#1c1c21] hover:bg-[#26262d] border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span className="font-mono tabular-nums">
                Archive Vault ({unlockedChronicleCount}/7)
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenCodex}
              className="px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#1c1c21] hover:bg-[#26262d] border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>How to Play</span>
            </button>
            <button
              type="button"
              onClick={onStartGame}
              className="flex-1 sm:flex-initial px-7 py-2.5 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-amber-900/20"
            >
              Play Now
            </button>
          </div>
        </section>
      </main>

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
