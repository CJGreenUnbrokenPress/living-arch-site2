/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import {
  AI_PERSONAS,
  MAX_TURNS,
  REGIONS,
  getConnectedFriendlyCluster,
  getNeighbors,
  isLivingArchNode,
} from '../data/mapData';
import {
  AIPersonaId,
  CombatRoundLog,
  CrisisItem,
  DiceComparison,
  DieResult,
  FactionId,
  OwnerId,
  RegionId,
  SovereignScoreBreakdown,
  StanceId,
  TerritoryState,
  VictoryState,
} from '../types/game';

export interface UpkeepReport {
  reinforcements: number;
  baseTroops: number;
  regionBonuses: Array<{ regionName: string; bonus: number }>;
  resourceDelta: number;
  newResources: number;
  strikes: Array<{ territoryId: string; name: string; flippedTo: OwnerId; lostTroops: number }>;
  updatedTerritories: Record<string, TerritoryState>;
}

export function getControlledRegions(
  faction: FactionId,
  territories: Record<string, TerritoryState>
): RegionId[] {
  const all = Object.values(territories);
  const controlled: RegionId[] = [];
  (Object.keys(REGIONS) as RegionId[]).forEach((rId) => {
    const inRegion = all.filter((t) => t.region === rId);
    if (inRegion.length > 0 && inRegion.every((t) => t.owner === faction)) {
      controlled.push(rId);
    }
  });
  return controlled;
}

export function triggerWorkerStrikeCheck(
  territory: TerritoryState,
  territories: Record<string, TerritoryState>
): {
  triggered: boolean;
  updated: TerritoryState;
  flippedTo: OwnerId;
  lostTroops: number;
} {
  if (territory.owner !== 'torag' || territory.stability > 20) {
    return {
      triggered: false,
      updated: territory,
      flippedTo: territory.owner,
      lostTroops: 0,
    };
  }

  const remainingTroops = Math.max(1, Math.floor(territory.troops / 2));
  const lostTroops = territory.troops - remainingTroops;

  const neighbors = getNeighbors(territory.id, territories);
  const adjacentKazgar = neighbors.some((nId) => territories[nId]?.owner === 'kazgar');
  const flippedTo: OwnerId = adjacentKazgar ? 'kazgar' : 'neutral';

  return {
    triggered: true,
    flippedTo,
    lostTroops,
    updated: {
      ...territory,
      owner: flippedTo,
      troops: remainingTroops,
      stability: flippedTo === 'kazgar' ? 60 : 50,
      isCitadel: false,
    },
  };
}

