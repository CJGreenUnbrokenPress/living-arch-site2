/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Flame,
  Hammer,
  RotateCcw,
  ScrollText,
  Shield,
  Swords,
  Wheat,
  X,
} from 'lucide-react';
import { formatFactionName } from '../config/brandConfig';
import { REGIONS, isLivingArchNode } from '../data/mapData';
import {
  AIPersona,
  AISpeedId,
  ChronicleEntry,
  FactionId,
  TerritoryState,
  TurnPhase,
} from '../types/game';
import { FactionBadgeIcon } from './FactionEmblems';

interface CommandPanelProps {
  playerFaction: FactionId;
  aiPersona: AIPersona;
  turn: number;
  phase: TurnPhase;
  playerResources: number;
  reinforcementsLeft: number;
  decreeUsedThisTurn: boolean;
  fortifyUsedThisTurn: boolean;
  caloricBurnout: boolean;
  selectedSource: TerritoryState | null;
  selectedTarget: TerritoryState | null;
  territories: Record<string, TerritoryState>;
  deployCount: number;
  onSetDeployCount: (n: number) => void;
  fortifyCount: number;
  onSetFortifyCount: (n: number) => void;
  onDeployTroops: (count: number) => void;
  onConscriptCitadelLevies: () => void;
  onToggleHighTithe: () => void;
  onExecuteDecree: (decreeType: 'LIEN' | 'WALL' | 'HONEST_MARK' | 'FEAST') => void;
  onExecuteFortify: () => void;
  onClearSelection: () => void;
  onAdvancePhase: () => void;
  canGoBackPhase: boolean;
  hasCombatOccurredThisTurn: boolean;
  canResetDeployChanges: boolean;
  onGoBackPhase: () => void;
  onResetDeployChanges: () => void;
  aiStatusText: string;
  aiSpeed: AISpeedId;
  onSetAiSpeed: (speed: AISpeedId) => void;
  showTurn1Coach: boolean;
  onDismissTurn1Coach: () => void;
  chronicle: ChronicleEntry[];
  gamepadConnected: boolean;
  nextOffensiveExtraCost: number;
}

const SPEED_OPTS: Array<{ id: AISpeedId; label: string }> = [
  { id: '1x', label: '1x' },
  { id: '2x', label: '2x' },
  { id: 'fast', label: 'Fast' },
];

