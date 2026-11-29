/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 */

import { AIPersona, AIPersonaId, FactionId, RegionId, RegionInfo, TerritoryState } from '../types/game';
export { BRAND_CONFIG } from '../config/brandConfig';

export const MAX_TURNS = 12;

export const SEASON_NAMES: string[] = [
  'First Thaw',
  'High Smelt',
  'Cinder Gale',
  'First Granite Shear',
  'Deep Frost',
  'Slag Melt',
  'Sun-Shorn Zenith',
  'Second Granite Shear',
  'Bitter Soot',
  'Iron Rime',
  'Long Dark',
  'Final Reckoning Shear',
];

export const REGIONS: Record<RegionId, RegionInfo> = {
  western_coast: {
    id: 'western_coast',
    name: 'Western Sunken Coast',
    bonusTroops: 3,
    tintFill: 'rgba(14, 116, 144, 0.10)',
    tintStroke: 'rgba(56, 189, 248, 0.24)',
    labelX: 165,
    labelY: 56,
    polygonPoints: '36,40 315,48 325,320 305,622 42,622',
  },
  northern_caldera: {
    id: 'northern_caldera',
    name: 'Northern Caldera Peaks',
    bonusTroops: 3,
    tintFill: 'rgba(217, 119, 6, 0.09)',
    tintStroke: 'rgba(245, 158, 11, 0.25)',
    labelX: 665,
    labelY: 44,
    polygonPoints: '335,44 960,44 962,310 805,255 620,200 345,195',
  },
  central_waste: {
    id: 'central_waste',
    name: 'Central Sun-Shorn Waste',
    bonusTroops: 2,
    tintFill: 'rgba(148, 163, 184, 0.08)',
    tintStroke: 'rgba(148, 163, 184, 0.24)',
    labelX: 545,
    labelY: 218,
    polygonPoints: '335,205 625,210 795,265 765,365 555,415 330,425',
  },
  southern_ridge: {
    id: 'southern_ridge',
    name: 'Southern Iron Ridge',
    bonusTroops: 2,
    tintFill: 'rgba(239, 68, 68, 0.08)',
    tintStroke: 'rgba(234, 179, 8, 0.22)',
    labelX: 645,
    labelY: 616,
    polygonPoints: '320,440 565,425 775,372 962,325 962,628 318,628',
  },
};

export const AI_PERSONAS: Record<AIPersonaId, AIPersona> = {
  stonehand: {
    id: 'stonehand',
    faction: 'torag',
    name: 'Councilman Stonehand',
    title: 'Warden of the Heavy Seal',
    summary: 'Drives relentless World Engine offensives backed by Debt-Liens and Stone-Acid Conduit Surges.',
    stanceWeights: {
      CONDUIT_SURGE: 0.48,
      HEAVY_PRESS: 0.32,
      LEDGER_BREAD: 0.20,
    },
  },
  vael: {
    id: 'vael',
    faction: 'torag',
    name: 'Deacon Vael',
    title: 'Auditor of Sacred Ledgers',
    summary: 'Fortifies frontier nodes into d8 Keystone Citadels and drains attackers with Bailiff Liens.',
    stanceWeights: {
      LEDGER_BREAD: 0.50,
      HEAVY_PRESS: 0.35,
      CONDUIT_SURGE: 0.15,
    },
  },
  grimslam: {
    id: 'grimslam',
    faction: 'kazgar',
    name: 'Master Mason Grimslam',
    title: 'Pillar of the Free Crews',
    summary: 'Weaves interlocking Living Arch clusters with high Stability and unyielding Shield-Locks.',
    stanceWeights: {
      HEAVY_PRESS: 0.50,
      LEDGER_BREAD: 0.35,
      CONDUIT_SURGE: 0.15,
    },
  },
  milicent: {
    id: 'milicent',
    faction: 'kazgar',
    name: 'Sapper-Captain Milicent',
    title: 'Runner of the Deep Seam',
    summary: 'Strikes unexpectedly through subterranean deep-seam tunnels and Thermodynamic Breaches.',
    stanceWeights: {
      CONDUIT_SURGE: 0.42,
      LEDGER_BREAD: 0.38,
      HEAVY_PRESS: 0.20,
    },
  },
};

