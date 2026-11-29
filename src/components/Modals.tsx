/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Crown,
  ExternalLink,
  Gamepad2,
  KeyRound,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandConfig';
import { VictoryState } from '../types/game';
import { DEFAULT_ARCHIVE_CHRONICLES, VictoryUnlockReport } from '../utils/archiveVault';
import { KeystoneEmblem, LivingArchEmblem } from './FactionEmblems';
import { UnbrokenPressLogo } from './UnbrokenPressLogo';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayTurn1Coach: () => void;
}

export const TheologyCodexModal: React.FC<CodexModalProps> = ({
  isOpen,
  onClose,
  onReplayTurn1Coach,
}) => {
  const [tab, setTab] = useState<
    'saga' | 'covenants' | 'combat' | 'world' | 'controls' | 'credits'
  >('covenants');
  const [coachReplayedMsg, setCoachReplayedMsg] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleReplayCoach = () => {
    onReplayTurn1Coach();
    setCoachReplayedMsg(true);
    window.setTimeout(() => setCoachReplayedMsg(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="How to Play and Theology Codex"
    >
      <div className="w-full max-w-2xl bg-[#18181d] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#141417] border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#d97706]" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              How to Play &amp; Theology Codex
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-stone-800 cursor-pointer"
            aria-label="Close Codex"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="px-6 pt-4">
          <div className="flex items-center gap-1 p-1 bg-[#141417] border border-stone-800 rounded-lg overflow-x-auto">
            {[
              { id: 'covenants', label: 'Factions' },
              { id: 'combat', label: 'RPS & Dice' },
              { id: 'world', label: 'Engines' },
              { id: 'controls', label: 'Controls' },
              { id: 'saga', label: 'World & Saga' },
              { id: 'credits', label: 'Credits & Books' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#d97706] text-stone-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-300 leading-relaxed max-h-[65vh] overflow-y-auto">
          {tab === 'saga' && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#141417] border border-stone-800 space-y-3">
                <p className="font-display text-base font-bold text-[#e5c158] italic">
                  &ldquo;{BRAND_CONFIG.sagaHeadlineCreed}&rdquo;
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {BRAND_CONFIG.sagaBodyCopy}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-100">
                    Season 1 Interactive Commander Guide
                  </p>
                  <p className="text-xs text-slate-400">
                    Re-enable the 3-step Turn-1 spotlight coach above the Command Panel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReplayCoach}
                  className="px-3.5 py-2 text-xs font-semibold text-amber-200 bg-[#23232b] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{coachReplayedMsg ? 'Guide Re-Enabled!' : 'Replay Turn-1 Guide'}</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'covenants' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-2">
                <div className="flex items-center gap-2.5">
                  <KeystoneEmblem className="w-6 h-6" />
                  <h3 className="font-display font-bold text-[#eab308]">
                    The Path of the Keystone (Torag)
                  </h3>
                </div>
                <p>
                  Gains <strong>+2 Silver</strong> per taxed province (+3 at Starview) and{' '}
                  <strong>+3 Silver</strong> per World Engine. Fortified Citadels roll{' '}
                  <span className="font-mono">d8</span> Defense Dice and can spend 3 Silver in
                  Deploy Phase to conscript <strong>+2 Debt-Levies</strong>.
                </p>
                <p className="text-amber-300 text-xs">
                  Hollow Footing: Taxed provinces lose 20 Stability/turn (toggle Tithe Moratorium in
                  Deploy Phase to recover +10 Stability). At &le; 20 Stability, a Worker Strike
                  halves the garrison and flips the province!
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-2">
                <div className="flex items-center gap-2.5">
                  <LivingArchEmblem className="w-6 h-6" />
                  <h3 className="font-display font-bold text-[#ef4444]">
                    The Path of the Living Arch (Kazgar)
                  </h3>
                </div>
                <p>
                  Gains <strong>+3 Caloric Rations</strong> per Haven/Farmland and{' '}
                  <strong>+2 Rations</strong> per Honest Mark Charter. Any Kazgar node linked to 2+
                  friendly Kazgar nodes with Stability &ge; 60 forms a <strong>Living Arch</strong>:
                  +1 bonus <span className="font-mono">d6</span> on defense (max 3 dice) and grounds
                  1 casualty per battle harmlessly!
                </p>
                <p className="text-amber-300 text-xs">
                  Thermodynamic Caloric Debt: Launching more than 1 attack from the same connected
                  crew chain in a turn costs 2 Rations per extra attack. At 0 Rations, attackers
                  suffer Caloric Burnout (-1 to attack dice).
                </p>
              </div>
            </div>
          )}

          {tab === 'combat' && (
            <div className="space-y-3">
              <p>
                Every clash combines a secret <strong>Doctrinal Stance (Rock-Paper-Scissors)</strong>{' '}
                with sorted <strong>Risk-style Dice Comparisons</strong>:
              </p>
              <div className="space-y-2.5">
                <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800">
                  <strong className="text-slate-100">1. Heavy Press</strong>{' '}
                  <span className="text-sky-300 text-xs">(Beats Ledger &amp; Bread)</span>
                  <p className="text-xs text-slate-300 mt-1">
                    Winner wins all tied dice comparisons! (Normally Defender wins ties; Attacker
                    winning RPS with Heavy Press flips all ties in Attacker&apos;s favor.)
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800">
                  <strong className="text-slate-100">2. Ledger &amp; Bread</strong>{' '}
                  <span className="text-sky-300 text-xs">(Beats Conduit Surge)</span>
                  <p className="text-xs text-slate-300 mt-1">
                    Winner converts 1 enemy die into +1 friendly troop before rolling (minimum 1
                    enemy die kept).
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800">
                  <strong className="text-slate-100">3. Conduit Surge</strong>{' '}
                  <span className="text-sky-300 text-xs">(Beats Heavy Press · Costs 2)</span>
                  <p className="text-xs text-slate-300 mt-1">
                    Costs 2 Silver or 2 Caloric Rations. Adds +1 exploding{' '}
                    <span className="font-mono">d8!</span> die (rolling an 8 immediately rolls and
                    adds a bonus d8!).
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'world' && (
            <div className="space-y-3">
              <p>
                <strong>Instant Victory:</strong> Control at least{' '}
                <strong>2 of the 3 World Engines</strong> (<em>Heart of the Mountain</em>,{' '}
                <em>Thunder&apos;s Anvil</em>, <em>The Sunken Needle</em>) AND{' '}
                <strong>11+ stable territories</strong> (Stability &ge; 40).
              </p>
              <p>
                <strong>Season 12 Sovereign Weight Score:</strong> If Turn 12 ends without an
                instant victory, stewardship goes to the highest Sovereign Weight:{' '}
                <span className="font-mono text-amber-300">
                  (Territories &times; 2) + (World Engines &times; 5) + (Provinces with Stability
                  &ge; 70)
                </span>
                .
              </p>
              <p>
                <strong>Subterranean Deep-Seam Tunnels:</strong> Glowing dashed cyan/amber lines
                connect distant underground nodes directly for deployments, offensives, Living
                Arches, and fortifications.
              </p>
              <p>
                <strong>Granite Shear Crises (Turns 4, 8 &amp; 12):</strong> Unbraced underground or
                low-stability (&lt;50) provinces lose 1–2 troops unless you spend 3 Silver/Rations
                to <em>Hold the Ceiling</em>.
              </p>
            </div>
          )}

          {tab === 'controls' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-1">
                <p className="font-semibold text-slate-100">Laptop (Mouse &amp; Keyboard)</p>
                <p className="text-xs text-slate-300">
                  Click nodes to deploy, attack, or fortify. Inside Combat, press{' '}
                  <span className="font-mono">1 / 2 / 3</span> for RPS stances,{' '}
                  <span className="font-mono">Space</span> to lock/roll/continue,{' '}
                  <span className="font-mono">B</span> to Blitz,{' '}
                  <span className="font-mono">E</span> to advance phase, and{' '}
                  <span className="font-mono">Backspace</span> to Go Back before combat.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-1">
                <p className="font-semibold text-slate-100">Mobile Phone (Touch)</p>
                <p className="text-xs text-slate-300">
                  Tap 48px+ territory targets, use top-right zoom controls to pan across shafts, and
                  expand or collapse the bottom Command Drawer anytime.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#141417] border border-stone-800 space-y-1">
                <p className="font-semibold text-slate-100 inline-flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-amber-400" />
                  Gamepad Controller (HTML5 Gamepad API)
                </p>
                <p className="text-xs text-slate-300">
                  Left Stick / D-Pad moves the directional reticle;{' '}
                  <span className="font-mono">A</span> selects/confirms/rolls;{' '}
                  <span className="font-mono">B</span> cancels/retreats;{' '}
                  <span className="font-mono">LB / RB</span> adjusts troops;{' '}
                  <span className="font-mono">X / Y / RB</span> locks RPS stances;{' '}
                  <span className="font-mono">Start</span> advances phase.
                </p>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleReplayCoach}
                  className="px-3.5 py-2 text-xs font-semibold text-amber-200 bg-[#141417] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{coachReplayedMsg ? 'Turn-1 Guide Active!' : 'Replay Turn-1 Guide'}</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'credits' && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#141417] border border-stone-800 flex flex-col sm:flex-row items-center gap-5">
                <UnbrokenPressLogo variant="full" />
                <div className="space-y-1.5 text-center sm:text-left">
                  <h3 className="font-display text-base font-bold text-slate-100">
                    Created by Cameron &ldquo;CJ&rdquo; Green · Unbroken Press LLC
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Official strategy companion to <em>THE UNBROKEN MARK™</em> ten-book epic fantasy
                    saga. Win campaigns to unseal free standalone prequel novellas in the Chainbreak
                    Archive.
                  </p>
                </div>
              </div>

              {/* Zone 1: Story Gateway */}
              <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-3">
                <p className="text-xs font-semibold text-[#e5c158]">
                  Read the Books Behind the War
                </p>
                <a
                  href={BRAND_CONFIG.links.omnibusUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>{BRAND_CONFIG.links.omnibusLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-300 pt-1">
                  <a
                    href={BRAND_CONFIG.links.book1EnglishUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-300 underline decoration-stone-600 underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Book 1: Unbroken, Uncrowned (English) ↗
                  </a>
                  <span aria-hidden="true" className="text-stone-700">
                    ·
                  </span>
                  <a
                    href={BRAND_CONFIG.links.book1SpanishUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-300 underline decoration-stone-600 underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Libro 1: Inquebrantable, Sin Corona (Español) ↗
                  </a>
                  <span aria-hidden="true" className="text-stone-700">
                    ·
                  </span>
                  <a
                    href={BRAND_CONFIG.links.book2ChainbreakUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-300 underline decoration-stone-600 underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    Book 2: Chainbreak ↗
                  </a>
                </div>
              </div>

              {/* Zone 2 & Zone 3: Crew Community & Direct Indie Contact */}
              <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-2.5 text-xs">
                <p className="font-semibold text-slate-200">Community &amp; Direct Indie Contact</p>
                <div className="flex flex-col gap-2 text-slate-300">
                  <a
                    href={BRAND_CONFIG.links.facebookCommunityUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-300 hover:text-amber-200 underline decoration-amber-700/60 underline-offset-4"
                  >
                    {BRAND_CONFIG.links.facebookCommunityLabel} ↗
                  </a>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <a
                      href={BRAND_CONFIG.links.feedbackEmailUrl}
                      className="hover:text-white underline decoration-stone-600 underline-offset-4"
                    >
                      {BRAND_CONFIG.links.feedbackEmailLabel}
                    </a>
                    <span aria-hidden="true" className="text-stone-700">
                      ·
                    </span>
                    <a
                      href={BRAND_CONFIG.links.publisherWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white underline decoration-stone-600 underline-offset-4"
                    >
                      {BRAND_CONFIG.links.publisherWebsiteLabel} ↗
                    </a>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                {BRAND_CONFIG.copyrightNotice}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 bg-[#141417] border-t border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Close Codex
          </button>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  victory: VictoryState | null;
  playerFaction: 'torag' | 'kazgar';
  unlockReport: VictoryUnlockReport | null;
  unlockedChronicleCount: number;
  onOpenArchive: () => void;
  onPlayAgain: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  victory,
  playerFaction,
  unlockReport,
  unlockedChronicleCount,
  onOpenArchive,
  onPlayAgain,
}) => {
  if (!victory) return null;

  const playerWon = victory.winner === playerFaction;
  const newlyUnsealedBooks = (unlockReport?.newlyUnlockedIds ?? [])
    .map((id) => DEFAULT_ARCHIVE_CHRONICLES.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Campaign Conclusion"
    >
      <div className="w-full max-w-2xl bg-[#18181d] border border-amber-600/80 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col">
        <div className="p-6 text-center space-y-3 bg-[#141417] border-b border-stone-800 shrink-0">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-amber-500/10 border border-amber-500/30">
            {victory.winner === 'torag' ? (
              <KeystoneEmblem className="w-12 h-12" />
            ) : (
              <LivingArchEmblem className="w-12 h-12" />
            )}
          </div>
          <p className="text-xs font-semibold tracking-wide text-amber-400">
            {playerWon ? 'Campaign Victory' : 'Campaign Defeat'} ·{' '}
            {victory.reason === 'SOVEREIGN_DOMINION'
              ? 'World Engine Dominion'
              : victory.reason === 'ELIMINATION'
                ? 'Total Conquest'
                : 'Season 12 Sovereign Weight'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            {victory.headline}
          </h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">{victory.subheadline}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Automatic Chainbreak Archive Celebration Unlock Card when Player Wins */}
          {playerWon && (
            <div className="p-4 rounded-xl bg-[#1f1b13] border border-[#e5c158]/70 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#e5c158] inline-flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 shrink-0" />
                    <span>
                      {newlyUnsealedBooks.length > 0
                        ? `Chainbreak Archive Unsealed (${unlockedChronicleCount}/7)!`
                        : `Chainbreak Archive Mastery (${unlockedChronicleCount}/7 Unsealed)`}
                    </span>
                  </p>
                  {newlyUnsealedBooks.length > 0 ? (
                    <div className="space-y-1 text-xs sm:text-sm text-slate-200">
                      {newlyUnsealedBooks.map((book) =>
                        book ? (
                          <p key={book.id}>
                            Unsealed <strong>Chronicle {book.romanNumeral}: {book.title}</strong> (
                            {book.subtitle})
                          </p>
                        ) : null
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-300">
                      All 7 Canon Chronicles in the Chainbreak Archive are unsealed!
                    </p>
                  )}
                  {unlockReport?.dualCovenantBonusJustEarned && (
                    <p className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1 pt-0.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Dual-Covenant Mastery Achieved (Torag &amp; Kazgar): +1 Bonus Vault Key
                        Awarded!
                      </span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onOpenArchive}
                  className="px-3.5 py-2 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Open Vault ({unlockedChronicleCount}/7)</span>
                </button>
              </div>
            </div>
          )}

          {/* Sovereign Weight Breakdown Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-400">Sovereign Weight Breakdown</h3>
            <div className="overflow-x-auto rounded-xl border border-stone-800 bg-[#141417]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-stone-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Metric</th>
                    <th className="py-2.5 px-4 font-medium text-right text-[#eab308]">Torag</th>
                    <th className="py-2.5 px-4 font-medium text-right text-[#ef4444]">Kazgar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/80 font-mono tabular-nums text-slate-200">
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-300">Territories (&times;2)</td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.toragScore.territoriesCount} ({victory.toragScore.territoriesPoints}{' '}
                      pt)
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.kazgarScore.territoriesCount} (
                      {victory.kazgarScore.territoriesPoints} pt)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-300">
                      World Engines (&times;5)
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.toragScore.enginesCount} ({victory.toragScore.enginesPoints} pt)
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.kazgarScore.enginesCount} ({victory.kazgarScore.enginesPoints} pt)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans text-slate-300">
                      High Stability &ge;70 (&times;1)
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.toragScore.highStabilityCount} (
                      {victory.toragScore.highStabilityPoints} pt)
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {victory.kazgarScore.highStabilityCount} (
                      {victory.kazgarScore.highStabilityPoints} pt)
                    </td>
                  </tr>
                  <tr className="bg-[#1e1e25] font-bold text-base">
                    <td className="py-3 px-4 font-sans text-slate-100 inline-flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-400" />
                      Total Weight
                    </td>
                    <td className="py-3 px-4 text-right text-[#eab308]">
                      {victory.toragScore.totalScore}
                    </td>
                    <td className="py-3 px-4 text-right text-[#ef4444]">
                      {victory.kazgarScore.totalScore}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Zone 1: Story Gateway */}
          <div className="p-4 rounded-xl bg-[#141417] border border-stone-800 space-y-2.5">
            <a
              href={BRAND_CONFIG.links.omnibusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 bg-amber-950/55 hover:bg-amber-900/70 border border-amber-700/70 rounded-lg transition-colors inline-flex items-center justify-center gap-2 text-center"
            >
              <span>{BRAND_CONFIG.links.omnibusLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <a
                href={BRAND_CONFIG.links.book1EnglishUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-300 underline decoration-stone-700 underline-offset-4 whitespace-nowrap shrink-0"
              >
                Book 1: Unbroken, Uncrowned (English) ↗
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={BRAND_CONFIG.links.book1SpanishUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-300 underline decoration-stone-700 underline-offset-4 whitespace-nowrap shrink-0"
              >
                Libro 1: Inquebrantable, Sin Corona (Español) ↗
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={BRAND_CONFIG.links.book2ChainbreakUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-300 underline decoration-stone-700 underline-offset-4 whitespace-nowrap shrink-0"
              >
                Book 2: Chainbreak ↗
              </a>
            </div>
          </div>

          {/* Action Row & Legal Notice */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenArchive}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-[#e5c158] bg-[#141417] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Archive Vault ({unlockedChronicleCount}/7)</span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="px-6 py-2.5 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed text-center pt-2 border-t border-stone-800/80">
            {BRAND_CONFIG.copyrightNotice}
          </p>
        </div>
      </div>
    </div>
  );
};