export function calculateFactionUpkeep(
  faction: FactionId,
  currentResources: number,
  territories: Record<string, TerritoryState>,
  isFirstTurnStart: boolean = false
): UpkeepReport {
  const nextTerritories: Record<string, TerritoryState> = {};
  Object.entries(territories).forEach(([id, t]) => {
    nextTerritories[id] = { ...t, conscriptedThisTurn: false };
  });

  const owned = Object.values(nextTerritories).filter((t) => t.owner === faction);
  const baseTroops = Math.max(3, Math.floor(owned.length / 3));
  const controlledRegionIds = getControlledRegions(faction, nextTerritories);
  const regionBonuses = controlledRegionIds.map((rId) => ({
    regionName: REGIONS[rId].name,
    bonus: REGIONS[rId].bonusTroops,
  }));
  const bonusSum = regionBonuses.reduce((acc, r) => acc + r.bonus, 0);
  const reinforcements = baseTroops + bonusSum;

  let resourceDelta = 0;
  const strikes: UpkeepReport['strikes'] = [];

  if (isFirstTurnStart) {
    // On Season 1 opening upkeep, players start with their 12 Silver/Rations intact without immediate tithe decay,
    // plus initial reinforcement pool to deploy.
    return {
      reinforcements,
      baseTroops,
      regionBonuses,
      resourceDelta: 0,
      newResources: currentResources,
      strikes: [],
      updatedTerritories: nextTerritories,
    };
  }

  if (faction === 'torag') {
    for (const t of owned) {
      let current = nextTerritories[t.id];
      if (current.isWorldEngine) {
        resourceDelta += 3;
        if (current.highTithe) {
          current = { ...current, stability: Math.max(0, current.stability - 15) };
        } else {
          current = { ...current, stability: Math.min(100, current.stability + 10) };
        }
      } else if (current.highTithe) {
        resourceDelta += current.id === 'starview' ? 3 : 2;
        current = { ...current, stability: Math.max(0, current.stability - 20) };
      } else {
        // Tithe Relief restores civic calm
        current = { ...current, stability: Math.min(100, current.stability + 10) };
      }

      const strike = triggerWorkerStrikeCheck(current, nextTerritories);
      nextTerritories[t.id] = strike.updated;
      if (strike.triggered) {
        strikes.push({
          territoryId: t.id,
          name: t.name,
          flippedTo: strike.flippedTo,
          lostTroops: strike.lostTroops,
        });
      }
    }
  } else {
    // Kazgar upkeep: +3 per Farmland/Haven, +2 per Honest Mark Charter, +2 per World Engine
    for (const t of owned) {
      let nodeGain = 0;
      if (t.isHavenOrFarmland) nodeGain += 3;
      if (t.hasHonestMark) nodeGain += 2;
      if (t.isWorldEngine) nodeGain += 2;
      if (!t.isHavenOrFarmland && !t.hasHonestMark && !t.isWorldEngine) {
        nodeGain += 1;
      }
      resourceDelta += nodeGain;

      const archActive = isLivingArchNode(t.id, nextTerritories);
      const stabilityGain = archActive ? 6 : 2;
      nextTerritories[t.id] = {
        ...t,
        stability: Math.min(100, t.stability + stabilityGain),
      };
    }
  }

  const newResources = Math.max(0, currentResources + resourceDelta);
  return {
    reinforcements,
    baseTroops,
    regionBonuses,
    resourceDelta,
    newResources,
    strikes,
    updatedTerritories: nextTerritories,
  };
}

export function buildGraniteShearItems(
  faction: FactionId,
  territories: Record<string, TerritoryState>
): CrisisItem[] {
  const items: CrisisItem[] = [];
  Object.values(territories).forEach((t) => {
    if (t.owner !== faction) return;
    const archBraced = faction === 'kazgar' && isLivingArchNode(t.id, territories);
    const citadelBraced = faction === 'torag' && t.isCitadel && t.stability >= 50;

    const vulnerableUnderground = t.isUnderground && !archBraced && !citadelBraced;
    const lowStability = t.stability < 50;

    if (vulnerableUnderground || lowStability) {
      const loss = lowStability && t.isUnderground ? 2 : 1;
      const reason =
        lowStability && vulnerableUnderground
          ? `Unbraced deep shaft & low Stability (${t.stability})`
          : vulnerableUnderground
            ? 'Unbraced subterranean seam'
            : `Fractured civic Stability (${t.stability} < 50)`;
      items.push({
        territoryId: t.id,
        name: t.name,
        reason,
        potentialLoss: loss,
        braced: false,
      });
    }
  });
  return items;
}

