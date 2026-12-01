/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useEffect, useRef, useState } from 'react';
import { Flame, Shield, ShieldAlert, Swords, Zap } from 'lucide-react';
import { formatFactionName, formatStanceLabel } from '../config/brandConfig';
import { isLivingArchNode } from '../data/mapData';
import { CombatState, FactionId, StanceId, TerritoryState } from '../types/game';
import { FactionBadgeIcon, StanceIcon, SvgDie } from './FactionEmblems';
import { ForgeBurstEvent, ForgeEmberCanvas } from './ForgeEmberCanvas';

interface CombatModalProps {
  combat: CombatState;
  territories: Record<string, TerritoryState>;
  playerResources: number;
  gamepadConnected: boolean;
  diceAnimating: boolean;
  extraOffensiveCost: number;
  onAdjustCommitment: (delta: number) => void;
  onSetCommitment: (val: number) => void;
  onConfirmCommitment: () => void;
  onSelectStance: (stance: StanceId) => void;
  onRollRound: () => void;
  onBlitz: () => void;
  onChangeStanceNextRound: () => void;
  onRetreatOrClose: () => void;
}

interface StanceCardInfo {
  id: StanceId;
  keyHint: string;
  padHint: string;
  name: string;
  toragSub: string;
  kazgarSub: string;
  beats: string;
  effect: string;
  cost: number;
}

const STANCES: StanceCardInfo[] = [
  {
    id: 'HEAVY_PRESS',
    keyHint: '1',
    padHint: 'X',
    name: 'Heavy Press',
    toragSub: 'Keystone Crush',
    kazgarSub: 'Shield-Lock',
    beats: 'Beats Ledger & Bread',
    effect: 'Winner wins all tied dice comparisons!',
    cost: 0,
  },
  {
    id: 'LEDGER_BREAD',
    keyHint: '2',
    padHint: 'Y',
    name: 'Ledger & Bread',
    toragSub: 'Bailiff Lien',
    kazgarSub: 'Honest Loaf',
    beats: 'Beats Conduit Surge',
    effect: 'Converts 1 enemy die into +1 friendly troop before roll (min 1 die).',
    cost: 0,
  },
  {
    id: 'CONDUIT_SURGE',
    keyHint: '3',
    padHint: 'RB',
    name: 'Conduit Surge',
    toragSub: 'Stone-Acid',
    kazgarSub: 'Thermodynamic Breach',
    beats: 'Beats Heavy Press',
    effect: 'Costs 2 Silver/Rations. Adds +1 exploding d8! die to the roll!',
    cost: 2,
  },
];