export function createInitialTerritories(): Record<string, TerritoryState> {
  const list: TerritoryState[] = [
    // Region 1: Southern Iron Ridge (+2 Troops/turn)
    {
      id: 'veladhur',
      name: 'Veladhur High Seat',
      shortName: 'Veladhur Seat',
      region: 'southern_ridge',
      x: 885,
      y: 522,
      owner: 'torag',
      troops: 5,
      stability: 80,
      isCitadel: true,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['killer_grade', 'starview'],
      tunnels: [],
      loreNote: 'Granite throne of the High Council. Fortified d8 Keystone Citadel.',
    },
    {
      id: 'heart_engine',
      name: 'Heart of the Mountain',
      shortName: 'Heart Engine',
      region: 'southern_ridge',
      x: 682,
      y: 432,
      owner: 'neutral',
      troops: 4,
      stability: 60,
      isCitadel: false,
      isWorldEngine: true,
      engineTitle: 'World Engine I',
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: true,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['shaft_three', 'starview', 'killer_grade', 'sump_camps', 'cold_iron_road'],
      tunnels: ['chainbreak'],
      loreNote: 'World Engine I. Geothermal furnace driving the southern plates.',
    },
    {
      id: 'shaft_three',
      name: 'Crown Cut / Shaft Three',
      shortName: 'Shaft Three',
      region: 'southern_ridge',
      x: 532,
      y: 488,
      owner: 'kazgar',
      troops: 4,
      stability: 75,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: true,
      isUnderground: true,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['chainbreak', 'convoy_oasis', 'heart_engine', 'starview'],
      tunnels: ['cold_iron_road'],
      loreNote: 'Birthplace of the Honest Mark charter and deep hoistway.',
    },
    {
      id: 'chainbreak',
      name: 'Chainbreak Deep-Pumps',
      shortName: 'Chainbreak',
      region: 'southern_ridge',
      x: 382,
      y: 518,
      owner: 'kazgar',
      troops: 5,
      stability: 85,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: true,
      hasHonestMark: false,
      isUnderground: true,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['mudskip', 'convoy_oasis', 'shaft_three'],
      tunnels: ['drowned_vault', 'heart_engine'],
      loreNote: 'Free Crew sanctuary and mushroom-tier haven feeding the lower shafts.',
    },
    {
      id: 'starview',
      name: 'Starview Farmlands',
      shortName: 'Starview Farms',
      region: 'southern_ridge',
      x: 662,
      y: 534,
      owner: 'neutral',
      troops: 2,
      stability: 65,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: true,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['shaft_three', 'heart_engine', 'veladhur'],
      tunnels: [],
      loreNote: 'Terraced barley steppes yielding +3 Caloric Rations or Silver.',
    },
    {
      id: 'killer_grade',
      name: 'High Divide Toll-Grade',
      shortName: 'High Divide',
      region: 'southern_ridge',
      x: 822,
      y: 398,
      owner: 'torag',
      troops: 3,
      stability: 60,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['veladhur', 'heart_engine', 'sump_camps', 'bailiff_keep'],
      tunnels: [],
      loreNote: 'Steep switchback toll-gate taxing every ore wagon climbing to Veladhur.',
    },

    // Region 2: Central Sun-Shorn Waste (+2 Troops/turn)
    {
      id: 'cold_iron_road',
      name: 'Cold Iron Road',
      shortName: 'Cold Iron Rd',
      region: 'central_waste',
      x: 558,
      y: 274,
      owner: 'neutral',
      troops: 2,
      stability: 55,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: true,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['star_iron_span', 'hand_engine', 'sump_camps', 'heart_engine', 'convoy_oasis'],
      tunnels: ['drowned_vault', 'shaft_three'],
      loreNote: 'Crossroads convoy hub atop ancient deep-seam transit shafts.',
    },
    {
      id: 'star_iron_span',
      name: 'Star-Iron Span',
      shortName: 'Star-Iron Span',
      region: 'central_waste',
      x: 394,
      y: 256,
      owner: 'neutral',
      troops: 3,
      stability: 60,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['drowned_vault', 'frost_drift', 'cold_iron_road', 'convoy_oasis'],
      tunnels: [],
      loreNote: 'Meteoric iron viaduct bridging the Sun-Shorn chasm.',
    },
    {
      id: 'sump_camps',
      name: 'Third Unbonded Sump-Camp',
      shortName: 'Sump-Camp III',
      region: 'central_waste',
      x: 724,
      y: 292,
      owner: 'torag',
      troops: 3,
      stability: 35,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['cold_iron_road', 'caldera_foundry', 'bailiff_keep', 'killer_grade', 'heart_engine'],
      tunnels: [],
      loreNote: 'Penal slag-pit at Stability 35. One more heavy tithe invites a Worker Strike.',
    },
    {
      id: 'convoy_oasis',
      name: 'Boundary Creek Waystation',
      shortName: 'Boundary Creek',
      region: 'central_waste',
      x: 452,
      y: 378,
      owner: 'kazgar',
      troops: 3,
      stability: 70,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: true,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['star_iron_span', 'cold_iron_road', 'shaft_three', 'chainbreak'],
      tunnels: [],
      loreNote: 'Cistern haven and bakehouse sustaining Free Crew caravans across the waste.',
    },

    // Region 3: Northern Caldera Peaks (+3 Troops/turn)
    {
      id: 'hand_engine',
      name: "Thunder's Anvil (The Hand)",
      shortName: "Thunder's Anvil",
      region: 'northern_caldera',
      x: 602,
      y: 108,
      owner: 'neutral',
      troops: 5,
      stability: 60,
      isCitadel: false,
      isWorldEngine: true,
      engineTitle: 'World Engine II',
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['frost_drift', 'caldera_foundry', 'cold_iron_road'],
      tunnels: [],
      loreNote: 'World Engine II. Colossal tectonic drop-hammer crowning the northern crater.',
    },
    {
      id: 'caldera_foundry',
      name: 'Refractory Smelters',
      shortName: 'Refractory',
      region: 'northern_caldera',
      x: 778,
      y: 132,
      owner: 'torag',
      troops: 4,
      stability: 65,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['hand_engine', 'bailiff_keep', 'sump_camps'],
      tunnels: [],
      loreNote: 'Magma-fed blast furnaces casting armor plate for the High Council.',
    },
    {
      id: 'bailiff_keep',
      name: 'High Bailiff Bastion',
      shortName: 'Bailiff Bastion',
      region: 'northern_caldera',
      x: 892,
      y: 238,
      owner: 'torag',
      troops: 4,
      stability: 75,
      isCitadel: true,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['caldera_foundry', 'sump_camps', 'killer_grade'],
      tunnels: [],
      loreNote: 'Northern treasury keep and d8 Keystone Citadel of the Debt-Wardens.',
    },
    {
      id: 'frost_drift',
      name: 'Frost-Drift Pass',
      shortName: 'Frost-Drift',
      region: 'northern_caldera',
      x: 412,
      y: 118,
      owner: 'neutral',
      troops: 2,
      stability: 60,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['brain_engine', 'star_iron_span', 'hand_engine'],
      tunnels: [],
      loreNote: 'Wind-scoured basalt saddle linking the Sunken Coast to the Caldera.',
    },

    // Region 4: Western Sunken Coast (+3 Troops/turn)
    {
      id: 'brain_engine',
      name: 'The Sunken Needle (The Brain)',
      shortName: 'Sunken Needle',
      region: 'western_coast',
      x: 126,
      y: 148,
      owner: 'neutral',
      troops: 5,
      stability: 60,
      isCitadel: false,
      isWorldEngine: true,
      engineTitle: 'World Engine III',
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['frost_drift', 'drowned_vault', 'canal_ports'],
      tunnels: [],
      loreNote: 'World Engine III. Tidal barometric spire calculating seismic stress across the Tor.',
    },
    {
      id: 'drowned_vault',
      name: 'The Drowned Vault',
      shortName: 'Drowned Vault',
      region: 'western_coast',
      x: 238,
      y: 258,
      owner: 'neutral',
      troops: 3,
      stability: 55,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: false,
      isUnderground: true,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['brain_engine', 'canal_ports', 'star_iron_span'],
      tunnels: ['cold_iron_road', 'chainbreak'],
      loreNote: 'Flooded lock-chamber opening into two trans-continental deep-seam tunnels.',
    },
    {
      id: 'canal_ports',
      name: 'Low Basin Foundries',
      shortName: 'Low Basin',
      region: 'western_coast',
      x: 128,
      y: 368,
      owner: 'kazgar',
      troops: 4,
      stability: 70,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: false,
      hasHonestMark: true,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['brain_engine', 'drowned_vault', 'mudskip'],
      tunnels: [],
      loreNote: 'Unionized lock-worker foundries stamping Honest Marks along the coast.',
    },
    {
      id: 'mudskip',
      name: 'Mudskip Boardwalks',
      shortName: 'Mudskip',
      region: 'western_coast',
      x: 238,
      y: 488,
      owner: 'kazgar',
      troops: 3,
      stability: 65,
      isCitadel: false,
      isWorldEngine: false,
      isHavenOrFarmland: true,
      hasHonestMark: false,
      isUnderground: false,
      highTithe: true,
      conscriptedThisTurn: false,
      roads: ['canal_ports', 'chainbreak'],
      tunnels: [],
      loreNote: 'Kelp-drying stilted haven supplying salt-fish rations to Chainbreak.',
    },
  ];

  const map: Record<string, TerritoryState> = {};
  for (const t of list) {
    map[t.id] = t;
  }
  return map;
}