export function evaluateRps(
  attacker: StanceId,
  defender: StanceId
): { winner: 'attacker' | 'defender' | 'tie'; summary: string } {
  if (attacker === defender) {
    return {
      winner: 'tie',
      summary: 'Mirrored Doctrines — Standard Risk tie-rules hold (Defender wins ties).',
    };
  }
  if (attacker === 'HEAVY_PRESS' && defender === 'LEDGER_BREAD') {
    return {
      winner: 'attacker',
      summary: 'Heavy Press crushes Ledger & Bread — Attacker wins all tied dice!',
    };
  }
  if (defender === 'HEAVY_PRESS' && attacker === 'LEDGER_BREAD') {
    return {
      winner: 'defender',
      summary: 'Heavy Press crushes Ledger & Bread — Defender wins ties & bolsters lowest die +1!',
    };
  }
  if (attacker === 'LEDGER_BREAD' && defender === 'CONDUIT_SURGE') {
    return {
      winner: 'attacker',
      summary: 'Ledger & Bread counters Conduit Surge — 1 Defense die converted into +1 Attack troop!',
    };
  }
  if (defender === 'LEDGER_BREAD' && attacker === 'CONDUIT_SURGE') {
    return {
      winner: 'defender',
      summary: 'Ledger & Bread counters Conduit Surge — 1 Attack die converted into +1 Garrison troop!',
    };
  }
  if (attacker === 'CONDUIT_SURGE' && defender === 'HEAVY_PRESS') {
    return {
      winner: 'attacker',
      summary: 'Conduit Surge breaches Heavy Press — Exploding d8 unleashed!',
    };
  }
  return {
    winner: 'defender',
    summary: 'Conduit Surge shatters Heavy Press — Defender unleashes exploding d8!',
  };
}

function rollSingleDie(sides: 6 | 8, explode: boolean = false): {
  total: number;
  exploded: boolean;
  rolls: number[];
} {
  const first = Math.floor(Math.random() * sides) + 1;
  if (explode && first === sides) {
    const bonus = Math.floor(Math.random() * sides) + 1;
    return { total: first + bonus, exploded: true, rolls: [first, bonus] };
  }
  return { total: first, exploded: false, rolls: [first] };
}

