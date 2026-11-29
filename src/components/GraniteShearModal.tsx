/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { FactionId, GraniteShearState } from '../types/game';

interface GraniteShearModalProps {
  crisis: GraniteShearState;
  playerFaction: FactionId;
  playerResources: number;
  gamepadConnected: boolean;
  onToggleBrace: (territoryId: string) => void;
  onBraceAllAffordable: () => void;
  onConfirmCrisis: () => void;
}

export const GraniteShearModal: React.FC<GraniteShearModalProps> = ({
  crisis,
  playerFaction,
  playerResources,
  gamepadConnected,
  onToggleBrace,
  onBraceAllAffordable,
  onConfirmCrisis,
}) => {
  if (!crisis.isOpen) return null;

  const resourceName = playerFaction === 'torag' ? 'Silver' : 'Caloric Rations';
  const bracedCount = crisis.items.filter((i) => i.braced).length;
  const totalCost = bracedCount * 3;
  const remaining = playerResources - totalCost;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Granite Shear Crisis"
    >
      <div className="w-full max-w-xl bg-[#18181d] border border-amber-700/70 rounded-2xl shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#141417] border-b border-stone-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                Season {crisis.turn} Granite Shear Crisis
              </h2>
              <p className="text-xs text-slate-400">{crisis.seasonName} · Tectonic Fault Shift</p>
            </div>
          </div>

          <div className="text-right font-mono text-xs tabular-nums text-amber-300 shrink-0">
            {remaining} / {playerResources} {resourceName}
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Seismic shear waves grind across the Tor! Unbraced subterranean shafts and provinces
            below <span className="font-mono">50</span> Stability lose{' '}
            <span className="font-mono">1–2</span> garrison troops unless you spend{' '}
            <strong className="text-amber-300">3 {resourceName}</strong> per province to{' '}
            <em>Hold the Ceiling</em>.
          </p>

          {crisis.items.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/60 text-sm text-emerald-200 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                Every province under your covenant is braced by Citadels, Living Arches, or high
                Stability! Zero casualties suffered.
              </span>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {crisis.items.map((item) => {
                const canAffordMore = remaining >= 3;
                return (
                  <div
                    key={item.territoryId}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                      item.braced
                        ? 'bg-emerald-950/25 border-emerald-700/70'
                        : 'bg-[#141417] border-stone-800'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{item.name}</p>
                      <p className="text-xs text-slate-400">
                        {item.reason} · Unbraced Penalty:{' '}
                        <span className="text-rose-400 font-mono">
                          -{item.potentialLoss} Troop{item.potentialLoss > 1 ? 's' : ''}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!item.braced && !canAffordMore}
                      onClick={() => onToggleBrace(item.territoryId)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        item.braced
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : canAffordMore
                            ? 'bg-[#26262d] text-amber-300 hover:bg-stone-700 border border-amber-700/60'
                            : 'bg-[#1c1c21] text-slate-500 border border-stone-800 cursor-not-allowed'
                      }`}
                    >
                      {item.braced ? 'Ceiling Braced (-3)' : 'Hold Ceiling (3)'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-800">
            {crisis.items.length > 0 && remaining >= 3 ? (
              <button
                type="button"
                onClick={onBraceAllAffordable}
                className="px-4 py-2 text-xs font-medium text-amber-200 bg-[#26262d] hover:bg-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Brace All Affordable
              </button>
            ) : (
              <span className="text-xs text-slate-400">
                Cost Committed: <span className="font-mono tabular-nums">{totalCost}</span>{' '}
                {resourceName}
              </span>
            )}

            <button
              type="button"
              onClick={onConfirmCrisis}
              className="px-6 py-2.5 text-sm font-semibold text-stone-950 bg-[#d97706] hover:bg-amber-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Resolve Shear {gamepadConnected ? '[A]' : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