export const CommandPanel: React.FC<CommandPanelProps> = ({
  playerFaction,
  aiPersona,
  turn,
  phase,
  playerResources,
  reinforcementsLeft,
  decreeUsedThisTurn,
  fortifyUsedThisTurn,
  caloricBurnout,
  selectedSource,
  selectedTarget,
  territories,
  deployCount,
  onSetDeployCount,
  fortifyCount,
  onSetFortifyCount,
  onDeployTroops,
  onConscriptCitadelLevies,
  onToggleHighTithe,
  onExecuteDecree,
  onExecuteFortify,
  onClearSelection,
  onAdvancePhase,
  canGoBackPhase,
  hasCombatOccurredThisTurn,
  canResetDeployChanges,
  onGoBackPhase,
  onResetDeployChanges,
  aiStatusText,
  aiSpeed,
  onSetAiSpeed,
  showTurn1Coach,
  onDismissTurn1Coach,
  chronicle,
  gamepadConnected,
  nextOffensiveExtraCost,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState<boolean>(false);
  const [subTab, setSubTab] = useState<'orders' | 'chronicle'>('orders');
  const touchStartYRef = React.useRef<number | null>(null);

  const resourceName = playerFaction === 'torag' ? 'Silver' : 'Rations';
  const isOwnedSelected = selectedSource?.owner === playerFaction;

  const phaseLabel =
    phase === 'CRISIS'
      ? 'Phase 1 · Granite Shear'
      : phase === 'DEPLOY'
        ? 'Phase 2 · Deploy & Decree'
        : phase === 'ATTACK'
          ? 'Phase 3 · Offensives'
          : phase === 'FORTIFY'
            ? 'Phase 4 · Fortify Chain'
            : phase === 'AI_TURN'
              ? `${aiPersona.name} Acting`
              : 'Campaign Complete';

  const advanceLabel =
    phase === 'DEPLOY'
      ? reinforcementsLeft > 0
        ? `Place ${reinforcementsLeft} More`
        : 'Begin Offensives'
      : phase === 'ATTACK'
        ? 'To Fortify Phase'
        : phase === 'FORTIFY'
          ? 'End Turn'
          : 'Waiting...';

  const canAdvance =
    (phase === 'DEPLOY' && reinforcementsLeft === 0) ||
    phase === 'ATTACK' ||
    phase === 'FORTIFY';

  const onHandleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const onHandleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    if (deltaY < -30) setMobileExpanded(true);
    if (deltaY > 30) setMobileExpanded(false);
    touchStartYRef.current = null;
  };

  return (
    <>
      {/* Desktop Fixed Right Sidebar + Mobile Swipe-Up Collapsible Bottom Command Drawer */}
      <aside
        className={`fixed lg:static inset-x-0 bottom-0 z-30 lg:z-auto lg:w-[390px] xl:w-[420px] shrink-0 bg-[#18181d] border-t lg:border-t-0 lg:border-l border-stone-800 flex flex-col transition-transform duration-200 ease-out ${
          mobileExpanded
            ? 'translate-y-0 h-[72dvh] lg:h-full'
            : 'translate-y-[calc(100%-48px)] lg:translate-y-0 h-[72dvh] lg:h-full'
        }`}
      >
        {/* Mobile Collapsed Peek Handle / Action Bar (48px tall -> respects <=15% sticky cap with compact top HUD) */}
        <div
          onTouchStart={onHandleTouchStart}
          onTouchEnd={onHandleTouchEnd}
          className="lg:hidden h-12 px-3.5 bg-[#1c1c22] border-b border-stone-800 flex items-center justify-between gap-3 shrink-0"
        >
          <button
            type="button"
            onClick={() => setMobileExpanded((v) => !v)}
            className="flex items-center gap-2 text-left min-w-0 flex-1 py-2 cursor-pointer"
          >
            {mobileExpanded ? (
              <ChevronDown className="w-5 h-5 text-amber-400 shrink-0" />
            ) : (
              <ChevronUp className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate">{phaseLabel}</p>
              <p className="text-[11px] text-slate-400 truncate">
                {phase === 'AI_TURN'
                  ? aiStatusText
                  : selectedSource
                    ? `${selectedSource.shortName} (${selectedSource.troops} troops)`
                    : 'Tap a territory or swipe up for decrees'}
              </p>
            </div>
          </button>

          {phase !== 'AI_TURN' && phase !== 'CRISIS' && phase !== 'GAME_OVER' && (
            <div className="flex items-center gap-1.5 shrink-0">
              {(phase === 'ATTACK' || phase === 'FORTIFY') && (
                <button
                  type="button"
                  disabled={!canGoBackPhase}
                  onClick={onGoBackPhase}
                  title={
                    hasCombatOccurredThisTurn
                      ? 'Go Back is locked after combat occurs this turn'
                      : 'Go back to the previous phase to make changes'
                  }
                  className="btn-forged-slate min-h-[38px] px-2.5 py-2 text-xs font-medium text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed rounded-lg whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Go Back</span>
                </button>
              )}
              {phase === 'DEPLOY' && canResetDeployChanges && (
                <button
                  type="button"
                  onClick={onResetDeployChanges}
                  title="Undo Deploy Phase changes to reassign reinforcements"
                  className="btn-forged-slate min-h-[38px] px-2.5 py-2 text-xs font-medium text-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
              )}
              <button
                type="button"
                disabled={!canAdvance}
                onClick={onAdvancePhase}
                className="btn-forged-gold min-h-[38px] px-3.5 py-2 text-xs font-bold disabled:opacity-40 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {advanceLabel}
              </button>
            </div>
          )}
        </div>

        {/* Desktop Phase Header & Sub-Navigation */}
        <div className="p-4 bg-[#141417] border-b border-stone-800 space-y-3 shrink-0">
          <div className="hidden lg:flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-amber-400 font-semibold truncate">{phaseLabel}</p>
              <p className="text-xs text-slate-400 truncate">
                Rival: {aiPersona.name} ({formatFactionName(aiPersona.faction)})
              </p>
            </div>

            {phase !== 'AI_TURN' && phase !== 'CRISIS' && phase !== 'GAME_OVER' && (
              <div className="flex items-center gap-1.5 shrink-0">
                {(phase === 'ATTACK' || phase === 'FORTIFY') && (
                  <button
                    type="button"
                    disabled={!canGoBackPhase}
                    onClick={onGoBackPhase}
                    title={
                      hasCombatOccurredThisTurn
                        ? 'Go Back is locked after actual combat occurs this turn'
                        : phase === 'ATTACK'
                          ? 'Go back to Deploy & Decree phase to make changes'
                          : 'Go back to Offensives phase to make changes'
                    }
                    className="px-2.5 py-2 text-xs font-medium text-slate-200 bg-[#26262d] hover:bg-stone-700 disabled:opacity-35 disabled:cursor-not-allowed border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Go Back</span>
                  </button>
                )}
                {phase === 'DEPLOY' && canResetDeployChanges && (
                  <button
                    type="button"
                    onClick={onResetDeployChanges}
                    title="Reset Deploy Phase placements & decrees for this turn"
                    className="px-2.5 py-2 text-xs font-medium text-slate-200 bg-[#26262d] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={!canAdvance}
                  onClick={onAdvancePhase}
                  className="px-3.5 py-2 text-xs font-semibold text-stone-950 btn-forged-gold disabled:opacity-40 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {advanceLabel} {gamepadConnected ? '[Start]' : '[E]'}
                </button>
              </div>
            )}
          </div>

          {/* Orders vs Chronicle Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[#1c1c22] rounded-lg border border-stone-800">
            <button
              type="button"
              onClick={() => setSubTab('orders')}
              className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'orders'
                  ? 'bg-[#2a2a33] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Command &amp; Decrees
            </button>
            <button
              type="button"
              onClick={() => setSubTab('chronicle')}
              className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                subTab === 'chronicle'
                  ? 'bg-[#2a2a33] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Chronicle ({chronicle.length})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {subTab === 'chronicle' ? (
            <div className="space-y-2.5">
              {chronicle.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-xl bg-[#141417] border border-stone-800/90 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Season {entry.turn} ·{' '}
                      <span className="text-slate-300">{formatFactionName(entry.actor)}</span>
                    </span>
                    <span className="capitalize text-amber-400/90">{entry.kind}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{entry.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Turn-1 Non-Blocking Dismissible 3-Step Spotlight Coach */}
              {turn === 1 && showTurn1Coach && phase !== 'AI_TURN' && phase !== 'GAME_OVER' && (
                <div className="p-3.5 rounded-xl bg-[#1f1c16] border border-amber-600/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#e5c158] inline-flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 shrink-0" />
                      <span>Season 1 Commander Guide</span>
                    </span>
                    <button
                      type="button"
                      onClick={onDismissTurn1Coach}
                      className="p-1 text-slate-400 hover:text-white rounded hover:bg-stone-800 transition-colors cursor-pointer"
                      aria-label="Dismiss Commander Guide"
                      title="Dismiss Guide (Replay anytime in Codex)"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <ol className="text-[11px] text-slate-200 space-y-1.5 leading-relaxed">
                    <li className={phase === 'DEPLOY' ? 'text-amber-200 font-medium' : 'text-slate-400'}>
                      <strong>Step 1:</strong> Place Reinforcements &amp; Watch Stability (&le;20
                      triggers Worker Strikes!)
                    </li>
                    <li className={phase === 'DEPLOY' && !decreeUsedThisTurn ? 'text-amber-200 font-medium' : 'text-slate-400'}>
                      <strong>Step 2:</strong> Issue 1 Season Decree below before advancing.
                    </li>
                    <li className={phase === 'ATTACK' || phase === 'FORTIFY' ? 'text-amber-200 font-medium' : 'text-slate-400'}>
                      <strong>Step 3:</strong> Attack Across Roads/Cyan Tunnels &amp; Fortify Your
                      Chain.
                    </li>
                  </ol>
                </div>
              )}

              {/* AI Turn Live Ticker + Inline Speed Selector */}
              {phase === 'AI_TURN' && (
                <div className="p-4 rounded-xl bg-[#141417] border border-amber-700/60 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-amber-400">
                      {aiPersona.name} Executing Orders
                    </p>
                    <div
                      className="inline-flex items-center gap-0.5 p-0.5 bg-[#1c1c22] border border-stone-700 rounded-md"
                      role="group"
                      aria-label="AI Turn Speed"
                    >
                      {SPEED_OPTS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSetAiSpeed(opt.id)}
                          className={`px-2 py-0.5 text-[11px] font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            aiSpeed === opt.id
                              ? 'bg-[#d97706] text-stone-950 font-semibold'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-200">{aiStatusText}</p>
                </div>
              )}

              {/* Caloric Burnout Alert for Kazgar */}
              {playerFaction === 'kazgar' && caloricBurnout && (
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-700/60 text-xs text-amber-200 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Caloric Burnout Active (0 Rations): Attack dice suffer -1 until crews rest via
                    Shared Loaf Feast or Upkeep!
                  </span>
                </div>
              )}

              {/* Selected Territory Inspector */}
              {selectedSource ? (
                <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <FactionBadgeIcon owner={selectedSource.owner} className="w-7 h-7 shrink-0" />
                      <div>
                        <h3 className="font-display text-sm font-bold text-slate-100">
                          {selectedSource.name}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {REGIONS[selectedSource.region].name} ·{' '}
                          <span className="text-slate-200">
                            {formatFactionName(selectedSource.owner)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onClearSelection}
                      className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-stone-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="p-2.5 rounded-lg bg-[#1c1c22] border border-stone-800/80">
                      <p className="text-[11px] text-slate-400">Garrison</p>
                      <p className="font-mono text-lg font-bold tabular-nums text-slate-100">
                        {selectedSource.troops} Troops
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#1c1c22] border border-stone-800/80">
                      <p className="text-[11px] text-slate-400">Civic Stability</p>
                      <p
                        className={`font-mono text-lg font-bold tabular-nums ${
                          selectedSource.stability <= 25
                            ? 'text-rose-400'
                            : selectedSource.stability < 60
                              ? 'text-amber-300'
                              : 'text-emerald-400'
                        }`}
                      >
                        {selectedSource.stability} / 100
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {selectedSource.loreNote}
                  </p>

                  {/* Unboxed Trait Metadata */}
                  <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 border-t border-stone-800">
                    {selectedSource.isWorldEngine && (
                      <span className="text-amber-400 font-semibold">
                        {selectedSource.engineTitle}
                      </span>
                    )}
                    {selectedSource.isCitadel && (
                      <span className="text-[#eab308]">Keystone Citadel (d8 Defense)</span>
                    )}
                    {isLivingArchNode(selectedSource.id, territories) && (
                      <span className="text-[#ef4444]">Living Arch (+1d6 &amp; Grounding)</span>
                    )}
                    {selectedSource.isHavenOrFarmland && (
                      <span className="text-emerald-300">Haven/Farmland (+3)</span>
                    )}
                    {selectedSource.hasHonestMark && (
                      <span className="text-rose-300">Honest Mark (+2 Rations)</span>
                    )}
                  </div>

                  {/* Torag High Tithe / Moratorium Toggle */}
                  {playerFaction === 'torag' &&
                    isOwnedSelected &&
                    (phase === 'DEPLOY' || phase === 'ATTACK' || phase === 'FORTIFY') && (
                      <div className="pt-2 border-t border-stone-800 flex items-center justify-between gap-2">
                        <div className="text-xs">
                          <p className="font-medium text-slate-200">
                            {selectedSource.highTithe ? 'High Tithe Active' : 'Tithe Moratorium'}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {selectedSource.highTithe
                              ? selectedSource.isWorldEngine
                                ? '+3 Silver, -15 Stability/turn'
                                : `+${selectedSource.id === 'starview' ? 3 : 2} Silver, -20 Stability/turn`
                              : '0 City Silver, +10 Stability/turn'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onToggleHighTithe}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#26262d] hover:bg-stone-700 text-amber-200 border border-stone-700 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {selectedSource.highTithe ? 'Suspend Tithe' : 'Resume Tithe'}
                        </button>
                      </div>
                    )}
                </div>
              ) : phase === 'DEPLOY' || phase === 'ATTACK' || phase === 'FORTIFY' ? (
                <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 text-xs text-slate-400 leading-relaxed">
                  {phase === 'DEPLOY' &&
                    `Select one of your ${formatFactionName(playerFaction)} provinces on the map to place your ${reinforcementsLeft} reinforcement troops or issue a Season Decree.`}
                  {phase === 'ATTACK' &&
                    'Select a friendly province with 2+ troops, then click any highlighted adjacent road or deep-seam tunnel target to launch a clash.'}
                  {phase === 'FORTIFY' &&
                    'Select a friendly province with 2+ troops to transfer garrisons along any connected chain of friendly nodes.'}
                </div>
              ) : null}

              {/* PHASE 2: DEPLOYMENT & DOCTRINE DECREES */}
              {phase === 'DEPLOY' && (
                <div className="space-y-4">
                  {/* Troop Placement Box */}
                  {(reinforcementsLeft > 0 || canResetDeployChanges) && (
                    <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-200">
                          Reinforcements Pool
                        </span>
                        <span className="font-mono text-sm font-bold tabular-nums text-amber-400">
                          {reinforcementsLeft} Available
                        </span>
                      </div>

                      {reinforcementsLeft > 0 ? (
                        isOwnedSelected ? (
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onSetDeployCount(Math.max(1, deployCount - 1))}
                                className="min-h-[38px] px-3 py-1.5 rounded-lg btn-forged-slate border border-stone-700 font-mono text-xs whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                -1
                              </button>
                              <input
                                type="range"
                                min={1}
                                max={reinforcementsLeft}
                                value={Math.min(deployCount, reinforcementsLeft)}
                                onChange={(e) => onSetDeployCount(Number(e.target.value))}
                                className="flex-1 forged-slider cursor-pointer"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onSetDeployCount(Math.min(reinforcementsLeft, deployCount + 1))
                                }
                                className="min-h-[38px] px-3 py-1.5 rounded-lg btn-forged-slate border border-stone-700 font-mono text-xs whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                +1
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onDeployTroops(Math.min(deployCount, reinforcementsLeft))
                                }
                                className="flex-1 min-h-[42px] py-2 px-3 text-xs font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Deploy +{Math.min(deployCount, reinforcementsLeft)} to{' '}
                                {selectedSource.shortName}
                              </button>
                              {reinforcementsLeft > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onDeployTroops(reinforcementsLeft)}
                                  className="min-h-[42px] py-2 px-3 text-xs font-medium text-slate-200 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  All ({reinforcementsLeft})
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">
                            Click any friendly {playerFaction === 'torag' ? 'gold' : 'crimson'} node
                            on the map to deploy troops.
                          </p>
                        )
                      ) : (
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <p className="text-xs text-slate-400">
                            All seasonal reinforcements placed.
                          </p>
                          <button
                            type="button"
                            onClick={onResetDeployChanges}
                            className="px-3 py-1.5 text-xs font-medium text-amber-200 bg-[#26262d] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reassign Troops</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Torag Citadel Special Ability: Conscript +2 Debt-Levies for 3 Silver */}
                  {playerFaction === 'torag' &&
                    isOwnedSelected &&
                    selectedSource.isCitadel && (
                      <div className="p-4 rounded-xl bg-[#141417] border border-[#eab308]/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#eab308] inline-flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5" />
                            Keystone Citadel Conscription
                          </span>
                          <span className="font-mono text-xs text-slate-300">3 Silver</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Instantly muster +2 Debt-Levies at {selectedSource.shortName}.
                        </p>
                        <button
                          type="button"
                          disabled={playerResources < 3 || selectedSource.conscriptedThisTurn}
                          onClick={onConscriptCitadelLevies}
                          className="w-full py-2 px-3 text-xs font-semibold text-stone-950 bg-[#eab308] hover:bg-yellow-400 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer select-none"
                        >
                          {selectedSource.conscriptedThisTurn
                            ? 'Levies Mustered This Season'
                            : 'Conscript +2 Debt-Levies (3 Silver)'}
                        </button>
                      </div>
                    )}

                  {/* Season Doctrine Decrees (1 per turn) — 100% Full-Surface Clickable Button Hitboxes */}
                  <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-100">
                        Season Doctrine Decree
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {decreeUsedThisTurn ? 'Issued This Turn' : '1 Available'}
                      </span>
                    </div>

                    {playerFaction === 'torag' ? (
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={decreeUsedThisTurn || !isOwnedSelected}
                          onClick={() => onExecuteDecree('LIEN')}
                          className="tactile-card w-full p-3.5 rounded-lg bg-[#1c1c22] hover:bg-[#25252d] hover:border-[#eab308]/60 disabled:opacity-40 disabled:cursor-not-allowed border border-stone-700 text-left space-y-1.5 cursor-pointer select-none block"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-[#eab308] pointer-events-none">
                            <span className="inline-flex items-center gap-1.5">
                              <Coins className="w-3.5 h-3.5" />
                              <span>Enforce Debt-Lien</span>
                            </span>
                            <span className="font-mono tabular-nums">+4 Silver</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug pointer-events-none">
                            Extract +4 Silver from selected Torag node (-20 Stability; beware Worker
                            Strike at &le;20!).
                          </p>
                        </button>

                        <button
                          type="button"
                          disabled={
                            decreeUsedThisTurn ||
                            !isOwnedSelected ||
                            Boolean(selectedSource?.isCitadel) ||
                            playerResources < 5
                          }
                          onClick={() => onExecuteDecree('WALL')}
                          className="tactile-card w-full p-3.5 rounded-lg bg-[#1c1c22] hover:bg-[#25252d] hover:border-amber-500/60 disabled:opacity-40 disabled:cursor-not-allowed border border-stone-700 text-left space-y-1.5 cursor-pointer select-none block"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-amber-300 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5">
                              <Hammer className="w-3.5 h-3.5" />
                              <span>Raise Keystone Wall</span>
                            </span>
                            <span className="font-mono tabular-nums">5 Silver</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug pointer-events-none">
                            Upgrade selected Torag node into a d8 Fortified Citadel (+15 Stability).
                          </p>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={
                            decreeUsedThisTurn || !isOwnedSelected || playerResources < 3
                          }
                          onClick={() => onExecuteDecree('HONEST_MARK')}
                          className="tactile-card w-full p-3.5 rounded-lg bg-[#1c1c22] hover:bg-[#25252d] hover:border-[#ef4444]/65 disabled:opacity-40 disabled:cursor-not-allowed border border-stone-700 text-left space-y-1.5 cursor-pointer select-none block"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-[#ef4444] pointer-events-none">
                            <span className="inline-flex items-center gap-1.5">
                              <Hammer className="w-3.5 h-3.5" />
                              <span>Mint Honest Mark</span>
                            </span>
                            <span className="font-mono tabular-nums">3 Rations</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug pointer-events-none">
                            +25 Stability, +1 Troop &amp; Honest Mark Charter in selected Kazgar
                            node.
                          </p>
                        </button>

                        <button
                          type="button"
                          disabled={decreeUsedThisTurn}
                          onClick={() => onExecuteDecree('FEAST')}
                          className="tactile-card w-full p-3.5 rounded-lg bg-[#1c1c22] hover:bg-[#25252d] hover:border-emerald-500/60 disabled:opacity-40 disabled:cursor-not-allowed border border-stone-700 text-left space-y-1.5 cursor-pointer select-none block"
                        >
                          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5">
                              <Wheat className="w-3.5 h-3.5" />
                              <span>Shared Loaf Feast</span>
                            </span>
                            <span className="font-mono tabular-nums">+5 Rations</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug pointer-events-none">
                            Rest the Free Crews to restore +5 Caloric Rations and clear Burnout.
                          </p>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PHASE 3: OFFENSIVES GUIDE */}
              {phase === 'ATTACK' && (
                <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <Swords className="w-4 h-4" />
                      <span>Tactical Offensives Active</span>
                    </div>
                    {hasCombatOccurredThisTurn && (
                      <span className="text-[11px] text-slate-400">Combat Committed</span>
                    )}
                  </div>

                  {isOwnedSelected && selectedSource.troops >= 2 ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-amber-200 bg-[#1c1c22] border border-stone-800 rounded-lg px-3 py-2">
                        <span className="font-semibold truncate">{selectedSource.shortName}</span>
                        <svg
                          viewBox="0 0 48 16"
                          className="w-11 h-4 shrink-0"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 3 L9 8 L4 13"
                            stroke="#f59e0b"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-attack-step-1"
                          />
                          <path
                            d="M15 3 L20 8 L15 13"
                            stroke="#fbbf24"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-attack-step-2"
                          />
                          <path
                            d="M26 3 L31 8 L26 13"
                            stroke="#fde047"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-attack-step-3"
                          />
                          <polygon
                            points="35,3 45,8 35,13 37.5,8"
                            fill="#fef08a"
                            className="animate-attack-step-4"
                          />
                        </svg>
                        <span className="text-slate-300 truncate">Click Enemy Target</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Follow the progressive arrows from <strong>{selectedSource.shortName}</strong>{' '}
                        and click the adjacent enemy unit you want to attack.
                      </p>
                    </div>
                  ) : isOwnedSelected && selectedSource.troops < 2 ? (
                    <p className="text-xs text-amber-300/90 leading-relaxed">
                      {selectedSource.shortName} only has 1 garrison troop. Click another friendly
                      unit with <strong>2+ troops</strong> to launch an offensive.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Step 1: Click one of your units with <strong>2+ troops</strong> to start from.
                      Step 2: Follow the progressive arrows and click the enemy unit to attack.
                    </p>
                  )}

                  {playerFaction === 'kazgar' && isOwnedSelected && selectedSource.troops >= 2 && (
                    <p className="text-[11px] text-amber-300 pt-1 border-t border-stone-800">
                      Crew Chain Status:{' '}
                      {nextOffensiveExtraCost === 0
                        ? 'First offensive from this chain is Free (0 Rations).'
                        : `Extra offensive from this crew chain costs ${nextOffensiveExtraCost} ${resourceName}.`}
                    </p>
                  )}
                </div>
              )}

              {/* PHASE 4: FORTIFY / GROUND THE CHAIN */}
              {phase === 'FORTIFY' && (
                <div className="surface-war-panel p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-300">
                      Fortify / Ground the Chain
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {fortifyUsedThisTurn ? 'Move Completed' : '1 Chain Move Left'}
                    </span>
                  </div>

                  {fortifyUsedThisTurn ? (
                    <p className="text-xs text-slate-400">
                      Garrison transfer completed for this season. Click End Turn when ready.
                    </p>
                  ) : selectedSource &&
                    selectedTarget &&
                    selectedSource.owner === playerFaction &&
                    selectedTarget.owner === playerFaction ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-200">
                        Transfer from <strong>{selectedSource.shortName}</strong> to{' '}
                        <strong>{selectedTarget.shortName}</strong>:
                      </p>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSetFortifyCount(Math.max(1, fortifyCount - 1))}
                          className="btn-forged-slate min-h-[38px] px-3 py-1.5 rounded-lg font-mono text-xs text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          -1
                        </button>
                        <input
                          type="range"
                          min={1}
                          max={Math.max(1, selectedSource.troops - 1)}
                          value={Math.min(fortifyCount, Math.max(1, selectedSource.troops - 1))}
                          onChange={(e) => onSetFortifyCount(Number(e.target.value))}
                          className="forged-slider flex-1 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onSetFortifyCount(
                              Math.min(Math.max(1, selectedSource.troops - 1), fortifyCount + 1)
                            )
                          }
                          className="btn-forged-slate min-h-[38px] px-3 py-1.5 rounded-lg font-mono text-xs text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          +1
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={onExecuteFortify}
                        className="w-full min-h-[44px] py-2.5 px-4 text-xs font-bold text-stone-950 bg-gradient-to-b from-sky-300 to-sky-500 hover:from-sky-200 hover:to-sky-400 border border-sky-200/70 rounded-lg shadow-[0_4px_14px_rgba(56,189,248,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] active:translate-y-[1px] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Move {Math.min(fortifyCount, Math.max(1, selectedSource.troops - 1))} Troops
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Select a friendly node with 2+ troops, then click any connected friendly node
                      along roads or deep-seam tunnels.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
};