export function resolveCombatExchange(params: {
  roundNumber: number;
  committedTroops: number;
  defenderTroops: number;
  attackerFaction: FactionId;
  defenderFaction: OwnerId;
  attackerStance: StanceId;
  defenderStance: StanceId;
  targetNode: TerritoryState;
  isTargetLivingArch: boolean;
  livingArchGroundedUsed: boolean;
  caloricBurnoutActive: boolean;
}): {
  nextCommittedTroops: number;
  nextDefenderTroops: number;
  nextGroundedUsed: boolean;
  log: CombatRoundLog;
} {
  let attTroops = params.committedTroops;
  let defTroops = params.defenderTroops;

  const rps = evaluateRps(params.attackerStance, params.defenderStance);

  // Base dice counts
  let attBaseCount = Math.min(3, attTroops);
  const defSides: 6 | 8 =
    params.defenderFaction === 'torag' && params.targetNode.isCitadel ? 8 : 6;
  let defBaseCount = Math.min(2, defTroops);
  let hasArchBonusDie = false;
  if (params.defenderFaction === 'kazgar' && params.isTargetLivingArch && defBaseCount < 3) {
    hasArchBonusDie = true;
  }

  let attHasSurgeDie = params.attackerStance === 'CONDUIT_SURGE';
  let defHasSurgeDie = params.defenderStance === 'CONDUIT_SURGE';
  let convertedTroopTo: 'attacker' | 'defender' | undefined;

  // Apply Ledger & Bread counter conversion before rolling
  if (rps.winner === 'attacker' && params.attackerStance === 'LEDGER_BREAD') {
    if (defHasSurgeDie) {
      defHasSurgeDie = false;
      attTroops += 1;
      attBaseCount = Math.min(3, attTroops);
      convertedTroopTo = 'attacker';
    } else if (hasArchBonusDie) {
      hasArchBonusDie = false;
      attTroops += 1;
      convertedTroopTo = 'attacker';
    } else if (defBaseCount > 1) {
      defBaseCount -= 1;
      attTroops += 1;
      convertedTroopTo = 'attacker';
    }
  } else if (rps.winner === 'defender' && params.defenderStance === 'LEDGER_BREAD') {
    if (attHasSurgeDie) {
      attHasSurgeDie = false;
      defTroops += 1;
      defBaseCount = Math.min(2, defTroops);
      convertedTroopTo = 'defender';
    } else if (attBaseCount > 1) {
      attBaseCount -= 1;
      defTroops += 1;
      defBaseCount = Math.min(2, defTroops);
      convertedTroopTo = 'defender';
    }
  }

  // Roll Attacker Dice
  const attackerDice: DieResult[] = [];
  for (let i = 0; i < attBaseCount; i++) {
    const r = rollSingleDie(6, false);
    const penalized = params.caloricBurnoutActive ? Math.max(1, r.total - 1) : r.total;
    attackerDice.push({
      sides: 6,
      value: penalized,
      burnoutPenalty: params.caloricBurnoutActive && penalized < r.total,
      source: 'base',
    });
  }
  if (attHasSurgeDie) {
    const surge = rollSingleDie(8, true);
    const penalized = params.caloricBurnoutActive ? Math.max(1, surge.total - 1) : surge.total;
    attackerDice.push({
      sides: 8,
      value: penalized,
      exploded: surge.exploded,
      explosionRolls: surge.rolls,
      burnoutPenalty: params.caloricBurnoutActive && penalized < surge.total,
      source: 'conduit_surge',
    });
  }

  // Roll Defender Dice
  const defenderDice: DieResult[] = [];
  for (let i = 0; i < defBaseCount; i++) {
    const r = rollSingleDie(defSides, false);
    defenderDice.push({
      sides: defSides,
      value: r.total,
      source: 'base',
    });
  }
  if (hasArchBonusDie) {
    const r = rollSingleDie(6, false);
    defenderDice.push({
      sides: 6,
      value: r.total,
      source: 'living_arch',
    });
  }
  if (defHasSurgeDie) {
    const surge = rollSingleDie(8, true);
    defenderDice.push({
      sides: 8,
      value: surge.total,
      exploded: surge.exploded,
      explosionRolls: surge.rolls,
      source: 'conduit_surge',
    });
  }

  // If Defender won with Heavy Press, bolster lowest defense die by +1 (up to die sides)
  if (rps.winner === 'defender' && params.defenderStance === 'HEAVY_PRESS' && defenderDice.length > 0) {
    let minIdx = 0;
    for (let i = 1; i < defenderDice.length; i++) {
      if (defenderDice[i].value < defenderDice[minIdx].value) minIdx = i;
    }
    defenderDice[minIdx] = {
      ...defenderDice[minIdx],
      value: Math.min(defenderDice[minIdx].sides, defenderDice[minIdx].value + 1),
    };
  }

  // Sort highest to lowest
  attackerDice.sort((a, b) => b.value - a.value);
  defenderDice.sort((a, b) => b.value - a.value);

  const pairCount = Math.min(attackerDice.length, defenderDice.length, 3);
  const attackerWinsTies =
    rps.winner === 'attacker' && params.attackerStance === 'HEAVY_PRESS';

  const comparisons: DiceComparison[] = [];
  let attackerLosses = 0;
  let defenderLosses = 0;

  for (let i = 0; i < pairCount; i++) {
    const aVal = attackerDice[i].value;
    const dVal = defenderDice[i].value;
    const wasTie = aVal === dVal;
    let winner: 'attacker' | 'defender';
    let tieBrokenByHeavyPress = false;

    if (aVal > dVal) {
      winner = 'attacker';
    } else if (dVal > aVal) {
      winner = 'defender';
    } else if (attackerWinsTies) {
      winner = 'attacker';
      tieBrokenByHeavyPress = true;
    } else {
      winner = 'defender';
    }

    if (winner === 'attacker') {
      defenderLosses += 1;
    } else {
      attackerLosses += 1;
    }

    comparisons.push({
      index: i,
      attackValue: aVal,
      defenseValue: dVal,
      winner,
      wasTie,
      tieBrokenByHeavyPress,
    });
  }

  // Cap losses by actual troop counts
  attackerLosses = Math.min(attTroops, attackerLosses);
  defenderLosses = Math.min(defTroops, defenderLosses);

  // Living Arch Conduit Grounding: grounds 1 defender casualty per battle harmlessly
  let groundedByLivingArch = false;
  let nextGroundedUsed = params.livingArchGroundedUsed;
  if (
    params.defenderFaction === 'kazgar' &&
    params.isTargetLivingArch &&
    !nextGroundedUsed &&
    defenderLosses > 0
  ) {
    defenderLosses -= 1;
    groundedByLivingArch = true;
    nextGroundedUsed = true;
  }

  const nextCommittedTroops = Math.max(0, attTroops - attackerLosses);
  const nextDefenderTroops = Math.max(0, defTroops - defenderLosses);

  return {
    nextCommittedTroops,
    nextDefenderTroops,
    nextGroundedUsed,
    log: {
      roundNumber: params.roundNumber,
      attackerStance: params.attackerStance,
      defenderStance: params.defenderStance,
      rpsWinner: rps.winner,
      rpsSummary: rps.summary,
      attackerDice,
      defenderDice,
      comparisons,
      attackerLosses,
      defenderLosses,
      groundedByLivingArch,
      convertedTroopTo,
    },
  };
}

