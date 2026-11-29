/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
export type FactionId = 'torag' | 'kazgar';
export type OwnerId = FactionId | 'neutral';

export type RegionId =
  | 'southern_ridge'
  | 'central_waste'
  | 'northern_caldera'
  | 'western_coast';

export type AIPersonaId = 'stonehand' | 'vael' | 'grimslam' | 'milicent';

export type DifficultyId = 'greenhorn' | 'standard' | 'iron_ledger';

export type AISpeedId = '1x' | '2x' | 'fast';

export type ScreenMode = 'TITLE' | 'PLAYING';

export type TurnPhase =
  | 'CRISIS'
  | 'DEPLOY'
  | 'ATTACK'
  | 'FORTIFY'
  | 'AI_TURN'
  | 'GAME_OVER';

export type StanceId = 'HEAVY_PRESS' | 'LEDGER_BREAD' | 'CONDUIT_SURGE';

export interface RegionInfo {
  id: RegionId;
  name: string;
  bonusTroops: number;
  tintFill: string;
  tintStroke: string;
  labelX: number;
  labelY: number;
  polygonPoints: string;
}

export interface TerritoryState {
  id: string;
  name: string;
  shortName: string;
  region: RegionId;
  x: number;
  y: number;
  owner: OwnerId;
  troops: number;
  stability: number;
  isCitadel: boolean;
  isWorldEngine: boolean;
  engineTitle?: string;
  isHavenOrFarmland: boolean;
  hasHonestMark: boolean;
  isUnderground: boolean;
  highTithe: boolean;
  conscriptedThisTurn: boolean;
  roads: string[];
  tunnels: string[];
  loreNote: string;
}

export interface AIPersona {
  id: AIPersonaId;
  faction: FactionId;
  name: string;
  title: string;
  summary: string;
  stanceWeights: Record<StanceId, number>;
}

export interface DieResult {
  sides: 6 | 8;
  value: number;
  exploded?: boolean;
  explosionRolls?: number[];
  burnoutPenalty?: boolean;
  source: 'base' | 'living_arch' | 'conduit_surge';
}

export interface DiceComparison {
  index: number;
  attackValue: number;
  defenseValue: number;
  winner: 'attacker' | 'defender';
  wasTie: boolean;
  tieBrokenByHeavyPress: boolean;
}

export interface CombatRoundLog {
  roundNumber: number;
  attackerStance: StanceId;
  defenderStance: StanceId;
  rpsWinner: 'attacker' | 'defender' | 'tie';
  rpsSummary: string;
  attackerDice: DieResult[];
  defenderDice: DieResult[];
  comparisons: DiceComparison[];
  attackerLosses: number;
  defenderLosses: number;
  groundedByLivingArch: boolean;
  convertedTroopTo?: 'attacker' | 'defender';
}

export interface CombatState {
  isOpen: boolean;
  attackerFaction: FactionId;
  defenderFaction: OwnerId;
  isPlayerAttacking: boolean;
  isPlayerDefending: boolean;
  sourceId: string;
  targetId: string;
  committedTroops: number;
  defenderTroops: number;
  step: 'COMMIT' | 'STANCE' | 'RESULT' | 'CONQUERED' | 'REPELLED';
  selectedStance: StanceId | null;
  livingArchGroundedUsed: boolean;
  extraCaloricCostPaid: boolean;
  caloricBurnoutActive: boolean;
  lastRound: CombatRoundLog | null;
  roundCount: number;
}

export interface CrisisItem {
  territoryId: string;
  name: string;
  reason: string;
  potentialLoss: number;
  braced: boolean;
}

export interface GraniteShearState {
  isOpen: boolean;
  turn: number;
  seasonName: string;
  items: CrisisItem[];
}

export interface ChronicleEntry {
  id: string;
  turn: number;
  actor: OwnerId | 'tor_world';
  message: string;
  kind: 'info' | 'combat' | 'crisis' | 'decree' | 'strike';
}

export interface SovereignScoreBreakdown {
  faction: FactionId;
  territoriesCount: number;
  territoriesPoints: number;
  enginesCount: number;
  enginesPoints: number;
  highStabilityCount: number;
  highStabilityPoints: number;
  totalScore: number;
}

export interface VictoryState {
  winner: FactionId;
  reason: 'SOVEREIGN_DOMINION' | 'SEASON_12_WEIGHT' | 'ELIMINATION';
  headline: string;
  subheadline: string;
  toragScore: SovereignScoreBreakdown;
  kazgarScore: SovereignScoreBreakdown;
}
