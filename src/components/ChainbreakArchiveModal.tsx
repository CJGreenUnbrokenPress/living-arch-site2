/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandConfig';
import { AI_PERSONAS } from '../data/mapData';
import { AIPersonaId } from '../types/game';
import {
  ArchiveChronicle,
  ArchiveProgressState,
  computeUnlockedChronicleCount,
  getSealCodeForTier,
} from '../utils/archiveVault';
import { UnbrokenPressLogo } from './UnbrokenPressLogo';

interface ChainbreakArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  chronicles: ArchiveChronicle[];
  progress: ArchiveProgressState;
  onRestoreSealCode: (code: string) => Promise<{ success: boolean; tier: number | null }>;
}

const COMMANDER_ORDER: AIPersonaId[] = ['stonehand', 'vael', 'grimslam', 'milicent'];

export const ChainbreakArchiveModal: React.FC<ChainbreakArchiveModalProps> = ({
  isOpen,
  onClose,
  chronicles,
  progress,
  onRestoreSealCode,
}) => {
  const [copiedSeal, setCopiedSeal] = useState<boolean>(false);
  const [restoreOpen, setRestoreOpen] = useState<boolean>(false);
  const [restoreInput, setRestoreInput] = useState<string>('');
  const [restoreMessage, setRestoreMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [expandedExcerpts, setExpandedExcerpts] = useState<Record<number, boolean>>({});

  if (!isOpen) return null;

  const unlockedCount = computeUnlockedChronicleCount(progress);
  const currentSealCode = getSealCodeForTier(unlockedCount, progress);

  const handleCopySeal = async () => {
    if (!currentSealCode) return;
    try {
      await navigator.clipboard.writeText(currentSealCode);
      setCopiedSeal(true);
      window.setTimeout(() => setCopiedSeal(false), 2000);
    } catch {
      setCopiedSeal(false);
    }
  };

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await onRestoreSealCode(restoreInput);
    if (res.success && res.tier) {
      setRestoreMessage({
        ok: true,
        text: `Backup Seal verified! Unsealed through Chronicle Tier ${res.tier}/7.`,
      });
      setRestoreInput('');
    } else {
      setRestoreMessage({
        ok: false,
        text: 'Unrecognized Seal Code. Check all four words & digits (e.g. WORD-WORD-WORD-00).',
      });
    }
  };

  const toggleExcerpt = (id: number) => {
    setExpandedExcerpts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Chainbreak Archive Prequel Vault"
    >
      <div className="w-full max-w-4xl bg-[#16181d] border border-stone-700 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90dvh]">
        {/* Vault Header */}
        <div className="px-5 sm:px-7 py-5 bg-[#111317] border-b border-stone-800 flex items-start justify-between gap-4 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <UnbrokenPressLogo variant="full" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#e5c158] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Chainbreak™ Prequel Vault
                </span>
                <span aria-hidden="true" className="text-stone-600">
                  ·
                </span>
                <span className="font-mono tabular-nums text-amber-200">
                  {unlockedCount}/7 Chronicles Unsealed
                </span>
                <span aria-hidden="true" className="text-stone-600">
                  ·
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {progress.campaignWins} {progress.campaignWins === 1 ? 'Victory' : 'Victories'}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-50">
                The Chainbreak Archive
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Every completed Campaign Victory unseals the next standalone prequel chronicle in{' '}
                <em>The Unbroken Mark™</em> universe. Win at least once with both Covenants (Torag
                &amp; Kazgar) to claim <strong>+1 Bonus Vault Key</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
            aria-label="Close Chainbreak Archive"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Archive Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Commander Seals & Backup Passphrase Strip */}
          <div className="p-4 rounded-xl bg-[#111317] border border-stone-800 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Defeated Rival Commander Gold Seals */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-300">
                  Rival Commander Seals &amp; Dual-Covenant Mastery
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                  {COMMANDER_ORDER.map((cId) => {
                    const defeated = progress.defeatedCommanders.includes(cId);
                    const p = AI_PERSONAS[cId];
                    return (
                      <span
                        key={cId}
                        className={`inline-flex items-center gap-1 ${
                          defeated ? 'text-[#e5c158] font-semibold' : 'text-slate-500'
                        }`}
                        title={p.title}
                      >
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        <span>{p.name.replace('Councilman ', '').replace('Master Mason ', '').replace('Sapper-Captain ', '')}</span>
                      </span>
                    );
                  })}
                  <span aria-hidden="true" className="text-stone-700">
                    |
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      progress.dualCovenantBonusClaimed
                        ? 'text-emerald-400 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Dual-Covenant Key:{' '}
                      {progress.dualCovenantBonusClaimed
                        ? 'Claimed (+1 Key)'
                        : `Torag ${progress.victoriousCovenants.includes('torag') ? '✓' : '○'} / Kazgar ${progress.victoriousCovenants.includes('kazgar') ? '✓' : '○'}`}
                    </span>
                  </span>
                </div>
              </div>

              {/* Backup Seal Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {currentSealCode ? (
                  <div className="flex items-center gap-2 bg-[#1a1d24] border border-stone-700 rounded-lg px-3 py-1.5">
                    <span className="text-[11px] text-slate-400">Backup Seal:</span>
                    <code className="font-mono text-xs font-bold text-[#e5c158] tracking-wide">
                      {currentSealCode}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopySeal}
                      className="px-2 py-1 text-xs font-medium text-slate-200 hover:text-white bg-stone-800 hover:bg-stone-700 rounded transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedSeal ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Backup Seal</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : unlockedCount >= 1 ? (
                  <span className="text-xs font-mono text-amber-200/90 bg-[#1a1d24] border border-stone-700 rounded-lg px-3 py-1.5">
                    Chronicle Tier {unlockedCount}/7 Active (Saved Locally)
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Win 1 Campaign to mint your first Backup Seal
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setRestoreOpen((v) => !v);
                    setRestoreMessage(null);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#1a1d24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                >
                  <span>Restore Seal Code</span>
                  {restoreOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Collapsible Restore Seal Input */}
            {restoreOpen && (
              <form
                onSubmit={handleRestoreSubmit}
                className="pt-3 border-t border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <input
                  type="text"
                  value={restoreInput}
                  onChange={(e) => setRestoreInput(e.target.value)}
                  placeholder="Enter 4-word Backup Seal (e.g. WORD-WORD-WORD-00)"
                  aria-label="Restore Backup Seal Code"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-[#181b22] border border-stone-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#d97706]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Verify &amp; Restore Seal
                </button>
                {restoreMessage && (
                  <p
                    className={`text-xs ${
                      restoreMessage.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {restoreMessage.text}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* 7 Canon Chronicles List */}
          <div className="space-y-4">
            {chronicles.map((item) => {
              const isUnlocked = unlockedCount >= item.id;
              const isLive = item.status === 'live';
              const excerptOpen = Boolean(expandedExcerpts[item.id]);

              return (
                <article
                  key={item.id}
                  className={`p-5 rounded-xl border transition-colors space-y-3 ${
                    !isUnlocked
                      ? 'bg-[#121418] border-stone-800/80 opacity-85'
                      : isLive
                        ? 'bg-[#1c1a15] border-[#e5c158]/60'
                        : 'bg-[#171a21] border-amber-700/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="font-mono font-semibold text-slate-400">
                          Chronicle {item.romanNumeral}
                        </span>
                        <span aria-hidden="true" className="text-stone-600">
                          ·
                        </span>
                        <span className="text-amber-300/90 font-medium">{item.subtitle}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-100">
                        {item.title}
                      </h3>
                    </div>

                    {/* Clean Status Stamp */}
                    <div className="shrink-0">
                      {!isUnlocked ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
                          <Lock className="w-3.5 h-3.5 text-slate-500" />
                          LOCKED — Win Campaign #{item.id} to Unseal
                        </span>
                      ) : isLive ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#e5c158]">
                          <Unlock className="w-3.5 h-3.5" />
                          UNSEALED · FREE EBOOK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-300">
                          <Award className="w-3.5 h-3.5" />
                          FOUNDER&apos;S SEAL EARNED · IN PRODUCTION
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">{item.teaser}</p>

                  {/* Unlocked Actions: Live BookFunnel Download OR Queued Classified Excerpt + Links */}
                  {isUnlocked && isLive && item.downloadUrl && (
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <a
                        href={item.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-xs sm:text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Claim Free Book on BookFunnel ↗</span>
                      </a>
                    </div>
                  )}

                  {isUnlocked && !isLive && (
                    <div className="pt-1 space-y-3">
                      {item.classifiedExcerpt && (
                        <div className="rounded-lg bg-[#111318] border border-stone-800 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleExcerpt(item.id)}
                            className="w-full px-4 py-2.5 text-left text-xs font-semibold text-amber-200 hover:bg-stone-800/50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span>
                              Classified Archive Excerpt — {item.title} (Founder&apos;s Preview)
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap shrink-0">
                              <span>{excerptOpen ? 'Collapse' : 'Read Excerpt'}</span>
                              {excerptOpen ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </span>
                          </button>

                          {excerptOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-stone-800/90 text-xs sm:text-sm text-amber-50/90 leading-relaxed font-serif italic">
                              {item.classifiedExcerpt}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={BRAND_CONFIG.links.facebookCommunityUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 text-xs font-semibold text-slate-100 bg-[#232732] hover:bg-stone-700 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                        >
                          <span>Get Release Alerts on Facebook ↗</span>
                        </a>
                        <a
                          href={BRAND_CONFIG.links.omnibusUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 text-xs font-semibold text-amber-200 bg-amber-950/50 hover:bg-amber-900/60 border border-amber-700/60 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                        >
                          <span>Continue the Saga in The Living Arch (Books 1–3) ↗</span>
                        </a>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Zone 1 Story Gateway & Zone 2 Crew Community Footer Card */}
          <div className="p-5 rounded-xl bg-[#111317] border border-stone-800 space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-slate-100">
                Enter the Ten-Book Saga of The Unbroken Mark™
              </h3>
              <p className="text-xs text-slate-400">
                Follow Milicent, Grimslam, Izzy, Brom, and Grok beyond the war-table across CJ
                Green&apos;s epic dark-fantasy series.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <a
                href={BRAND_CONFIG.links.omnibusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>{BRAND_CONFIG.links.omnibusLabel}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300 pt-1 border-t border-stone-800/80">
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
              <span aria-hidden="true" className="text-stone-700">
                ·
              </span>
              <a
                href={BRAND_CONFIG.links.facebookCommunityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 underline decoration-amber-700/60 underline-offset-4 whitespace-nowrap shrink-0"
              >
                {BRAND_CONFIG.links.facebookCommunityLabel} ↗
              </a>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-7 py-3.5 bg-[#111317] border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-slate-500 text-center sm:text-left">
            {BRAND_CONFIG.copyrightNotice}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs sm:text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Close Vault
          </button>
        </div>
      </div>
    </div>
  );
};