export function calculateSovereignScore(
  faction: FactionId,
  territories: Record<string, TerritoryState>
): SovereignScoreBreakdown {
  const owned = Object.values(territories).filter((t) => t.owner === faction);
  const territoriesCount = owned.length;
  const enginesCount = owned.filter((t) => t.isWorldEngine).length;
  const highStabilityCount = owned.filter((t) => t.stability >= 70).length;

  const territoriesPoints = territoriesCount * 2;
  const enginesPoints = enginesCount * 5;
  const highStabilityPoints = highStabilityCount;

  return {
    faction,
    territoriesCount,
    territoriesPoints,
    enginesCount,
    enginesPoints,
    highStabilityCount,
    highStabilityPoints,
    totalScore: territoriesPoints + enginesPoints + highStabilityPoints,
  };
}

export function checkVictoryCondition(
  territories: Record<string, TerritoryState>,
  turn: number,
  isEndOfSeason12: boolean
): VictoryState | null {
  const toragScore = calculateSovereignScore('torag', territories);
  const kazgarScore = calculateSovereignScore('kazgar', territories);

  const toragStableCount = Object.values(territories).filter(
    (t) => t.owner === 'torag' && t.stability >= 40
  ).length;
  const kazgarStableCount = Object.values(territories).filter(
    (t) => t.owner === 'kazgar' && t.stability >= 40
  ).length;

  // Elimination check
  if (toragScore.territoriesCount === 0) {
    return {
      winner: 'kazgar',
      reason: 'ELIMINATION',
      headline: 'The Living Arch Stands Unbroken',
      subheadline: 'Every High Council bastion has fallen or joined the Free Crews.',
      toragScore,
      kazgarScore,
    };
  }
  if (kazgarScore.territoriesCount === 0) {
    return {
      winner: 'torag',
      reason: 'ELIMINATION',
      headline: 'The Keystone Seals the Tor',
      subheadline: 'Every Free Crew charter has been brought beneath the High Council ledger.',
      toragScore,
      kazgarScore,
    };
  }

  // Instant Sovereign Dominion: >= 2 World Engines AND >= 11 territories with Stability >= 40
  if (toragScore.enginesCount >= 2 && toragStableCount >= 11) {
    return {
      winner: 'torag',
      reason: 'SOVEREIGN_DOMINION',
      headline: 'Covenant of the Heavy Keystone',
      subheadline: `In Season ${turn}, Torag locked ${toragScore.enginesCount} World Engines and ${toragStableCount} stable provinces under sacred authority.`,
      toragScore,
      kazgarScore,
    };
  }

  if (kazgarScore.enginesCount >= 2 && kazgarStableCount >= 11) {
    return {
      winner: 'kazgar',
      reason: 'SOVEREIGN_DOMINION',
      headline: 'Triumph of the Living Arch',
      subheadline: `In Season ${turn}, Kazgar grounded ${kazgarScore.enginesCount} World Engines across ${kazgarStableCount} free, stable crew provinces.`,
      toragScore,
      kazgarScore,
    };
  }

  if (isEndOfSeason12 && turn >= MAX_TURNS) {
    let winner: FactionId = 'torag';
    if (kazgarScore.totalScore > toragScore.totalScore) {
      winner = 'kazgar';
    } else if (kazgarScore.totalScore === toragScore.totalScore) {
      const toragTroops = Object.values(territories)
        .filter((t) => t.owner === 'torag')
        .reduce((s, t) => s + t.troops, 0);
      const kazgarTroops = Object.values(territories)
        .filter((t) => t.owner === 'kazgar')
        .reduce((s, t) => s + t.troops, 0);
      winner = kazgarTroops >= toragTroops ? 'kazgar' : 'torag';
    }

    return {
      winner,
      reason: 'SEASON_12_WEIGHT',
      headline:
        winner === 'torag'
          ? 'The High Council Prevails by Sovereign Weight'
          : 'The Free Crews Prevail by Sovereign Weight',
      subheadline: `After 12 Seasons of Shear and Smelt, ${winner === 'torag' ? 'Torag' : 'Kazgar'} claims final stewardship (${toragScore.totalScore} vs ${kazgarScore.totalScore}).`,
      toragScore,
      kazgarScore,
    };
  }

  return null;
}