export const CombatModal: React.FC<CombatModalProps> = ({
  combat,
  territories,
  playerResources,
  gamepadConnected,
  diceAnimating,
  extraOffensiveCost,
  onAdjustCommitment,
  onSetCommitment,
  onConfirmCommitment,
  onSelectStance,
  onRollRound,
  onBlitz,
  onChangeStanceNextRound,
  onRetreatOrClose,
}) => {
  const [explodingShake, setExplodingShake] = useState<boolean>(false);
  const [modalBursts, setModalBursts] = useState<ForgeBurstEvent[]>([]);
  const burstIdRef = useRef<number>(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const latestRef = useRef({
    combat,
    playerResources,
    onConfirmCommitment,
    onSelectStance,
    onRollRound,
    onBlitz,
    onChangeStanceNextRound,
    onRetreatOrClose,
  });
  latestRef.current = {
    combat,
    playerResources,
    onConfirmCommitment,
    onSelectStance,
    onRollRound,
    onBlitz,
    onChangeStanceNextRound,
    onRetreatOrClose,
  };

  // Ensure keyboard focus enters the modal container immediately when opened from an SVG node click
  useEffect(() => {
    if (combat.isOpen) {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [combat.isOpen]);

  // Trigger 160ms tactile shake & particle burst whenever an exploding Conduit Surge d8! rolls an 8 or a province is conquered
  useEffect(() => {
    if (!combat.isOpen) {
      setExplodingShake(false);
      return;
    }

    const didExplode =
      Boolean(combat.lastRound?.attackerDice.some((d) => Boolean(d.exploded))) ||
      Boolean(combat.lastRound?.defenderDice.some((d) => Boolean(d.exploded)));

    if (combat.step === 'CONQUERED') {
      burstIdRef.current += 1;
      const winColor = combat.attackerFaction === 'torag' ? '#fde047' : '#f87171';
      setModalBursts((prev) => [
        ...prev.slice(-6),
        { id: burstIdRef.current, xNorm: 0.35, yNorm: 0.45, color: winColor, count: 24 },
        { id: burstIdRef.current + 1, xNorm: 0.65, yNorm: 0.45, color: '#fbbf24', count: 24 },
      ]);
      burstIdRef.current += 1;
    }

    if (didExplode) {
      setExplodingShake(true);
      burstIdRef.current += 1;
      setModalBursts((prev) => [
        ...prev.slice(-6),
        { id: burstIdRef.current, xNorm: 0.5, yNorm: 0.52, color: '#38bdf8', count: 30 },
      ]);
      const timer = window.setTimeout(() => setExplodingShake(false), 180);
      return () => window.clearTimeout(timer);
    }
    setExplodingShake(false);
  }, [combat.isOpen, combat.roundCount, combat.lastRound, combat.step, combat.attackerFaction]);

  // Global capture-phase window hotkey listener so Space, 1/2/3, B (Blitz), and Escape act immediately
  // without button focus hijacking or keyup synthetic click interference.
  useEffect(() => {
    if (!combat.isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const cur = latestRef.current;
      if (!cur.combat.isOpen) return;

      const active = document.activeElement;
      if (
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLInputElement && active.type !== 'range')
      ) {
        return;
      }

      const isSpace = e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar';
      const isKey1 = e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1';
      const isKey2 = e.key === '2' || e.code === 'Digit2' || e.code === 'Numpad2';
      const isKey3 = e.key === '3' || e.code === 'Digit3' || e.code === 'Numpad3';

      if (isSpace) {
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;

        if (cur.combat.step === 'COMMIT') {
          cur.onConfirmCommitment();
        } else if (cur.combat.step === 'STANCE') {
          if (!cur.combat.selectedStance) {
            cur.onSelectStance('HEAVY_PRESS');
          }
          cur.onRollRound();
        } else if (cur.combat.step === 'RESULT') {
          cur.onRollRound();
        } else if (cur.combat.step === 'CONQUERED' || cur.combat.step === 'REPELLED') {
          cur.onRetreatOrClose();
        }
        return;
      }

      if (isKey1 || isKey2 || isKey3) {
        if (
          cur.combat.step === 'STANCE' ||
          cur.combat.step === 'RESULT' ||
          cur.combat.step === 'COMMIT'
        ) {
          if (isKey3 && cur.playerResources < 2) {
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          if (e.repeat) return;

          const nextStance: StanceId = isKey1
            ? 'HEAVY_PRESS'
            : isKey2
              ? 'LEDGER_BREAD'
              : 'CONDUIT_SURGE';
          cur.onSelectStance(nextStance);
          if (cur.combat.step === 'RESULT') {
            cur.onChangeStanceNextRound();
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        if (
          cur.combat.isPlayerAttacking ||
          cur.combat.step === 'CONQUERED' ||
          cur.combat.step === 'REPELLED'
        ) {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) cur.onRetreatOrClose();
        }
        return;
      }

      if (
        (e.key === 'b' || e.key === 'B') &&
        cur.combat.isPlayerAttacking &&
        cur.combat.step === 'RESULT'
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) cur.onBlitz();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!latestRef.current.combat.isOpen) return;
      const active = document.activeElement;
      if (
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLInputElement && active.type !== 'range')
      ) {
        return;
      }
      if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
    };
  }, [combat.isOpen]);

  if (!combat.isOpen) return null;

  const source = territories[combat.sourceId];
  const target = territories[combat.targetId];
  if (!source || !target) return null;

  const maxCommit = Math.max(1, source.troops - 1);
  const playerActingFaction: FactionId = combat.isPlayerAttacking
    ? combat.attackerFaction
    : (combat.defenderFaction as FactionId);
  const resourceLabel = playerActingFaction === 'torag' ? 'Silver' : 'Rations';
  const targetIsArch = isLivingArchNode(target.id, territories);
  const viaTunnel = source.tunnels.includes(target.id);

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto outline-none"
      role="dialog"
      aria-modal="true"
      aria-label="Tactical Clash"
    >
      <div
        className={`relative w-full max-w-2xl surface-war-panel border border-stone-700/90 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.8)] overflow-hidden my-auto animate-modal-pop ${
          explodingShake ? 'animate-impact-shake' : ''
        }`}
      >
        {/* Reactive Spark Burst Overlay for Exploding d8! Surges & Province Conquests */}
        <ForgeEmberCanvas
          density={0}
          bursts={modalBursts}
          className="absolute inset-0 w-full h-full z-30 pointer-events-none"
        />
        {/* Clash Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#121217] via-[#191614] to-[#121217] border-b border-stone-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-[#d97706] shrink-0" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-100">
                {combat.isPlayerDefending
                  ? 'Enemy Offensive — Defend Your Province!'
                  : 'Tactical Offensive'}
              </h2>
              <p className="text-xs text-slate-400">
                {viaTunnel ? 'Subterranean Deep-Seam Assault' : 'Surface Haul-Road Clash'} · Round{' '}
                <span className="font-mono tabular-nums">{Math.max(1, combat.roundCount)}</span>
              </p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-300 font-mono tabular-nums shrink-0">
            {playerResources} {resourceLabel} Available
          </div>
        </div>

        {/* Opposing Forces Strip with Progressive Directional Attack Arrow */}
        <div className="px-5 py-4 bg-[#1c1c22] border-b border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Attacker Box */}
          <div className="flex-1 p-3 rounded-xl bg-[#141417] border border-stone-800 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <FactionBadgeIcon owner={combat.attackerFaction} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">
                  Attacker ({formatFactionName(combat.attackerFaction)})
                </p>
                <p className="text-sm font-semibold text-slate-100 truncate">{source.name}</p>
                {combat.caloricBurnoutActive && (
                  <p className="text-[11px] text-amber-400">Caloric Burnout (-1 Attack Dice)</p>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono text-2xl font-bold tabular-nums text-amber-300">
                {combat.committedTroops}
              </span>
              <p className="text-[10px] text-slate-400">Vanguard</p>
            </div>
          </div>

          {/* Progressive Attack Direction Arrow Icon */}
          <div
            className="flex items-center justify-center py-0.5 sm:px-1 shrink-0"
            aria-label={`Attacking from ${source.name} toward ${target.name}`}
            title={`Attack direction: ${source.shortName} -> ${target.shortName}`}
          >
            <svg
              viewBox="0 0 68 24"
              className="w-15 h-6 rotate-90 sm:rotate-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 6 L13 12 L6 18"
                stroke="#f59e0b"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-attack-step-1"
              />
              <path
                d="M21 6 L28 12 L21 18"
                stroke="#fbbf24"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-attack-step-2"
              />
              <path
                d="M36 6 L43 12 L36 18"
                stroke="#fde047"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-attack-step-3"
              />
              <polygon
                points="49,5 63,12 49,19 52.5,12"
                fill="#fef08a"
                className="animate-attack-step-4"
              />
            </svg>
          </div>

          {/* Defender Box */}
          <div className="flex-1 p-3 rounded-xl bg-[#141417] border border-stone-800 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <FactionBadgeIcon owner={combat.defenderFaction} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-400">
                  Defender ({formatFactionName(combat.defenderFaction)})
                </p>
                <p className="text-sm font-semibold text-slate-100 truncate">{target.name}</p>
                <p className="text-[11px] text-slate-400">
                  {target.isCitadel && combat.defenderFaction === 'torag'
                    ? 'Citadel d8 Defense'
                    : targetIsArch && combat.defenderFaction === 'kazgar'
                      ? `Living Arch (+1d6${combat.livingArchGroundedUsed ? '' : ' · 1 Grounding'})`
                      : 'Standard d6 Defense'}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-100">
                {combat.defenderTroops}
              </span>
              <p className="text-[10px] text-slate-400">Garrison</p>
            </div>
          </div>
        </div>

        {/* Body Content by Step */}
        <div className="p-5 space-y-5">
          {/* STEP 0: TROOP COMMITMENT (Player Attack Only) */}
          {combat.step === 'COMMIT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label htmlFor="commit-slider" className="text-sm font-medium text-slate-200">
                  Commit Vanguard Troops (1 to {maxCommit})
                </label>
                <span className="font-mono text-sm tabular-nums text-amber-300">
                  {combat.committedTroops} Advancing · {source.troops - combat.committedTroops}{' '}
                  Holding Rear
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onAdjustCommitment(-1)}
                  disabled={combat.committedTroops <= 1}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg btn-forged-slate border border-stone-700 disabled:opacity-40 font-mono text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  -1 {gamepadConnected ? '[LB]' : ''}
                </button>
                <input
                  id="commit-slider"
                  type="range"
                  min={1}
                  max={maxCommit}
                  value={combat.committedTroops}
                  onChange={(e) => onSetCommitment(Number(e.target.value))}
                  className="flex-1 forged-slider cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => onAdjustCommitment(1)}
                  disabled={combat.committedTroops >= maxCommit}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg btn-forged-slate border border-stone-700 disabled:opacity-40 font-mono text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  +1 {gamepadConnected ? '[RB]' : ''}
                </button>
              </div>

              {extraOffensiveCost > 0 && (
                <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-700/60 text-xs text-amber-200 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Thermodynamic Caloric Debt: Launching another offensive from this crew chain
                    costs <strong>{extraOffensiveCost} Caloric Rations</strong>.
                    {playerResources < extraOffensiveCost
                      ? ' Hitting 0 Rations triggers Caloric Burnout (-1 to attack dice)!'
                      : ''}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onRetreatOrClose}
                  className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-300 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel {gamepadConnected ? '[B]' : '[Esc]'}
                </button>
                <button
                  type="button"
                  onClick={onConfirmCommitment}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lock Vanguard {gamepadConnected ? '[A]' : '[Space]'}
                </button>
              </div>
            </div>
          )}

          {/* STEP A: SECRET DOCTRINAL STANCE (RPS) */}
          {combat.step === 'STANCE' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">
                  Select Secret Doctrinal Stance
                </h3>
                <span className="text-xs text-slate-400">
                  Hotkeys: 1 / 2 / 3 · Space {gamepadConnected ? 'or X / Y / RB' : ''}
                </span>
              </div>

              {/* 100% Full-Surface Clickable Stance Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                {STANCES.map((st) => {
                  const selected = combat.selectedStance === st.id;
                  const unaffordable = st.cost > 0 && playerResources < st.cost;
                  const subName = playerActingFaction === 'torag' ? st.toragSub : st.kazgarSub;

                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={unaffordable}
                      onClick={() => onSelectStance(st.id)}
                      className={`tactile-card w-full h-full p-4 rounded-xl border text-left flex flex-col justify-between gap-2.5 select-none ${
                        unaffordable
                          ? 'opacity-40 cursor-not-allowed bg-[#141417] border-stone-800'
                          : selected
                            ? 'bg-gradient-to-b from-[#2f2617] to-[#1e1913] border-[#e5c158] shadow-[0_8px_24px_rgba(217,119,6,0.22)] cursor-pointer'
                            : 'bg-[#14151b] border-stone-800 hover:border-stone-600 cursor-pointer'
                      }`}
                    >
                      <div className="space-y-1 pointer-events-none">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <StanceIcon stance={st.id} active={selected} className="w-5 h-5 shrink-0" />
                            <span className="font-display text-sm font-bold text-slate-100 truncate">
                              {st.name}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-amber-400 shrink-0">
                            [{gamepadConnected ? st.padHint : st.keyHint}]
                          </span>
                        </div>
                        <p className="text-xs text-amber-200/90 font-medium">{subName}</p>
                        <p className="text-[11px] text-sky-300">{st.beats}</p>
                      </div>

                      <p className="text-xs text-slate-300 leading-snug border-t border-stone-800 pt-2 pointer-events-none">
                        {st.effect}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                {combat.isPlayerAttacking ? (
                  <button
                    type="button"
                    onClick={onRetreatOrClose}
                    className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-300 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Retreat {gamepadConnected ? '[B]' : '[Esc]'}
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">
                    Choose a defensive doctrine to meet the assault.
                  </span>
                )}

                <button
                  type="button"
                  disabled={!combat.selectedStance}
                  onClick={onRollRound}
                  className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-stone-950 btn-forged-gold disabled:opacity-40 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Roll Clash Dice {gamepadConnected ? '[A]' : '[Space]'}
                </button>
              </div>
            </div>
          )}

          {/* STEP B: ANIMATED DICE TRAY & OUTCOME */}
          {(combat.step === 'RESULT' ||
            combat.step === 'CONQUERED' ||
            combat.step === 'REPELLED') &&
            combat.lastRound && (
              <div className="space-y-4">
                {/* RPS Banner */}
                <div className="p-3 rounded-xl bg-[#141417] border border-stone-800 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      Attacker ({formatFactionName(combat.attackerFaction)}):{' '}
                      <strong className="text-slate-200">
                        {formatStanceLabel(combat.lastRound.attackerStance)}
                      </strong>
                    </span>
                    <span>vs</span>
                    <span>
                      Defender ({formatFactionName(combat.defenderFaction)}):{' '}
                      <strong className="text-slate-200">
                        {formatStanceLabel(combat.lastRound.defenderStance)}
                      </strong>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-amber-300">
                    {combat.lastRound.rpsSummary}
                  </p>
                </div>

                {/* Dice Tray Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-2">
                    <p className="text-xs font-medium text-slate-400">
                      Attacker Dice ({formatFactionName(combat.attackerFaction)} · Sorted Highest)
                    </p>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {combat.lastRound.attackerDice.map((die, idx) => {
                        const wonPair =
                          combat.lastRound?.comparisons[idx]?.winner === 'attacker';
                        return (
                          <SvgDie
                            key={`att-die-${idx}`}
                            die={die}
                            faction={combat.attackerFaction}
                            highlightWin={wonPair}
                            rolling={diceAnimating}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-2">
                    <p className="text-xs font-medium text-slate-400">
                      Defender Dice ({formatFactionName(combat.defenderFaction)} · Sorted Highest)
                    </p>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {combat.lastRound.defenderDice.map((die, idx) => {
                        const wonPair =
                          combat.lastRound?.comparisons[idx]?.winner === 'defender';
                        return (
                          <SvgDie
                            key={`def-die-${idx}`}
                            die={die}
                            faction={combat.defenderFaction}
                            highlightWin={wonPair}
                            rolling={diceAnimating}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pair-by-Pair Risk Math Breakdown */}
                <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-1.5 text-xs">
                  {combat.lastRound.comparisons.map((cmp) => (
                    <div
                      key={`pair-${cmp.index}`}
                      className="flex items-center justify-between font-mono tabular-nums"
                    >
                      <span className="text-slate-300">
                        Pair #{cmp.index + 1}: [{cmp.attackValue}] vs [{cmp.defenseValue}]
                        {cmp.tieBrokenByHeavyPress ? ' (Heavy Press Tie-Break!)' : ''}
                      </span>
                      <span
                        className={
                          cmp.winner === 'attacker'
                            ? 'text-amber-400 font-semibold'
                            : 'text-sky-300 font-semibold'
                        }
                      >
                        {cmp.winner === 'attacker' ? 'Defender -1' : 'Attacker -1'}
                      </span>
                    </div>
                  ))}

                  {combat.lastRound.groundedByLivingArch && (
                    <div className="pt-1.5 border-t border-stone-800 text-emerald-300 flex items-center gap-1.5 font-sans">
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Living Arch Conduit Grounding absorbed 1 Defender casualty harmlessly into
                        the bedrock!
                      </span>
                    </div>
                  )}

                  <div className="pt-1.5 border-t border-stone-800 flex items-center justify-between text-slate-200 font-semibold">
                    <span>Round Casualties:</span>
                    <span className="font-mono tabular-nums">
                      Attacker -{combat.lastRound.attackerLosses} · Defender -
                      {combat.lastRound.defenderLosses}
                    </span>
                  </div>
                </div>

                {/* Perspective-Aware Resolution Banners (Bug Fix 5A) */}
                {combat.step === 'CONQUERED' && combat.isPlayerAttacking && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-700/60 text-sm text-emerald-200 flex items-center gap-2.5">
                    <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>
                      <strong>{target.name} Captured!</strong> {combat.committedTroops} vanguard
                      troops secure the province.
                    </span>
                  </div>
                )}

                {combat.step === 'CONQUERED' && combat.isPlayerDefending && (
                  <div className="p-3.5 rounded-xl bg-rose-950/55 border border-rose-600/80 text-sm text-rose-200 flex items-center gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>
                      <strong>Province Lost!</strong> Rival vanguard forces breach the garrison at{' '}
                      {target.name} ({Math.max(1, combat.committedTroops)} enemy vanguard occupying).
                    </span>
                  </div>
                )}

                {combat.step === 'REPELLED' && combat.isPlayerAttacking && (
                  <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-700/60 text-sm text-rose-200 flex items-center gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>
                      <strong>Assault Repelled!</strong> {target.name} holds firm with{' '}
                      {combat.defenderTroops} garrison remaining.
                    </span>
                  </div>
                )}

                {combat.step === 'REPELLED' && combat.isPlayerDefending && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/45 border border-amber-500/60 text-sm text-amber-100 flex items-center gap-2.5">
                    <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>
                      <strong>Garrison Holds!</strong> The assault breaks against your line at{' '}
                      {target.name} ({combat.defenderTroops} garrison standing).
                    </span>
                  </div>
                )}

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {combat.step === 'RESULT' && combat.isPlayerAttacking && (
                    <>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onRetreatOrClose}
                          className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-300 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Retreat {gamepadConnected ? '[B]' : '[Esc]'}
                        </button>
                        <button
                          type="button"
                          onClick={onChangeStanceNextRound}
                          className="min-h-[44px] px-3.5 py-2 text-sm font-medium text-slate-200 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Change Stance [1-3]
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onBlitz}
                          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-amber-200 bg-amber-950/75 hover:bg-amber-900/85 border border-amber-700/80 rounded-lg transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Blitz [B]
                        </button>
                        <button
                          type="button"
                          onClick={onRollRound}
                          className="min-h-[44px] px-5 py-2 text-sm font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Roll Again {gamepadConnected ? '[A]' : '[Space]'}
                        </button>
                      </div>
                    </>
                  )}

                  {combat.step === 'RESULT' && combat.isPlayerDefending && (
                    <div className="w-full flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={onChangeStanceNextRound}
                        className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-200 btn-forged-slate border border-stone-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Pick Defense Stance [1-3]
                      </button>
                      <button
                        type="button"
                        onClick={onRollRound}
                        className="min-h-[44px] px-5 py-2 text-sm font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Defend Next Volley {gamepadConnected ? '[A]' : '[Space]'}
                      </button>
                    </div>
                  )}

                  {(combat.step === 'CONQUERED' || combat.step === 'REPELLED') && (
                    <div className="w-full flex justify-end">
                      <button
                        type="button"
                        onClick={onRetreatOrClose}
                        className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-stone-950 btn-forged-gold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Continue {gamepadConnected ? '[A]' : '[Space]'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