export function areAdjacent(
  aId: string,
  bId: string,
  territories: Record<string, TerritoryState>
): { connected: boolean; via: 'road' | 'tunnel' | null } {
  const a = territories[aId];
  if (!a) return { connected: false, via: null };
  if (a.roads.includes(bId)) return { connected: true, via: 'road' };
  if (a.tunnels.includes(bId)) return { connected: true, via: 'tunnel' };
  return { connected: false, via: null };
}

export function getNeighbors(
  id: string,
  territories: Record<string, TerritoryState>
): string[] {
  const t = territories[id];
  if (!t) return [];
  return Array.from(new Set([...t.roads, ...t.tunnels]));
}

export function isLivingArchNode(
  id: string,
  territories: Record<string, TerritoryState>
): boolean {
  const node = territories[id];
  if (!node || node.owner !== 'kazgar') return false;
  const neighbors = getNeighbors(id, territories);
  let stableFriendlyCount = 0;
  for (const nId of neighbors) {
    const neighbor = territories[nId];
    if (neighbor && neighbor.owner === 'kazgar' && neighbor.stability >= 60) {
      stableFriendlyCount += 1;
    }
  }
  return stableFriendlyCount >= 2;
}

export function getLivingArchEdges(
  territories: Record<string, TerritoryState>
): Array<[string, string]> {
  const edges: Array<[string, string]> = [];
  const seen = new Set<string>();
  Object.values(territories).forEach((t) => {
    if (t.owner !== 'kazgar' || t.stability < 60) return;
    if (!isLivingArchNode(t.id, territories)) return;
    for (const nId of getNeighbors(t.id, territories)) {
      const n = territories[nId];
      if (!n || n.owner !== 'kazgar' || n.stability < 60) continue;
      const key = [t.id, nId].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([t.id, nId]);
      }
    }
  });
  return edges;
}

export function getConnectedFriendlyCluster(
  startId: string,
  territories: Record<string, TerritoryState>
): string[] {
  const start = territories[startId];
  if (!start || start.owner === 'neutral') return [];
  const faction: FactionId = start.owner;
  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const nId of getNeighbors(curr, territories)) {
      if (!visited.has(nId) && territories[nId]?.owner === faction) {
        visited.add(nId);
        queue.push(nId);
      }
    }
  }
  return Array.from(visited);
}