export function pickAIStance(
  personaId: AIPersonaId | null,
  faction: OwnerId,
  availableResources: number,
  isWorldEngineNeutral: boolean = false
): StanceId {
  if (faction === 'neutral') {
    if (isWorldEngineNeutral && Math.random() < 0.35) {
      return 'CONDUIT_SURGE';
    }
    return Math.random() < 0.55 ? 'HEAVY_PRESS' : 'LEDGER_BREAD';
  }

  const persona = personaId ? AI_PERSONAS[personaId] : null;
  const canAffordSurge = availableResources >= 2;
  const weights = persona
    ? { ...persona.stanceWeights }
    : { HEAVY_PRESS: 0.34, LEDGER_BREAD: 0.33, CONDUIT_SURGE: 0.33 };

  if (!canAffordSurge) {
    weights.HEAVY_PRESS += weights.CONDUIT_SURGE * 0.5;
    weights.LEDGER_BREAD += weights.CONDUIT_SURGE * 0.5;
    weights.CONDUIT_SURGE = 0;
  }

  const r = Math.random();
  if (r < weights.HEAVY_PRESS) return 'HEAVY_PRESS';
  if (r < weights.HEAVY_PRESS + weights.LEDGER_BREAD) return 'LEDGER_BREAD';
  return canAffordSurge ? 'CONDUIT_SURGE' : 'HEAVY_PRESS';
}

export function scoreNodeThreatAndValue(
  node: TerritoryState,
  aiFaction: FactionId,
  personaId: AIPersonaId,
  territories: Record<string, TerritoryState>
): number {
  const neighbors = getNeighbors(node.id, territories);
  let score = 0;
  for (const nId of neighbors) {
    const n = territories[nId];
    if (!n) continue;
    if (n.owner !== aiFaction) {
      score += n.owner === 'neutral' ? 3 : 6;
      if (n.isWorldEngine) score += personaId === 'stonehand' ? 14 : 9;
      if (personaId === 'milicent' && node.tunnels.includes(nId)) score += 9;
    }
  }
  if (node.isWorldEngine) score += 8;
  if (personaId === 'grimslam' && node.stability >= 60) score += 5;
  if (personaId === 'vael' && node.isCitadel) score += 5;
  return score;
}

export function getKazgarClusterId(
  territoryId: string,
  territories: Record<string, TerritoryState>
): string {
  const cluster = getConnectedFriendlyCluster(territoryId, territories);
  return cluster.sort().join('|');
}
