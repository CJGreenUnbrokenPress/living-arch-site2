/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Coins,
  Gamepad2,
  KeyRound,
  RotateCcw,
  Volume2,
  VolumeX,
  Wheat,
} from 'lucide-react';
import { ChainbreakArchiveModal } from './components/ChainbreakArchiveModal';
import { CombatModal } from './components/CombatModal';
import { CommandPanel } from './components/CommandPanel';
import { FactionBadgeIcon } from './components/FactionEmblems';
import { GraniteShearModal } from './components/GraniteShearModal';
import { TheologyCodexModal, VictoryModal } from './components/Modals';
import { TitleScreen } from './components/TitleScreen';
import { TorMap } from './components/TorMap';
import { UnbrokenPressLogo } from './components/UnbrokenPressLogo';
import { BRAND_CONFIG, formatFactionName } from './config/brandConfig';
import {
  AI_PERSONAS,
  MAX_TURNS,
  SEASON_NAMES,
  areAdjacent,
  createInitialTerritories,
  getConnectedFriendlyCluster,
  getNeighbors,
  isLivingArchNode,
} from './data/mapData';
import { triggerGamepadRumble, useGamepad } from './hooks/useGamepad';
import {
  AIPersonaId,
  AISpeedId,
  ChronicleEntry,
  CombatState,
  DifficultyId,
  FactionId,
  GraniteShearState,
  ScreenMode,
  StanceId,
  TerritoryState,
  TurnPhase,
  VictoryState,
} from './types/game';
import {
  ArchiveChronicle,
  ArchiveProgressState,
  DEFAULT_ARCHIVE_CHRONICLES,
  VictoryUnlockReport,
  computeUnlockedChronicleCount,
  fetchRemoteArchiveChronicles,
  loadArchiveProgress,
  recordCampaignVictoryInArchive,
  restoreArchiveSealCode,
} from './utils/archiveVault';
import {
  buildGraniteShearItems,
  calculateFactionUpkeep,
  checkVictoryCondition,
  getKazgarClusterId,
  pickAIStance,
  resolveCombatExchange,
  scoreNodeThreatAndValue,
  triggerWorkerStrikeCheck,
} from './utils/gameEngine';
import { soundFX } from './utils/sound';

const AI_SPEED_STORAGE_KEY = 'living_arch_ai_speed';
const COACH_SEEN_STORAGE_KEY = 'living_arch_coach_seen';

let activeAiSpeedMode: AISpeedId = '1x';

const INITIAL_COMBAT: CombatState = {
  isOpen: false,
  attackerFaction: 'torag',
  defenderFaction: 'neutral',
  isPlayerAttacking: true,
  isPlayerDefending: false,
  sourceId: '',
  targetId: '',
  committedTroops: 1,
  defenderTroops: 1,
  step: 'COMMIT',
  selectedStance: null,
  livingArchGroundedUsed: false,
  extraCaloricCostPaid: false,
  caloricBurnoutActive: false,
  lastRound: null,
  roundCount: 0,
};

function delay(ms: number): Promise<void> {
  const scaled =
    activeAiSpeedMode === 'fast'
      ? Math.max(85, Math.round(ms * 0.13))
      : activeAiSpeedMode === '2x'
        ? Math.max(150, Math.round(ms * 0.45))
        : ms;
  return new Promise((resolve) => {
    window.setTimeout(resolve, scaled);
  });
}

function readInitialAiSpeed(): AISpeedId {
  try {
    const raw = window.localStorage.getItem(AI_SPEED_STORAGE_KEY);
    if (raw === '1x' || raw === '2x' || raw === 'fast') {
      activeAiSpeedMode = raw;
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  activeAiSpeedMode = '1x';
  return '1x';
}

function readInitialShowCoach(): boolean {
  try {
    return window.localStorage.getItem(COACH_SEEN_STORAGE_KEY) !== 'true';
  } catch {
    return true;
  }
}

interface DeployPhaseSnapshot {
  territories: Record<string, TerritoryState>;
  resources: Record<FactionId, number>;
  caloricBurnout: Record<FactionId, boolean>;
  reinforcementsLeft: number;
  decreeUsedThisTurn: boolean;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>('TITLE');
  const [playerFaction, setPlayerFaction] = useState<FactionId>('kazgar');
  const [aiPersonaId, setAiPersonaId] = useState<AIPersonaId>('stonehand');
  const [difficulty, setDifficulty] = useState<DifficultyId>('standard');
  const [aiSpeed, setAiSpeed] = useState<AISpeedId>(() => readInitialAiSpeed());
  const [muted, setMuted] = useState<boolean>(false);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState<boolean>(false);
  const [archiveProgress, setArchiveProgress] = useState<ArchiveProgressState>(() =>
    loadArchiveProgress()
  );
  const [archiveChronicles, setArchiveChronicles] = useState<ArchiveChronicle[]>(
    DEFAULT_ARCHIVE_CHRONICLES
  );
  const [lastVictoryUnlockReport, setLastVictoryUnlockReport] =
    useState<VictoryUnlockReport | null>(null);
  const [showTurn1Coach, setShowTurn1Coach] = useState<boolean>(() => readInitialShowCoach());
  const [mapShaking, setMapShaking] = useState<boolean>(false);

  const [turn, setTurn] = useState<number>(1);
  const [phase, setPhase] = useState<TurnPhase>('DEPLOY');
  const [territories, setTerritories] = useState<Record<string, TerritoryState>>(() =>
    createInitialTerritories()
  );
  const [resources, setResources] = useState<Record<FactionId, number>>({
    torag: 12,
    kazgar: 12,
  });
  const [caloricBurnout, setCaloricBurnout] = useState<Record<FactionId, boolean>>({
    torag: false,
    kazgar: false,
  });

  const [reinforcementsLeft, setReinforcementsLeft] = useState<number>(4);
  const [decreeUsedThisTurn, setDecreeUsedThisTurn] = useState<boolean>(false);
  const [fortifyUsedThisTurn, setFortifyUsedThisTurn] = useState<boolean>(false);
  const [hasCombatOccurredThisTurn, setHasCombatOccurredThisTurn] = useState<boolean>(false);
  const [kazgarClusterAttacks, setKazgarClusterAttacks] = useState<Record<string, number>>({});

  const [deploySnapshot, setDeploySnapshot] = useState<DeployPhaseSnapshot | null>(null);
  const [fortifySnapshot, setFortifySnapshot] = useState<Record<string, TerritoryState> | null>(
    null
  );

  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [cursorNodeId, setCursorNodeId] = useState<string>('cold_iron_road');
  const [deployCount, setDeployCount] = useState<number>(1);
  const [fortifyCount, setFortifyCount] = useState<number>(1);

  const [combat, setCombat] = useState<CombatState>(INITIAL_COMBAT);
  const [diceAnimating, setDiceAnimating] = useState<boolean>(false);

  const [crisis, setCrisis] = useState<GraniteShearState>({
    isOpen: false,
    turn: 4,
    seasonName: '',
    items: [],
  });

  const [victory, setVictory] = useState<VictoryState | null>(null);
  const [chronicle, setChronicle] = useState<ChronicleEntry[]>([]);
  const [aiStatusText, setAiStatusText] = useState<string>('');
  const [aiHighlightIds, setAiHighlightIds] = useState<string[]>([]);

  // Refs for async AI execution & interactive defense resume
  const campaignRunIdRef = useRef<number>(0);
  const aiDefenseResolverRef = useRef<
    ((outcome: { updatedTerritories: Record<string, TerritoryState>; aiResLeft: number }) => void) | null
  >(null);
  const latestTerritoriesRef = useRef(territories);
  latestTerritoriesRef.current = territories;
  const latestResourcesRef = useRef(resources);
  latestResourcesRef.current = resources;

  const aiFaction: FactionId = playerFaction === 'torag' ? 'kazgar' : 'torag';
  const aiPersona = AI_PERSONAS[aiPersonaId];

  const appendLog = useCallback(
    (
      actor: ChronicleEntry['actor'],
      message: string,
      kind: ChronicleEntry['kind'] = 'info',
      seasonOverride?: number
    ) => {
      setChronicle((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          turn: seasonOverride ?? turn,
          actor,
          message,
          kind,
        },
        ...prev.slice(0, 59),
      ]);
    },
    [turn]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  }, []);

  const handleSetAiSpeed = useCallback((nextSpeed: AISpeedId) => {
    activeAiSpeedMode = nextSpeed;
    setAiSpeed(nextSpeed);
    try {
      window.localStorage.setItem(AI_SPEED_STORAGE_KEY, nextSpeed);
    } catch {
      // ignore storage errors
    }
    soundFX.playClick();
  }, []);

  const handleDismissTurn1Coach = useCallback(() => {
    setShowTurn1Coach(false);
    try {
      window.localStorage.setItem(COACH_SEEN_STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleReplayTurn1Coach = useCallback(() => {
    setShowTurn1Coach(true);
    try {
      window.localStorage.removeItem(COACH_SEEN_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    soundFX.playClick();
  }, []);

  const handleRestoreSealCode = useCallback(async (code: string) => {
    const res = await restoreArchiveSealCode(code);
    if (res.success) {
      setArchiveProgress(res.state);
      soundFX.playAnvilClang();
    }
    return { success: res.success, tier: res.tier };
  }, []);

  // Optional remote HTTPS JSON manifest fetch on mount (3s timeout, silent local fallback)
  useEffect(() => {
    let mounted = true;
    fetchRemoteArchiveChronicles().then((items) => {
      if (mounted) setArchiveChronicles(items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Start or Restart Campaign cleanly (with Difficulty Tier adjustments)
  const startNewCampaign = useCallback(() => {
    campaignRunIdRef.current += 1;
    aiDefenseResolverRef.current = null;

    const initialMap = createInitialTerritories();
    const enemyFac: FactionId = playerFaction === 'torag' ? 'kazgar' : 'torag';

    if (difficulty === 'greenhorn') {
      Object.keys(initialMap).forEach((id) => {
        if (initialMap[id].owner === playerFaction) {
          initialMap[id] = {
            ...initialMap[id],
            stability: Math.min(100, initialMap[id].stability + 10),
          };
        }
      });
    } else if (difficulty === 'iron_ledger') {
      const aiCapitalId = enemyFac === 'torag' ? 'veladhur' : 'chainbreak';
      const aiEngineBorderId = enemyFac === 'torag' ? 'killer_grade' : 'shaft_three';
      if (initialMap[aiCapitalId]) {
        initialMap[aiCapitalId] = {
          ...initialMap[aiCapitalId],
          troops: initialMap[aiCapitalId].troops + 1,
        };
      }
      if (initialMap[aiEngineBorderId]) {
        initialMap[aiEngineBorderId] = {
          ...initialMap[aiEngineBorderId],
          troops: initialMap[aiEngineBorderId].troops + 1,
        };
      }
    }

    const playerStartRes = difficulty === 'greenhorn' ? 16 : 12;
    const aiStartRes = difficulty === 'iron_ledger' ? 16 : 12;

    const openingUpkeep = calculateFactionUpkeep(playerFaction, playerStartRes, initialMap, true);
    const firstOwned = Object.values(initialMap).find((t) => t.owner === playerFaction);

    const startRes: Record<FactionId, number> = {
      torag: playerFaction === 'torag' ? playerStartRes : aiStartRes,
      kazgar: playerFaction === 'kazgar' ? playerStartRes : aiStartRes,
    };
    const startBurnout: Record<FactionId, boolean> = { torag: false, kazgar: false };

    setTerritories(openingUpkeep.updatedTerritories);
    setResources(startRes);
    setCaloricBurnout(startBurnout);
    setTurn(1);
    setPhase('DEPLOY');
    setReinforcementsLeft(openingUpkeep.reinforcements);
    setDecreeUsedThisTurn(false);
    setFortifyUsedThisTurn(false);
    setHasCombatOccurredThisTurn(false);
    setKazgarClusterAttacks({});
    setDeploySnapshot({
      territories: openingUpkeep.updatedTerritories,
      resources: startRes,
      caloricBurnout: startBurnout,
      reinforcementsLeft: openingUpkeep.reinforcements,
      decreeUsedThisTurn: false,
    });
    setFortifySnapshot(null);
    setSelectedSourceId(firstOwned ? firstOwned.id : null);
    setSelectedTargetId(null);
    setCursorNodeId(firstOwned ? firstOwned.id : 'cold_iron_road');
    setDeployCount(openingUpkeep.reinforcements);
    setFortifyCount(1);
    setCombat(INITIAL_COMBAT);
    setCrisis({ isOpen: false, turn: 1, seasonName: SEASON_NAMES[0], items: [] });
    setVictory(null);
    setLastVictoryUnlockReport(null);
    setAiStatusText('');
    setAiHighlightIds([]);
    const diffLabel =
      difficulty === 'greenhorn'
        ? 'Greenhorn Crew'
        : difficulty === 'iron_ledger'
          ? 'Iron Ledger'
          : 'Standard Charter';
    setChronicle([
      {
        id: 'opening-1',
        turn: 1,
        actor: 'tor_world',
        kind: 'info',
        message: `Season 1 (${SEASON_NAMES[0]} · ${diffLabel}) begins. ${
          playerFaction === 'torag' ? 'The High Council of Torag' : 'The Free Crews of Kazgar'
        } muster ${openingUpkeep.reinforcements} reinforcement troops against ${aiPersona.name}.`,
      },
    ]);
    setScreen('PLAYING');
    soundFX.playAnvilClang();
  }, [playerFaction, aiPersona.name, difficulty]);

  // Evaluate instant victory whenever territories shift & record Chainbreak Archive unlocks on player win
  const evaluateAndApplyVictory = useCallback(
    (mapToCheck: Record<string, TerritoryState>, checkTurn: number, endOf12: boolean): boolean => {
      const v = checkVictoryCondition(mapToCheck, checkTurn, endOf12);
      if (v) {
        campaignRunIdRef.current += 1;
        if (v.winner === playerFaction) {
          const recorded = recordCampaignVictoryInArchive(playerFaction, aiPersonaId);
          setArchiveProgress(recorded.state);
          setLastVictoryUnlockReport(recorded.report);
        } else {
          setLastVictoryUnlockReport(null);
        }
        setVictory(v);
        setPhase('GAME_OVER');
        soundFX.playVictoryFanfare();
        triggerGamepadRumble(280, 0.5, 0.8);
        return true;
      }
      return false;
    },
    [playerFaction, aiPersonaId]
  );

  // Compute extra caloric cost if player is Kazgar & launching >1 offensive from same crew cluster
  const getExtraOffensiveCost = useCallback(
    (sourceId: string | null, mapState: Record<string, TerritoryState>): number => {
      if (!sourceId || playerFaction !== 'kazgar') return 0;
      const clusterKey = getKazgarClusterId(sourceId, mapState);
      const countSoFar = kazgarClusterAttacks[clusterKey] ?? 0;
      return countSoFar >= 1 ? 2 : 0;
    },
    [playerFaction, kazgarClusterAttacks]
  );

  const nextOffensiveExtraCost = useMemo(
    () => getExtraOffensiveCost(selectedSourceId, territories),
    [getExtraOffensiveCost, selectedSourceId, territories]
  );

  // Deploy troops handler
  const handleDeployTroops = useCallback(
    (count: number) => {
      if (phase !== 'DEPLOY' || !selectedSourceId || reinforcementsLeft <= 0) return;
      const node = territories[selectedSourceId];
      if (!node || node.owner !== playerFaction) return;

      const actual = Math.min(count, reinforcementsLeft);
      if (actual <= 0) return;

      const nextMap = {
        ...territories,
        [selectedSourceId]: {
          ...node,
          troops: node.troops + actual,
        },
      };
      const rem = reinforcementsLeft - actual;
      setTerritories(nextMap);
      setReinforcementsLeft(rem);
      setDeployCount(Math.max(1, rem));
      soundFX.playClick();
      appendLog(playerFaction, `Deployed +${actual} troops to ${node.name}.`, 'info');
    },
    [phase, selectedSourceId, reinforcementsLeft, territories, playerFaction, appendLog]
  );

  // Torag Citadel +2 Debt-Levies for 3 Silver
  const handleConscriptCitadelLevies = useCallback(() => {
    if (phase !== 'DEPLOY' || playerFaction !== 'torag' || !selectedSourceId) return;
    const node = territories[selectedSourceId];
    if (!node || node.owner !== 'torag' || !node.isCitadel || node.conscriptedThisTurn) return;
    if (resources.torag < 3) return;

    setResources((r) => ({ ...r, torag: r.torag - 3 }));
    setTerritories((prev) => ({
      ...prev,
      [node.id]: {
        ...node,
        troops: node.troops + 2,
        conscriptedThisTurn: true,
      },
    }));
    soundFX.playAnvilClang();
    appendLog('torag', `Conscripted +2 Debt-Levies at ${node.name} for 3 Silver.`, 'decree');
  }, [phase, playerFaction, selectedSourceId, territories, resources.torag, appendLog]);

  // Torag High Tithe vs Moratorium toggle
  const handleToggleHighTithe = useCallback(() => {
    if (playerFaction !== 'torag' || !selectedSourceId) return;
    const node = territories[selectedSourceId];
    if (!node || node.owner !== 'torag') return;

    setTerritories((prev) => ({
      ...prev,
      [node.id]: {
        ...node,
        highTithe: !node.highTithe,
      },
    }));
    soundFX.playClick();
  }, [playerFaction, selectedSourceId, territories]);

  // Execute Season Doctrine Decree
  const handleExecuteDecree = useCallback(
    (decreeType: 'LIEN' | 'WALL' | 'HONEST_MARK' | 'FEAST') => {
      if (phase !== 'DEPLOY' || decreeUsedThisTurn) return;

      if (decreeType === 'LIEN' && playerFaction === 'torag' && selectedSourceId) {
        const node = territories[selectedSourceId];
        if (!node || node.owner !== 'torag') return;

        const dropped: TerritoryState = {
          ...node,
          stability: Math.max(0, node.stability - 20),
        };
        const strike = triggerWorkerStrikeCheck(dropped, territories);
        const nextMap = {
          ...territories,
          [node.id]: strike.updated,
        };

        setTerritories(nextMap);
        setResources((r) => ({ ...r, torag: r.torag + 4 }));
        setDecreeUsedThisTurn(true);
        soundFX.playAnvilClang();

        if (strike.triggered) {
          soundFX.playGraniteShear();
          triggerGamepadRumble(220, 0.5, 0.7);
          appendLog(
            'torag',
            `Enforced Debt-Lien (+4 Silver) on ${node.name}, sparking a Worker Strike! Province flipped to ${formatFactionName(strike.flippedTo)}.`,
            'strike'
          );
          evaluateAndApplyVictory(nextMap, turn, false);
        } else {
          appendLog(
            'torag',
            `Enforced Debt-Lien on ${node.name}: +4 Silver, Stability now ${strike.updated.stability}.`,
            'decree'
          );
        }
      } else if (decreeType === 'WALL' && playerFaction === 'torag' && selectedSourceId) {
        const node = territories[selectedSourceId];
        if (!node || node.owner !== 'torag' || node.isCitadel || resources.torag < 5) return;

        setResources((r) => ({ ...r, torag: r.torag - 5 }));
        setTerritories((prev) => ({
          ...prev,
          [node.id]: {
            ...node,
            isCitadel: true,
            stability: Math.min(100, node.stability + 15),
          },
        }));
        setDecreeUsedThisTurn(true);
        soundFX.playAnvilClang();
        appendLog(
          'torag',
          `Raised Keystone Wall at ${node.name} (-5 Silver): upgraded to d8 Citadel (+15 Stability).`,
          'decree'
        );
      } else if (decreeType === 'HONEST_MARK' && playerFaction === 'kazgar' && selectedSourceId) {
        const node = territories[selectedSourceId];
        if (!node || node.owner !== 'kazgar' || resources.kazgar < 3) return;

        const nextRations = resources.kazgar - 3;
        const nextMap = {
          ...territories,
          [node.id]: {
            ...node,
            troops: node.troops + 1,
            stability: Math.min(100, node.stability + 25),
            hasHonestMark: true,
          },
        };
        setResources((r) => ({ ...r, kazgar: nextRations }));
        if (nextRations === 0) {
          setCaloricBurnout((b) => ({ ...b, kazgar: true }));
        }
        setTerritories(nextMap);
        setDecreeUsedThisTurn(true);
        soundFX.playAnvilClang();
        appendLog(
          'kazgar',
          `Minted Honest Mark Charter at ${node.name} (-3 Rations): +25 Stability & +1 Crew Troop.`,
          'decree'
        );
        evaluateAndApplyVictory(nextMap, turn, false);
      } else if (decreeType === 'FEAST' && playerFaction === 'kazgar') {
        const nextMap: Record<string, TerritoryState> = {};
        Object.entries(territories).forEach(([id, t]) => {
          nextMap[id] =
            t.owner === 'kazgar' ? { ...t, stability: Math.min(100, t.stability + 5) } : t;
        });
        setTerritories(nextMap);
        setResources((r) => ({ ...r, kazgar: r.kazgar + 5 }));
        setCaloricBurnout((b) => ({ ...b, kazgar: false }));
        setDecreeUsedThisTurn(true);
        soundFX.playConduitSurge();
        appendLog(
          'kazgar',
          'Held Shared Loaf Feast: restored +5 Caloric Rations, cleared Burnout, and lifted crew Stability +5.',
          'decree'
        );
      }
    },
    [
      phase,
      decreeUsedThisTurn,
      playerFaction,
      selectedSourceId,
      territories,
      resources,
      turn,
      appendLog,
      evaluateAndApplyVictory,
    ]
  );

  // Open Offensive Clash Modal when clicking adjacent enemy in ATTACK phase
  const initiatePlayerAttack = useCallback(
    (sourceId: string, targetId: string) => {
      const src = territories[sourceId];
      const tgt = territories[targetId];
      if (!src || !tgt || src.owner !== playerFaction || tgt.owner === playerFaction) return;
      if (src.troops < 2) return;

      const defaultCommit = src.troops - 1;
      setCombat({
        isOpen: true,
        attackerFaction: playerFaction,
        defenderFaction: tgt.owner,
        isPlayerAttacking: true,
        isPlayerDefending: false,
        sourceId,
        targetId,
        committedTroops: defaultCommit,
        defenderTroops: tgt.troops,
        step: 'COMMIT',
        selectedStance: 'HEAVY_PRESS',
        livingArchGroundedUsed: false,
        extraCaloricCostPaid: false,
        caloricBurnoutActive: playerFaction === 'kazgar' && caloricBurnout.kazgar,
        lastRound: null,
        roundCount: 0,
      });
      soundFX.playClick();
    },
    [territories, playerFaction, caloricBurnout.kazgar]
  );

  // Map Node Selection Handler across Deploy / Attack / Fortify
  const handleSelectMapNode = useCallback(
    (nodeId: string) => {
      setCursorNodeId(nodeId);
      const clicked = territories[nodeId];
      if (!clicked) return;

      if (phase === 'DEPLOY') {
        setSelectedSourceId(nodeId);
        setSelectedTargetId(null);
        soundFX.playClick();
        return;
      }

      if (phase === 'ATTACK') {
        if (clicked.owner === playerFaction) {
          setSelectedSourceId(nodeId);
          setSelectedTargetId(null);
          soundFX.playClick();
          return;
        }
        if (selectedSourceId && territories[selectedSourceId]?.owner === playerFaction) {
          const src = territories[selectedSourceId];
          const adj = areAdjacent(src.id, nodeId, territories);
          if (src.troops >= 2 && adj.connected && clicked.owner !== playerFaction) {
            setSelectedTargetId(nodeId);
            initiatePlayerAttack(src.id, nodeId);
            return;
          }
          // Keep friendly starting unit selected if player clicks an out-of-range enemy node
          soundFX.playClick();
          return;
        }
        setSelectedSourceId(nodeId);
        setSelectedTargetId(null);
        soundFX.playClick();
        return;
      }

      if (phase === 'FORTIFY') {
        if (fortifyUsedThisTurn) {
          setSelectedSourceId(nodeId);
          return;
        }
        if (
          selectedSourceId &&
          selectedSourceId !== nodeId &&
          territories[selectedSourceId]?.owner === playerFaction &&
          territories[selectedSourceId].troops >= 2 &&
          clicked.owner === playerFaction
        ) {
          const cluster = getConnectedFriendlyCluster(selectedSourceId, territories);
          if (cluster.includes(nodeId)) {
            setSelectedTargetId(nodeId);
            setFortifyCount(Math.max(1, territories[selectedSourceId].troops - 1));
            soundFX.playClick();
            return;
          }
        }
        setSelectedSourceId(nodeId);
        setSelectedTargetId(null);
        soundFX.playClick();
      }
    },
    [phase, territories, playerFaction, selectedSourceId, fortifyUsedThisTurn, initiatePlayerAttack]
  );

  // Confirm vanguard troop commitment in CombatModal
  const handleConfirmCommitment = useCallback(() => {
    if (!combat.isOpen || combat.step !== 'COMMIT') return;
    const src = territories[combat.sourceId];
    if (!src) return;

    // Deduct committed troops from source garrison into the vanguard pool
    let nextBurnout = combat.caloricBurnoutActive;
    const extraCost = getExtraOffensiveCost(combat.sourceId, territories);

    if (playerFaction === 'kazgar') {
      const clusterKey = getKazgarClusterId(combat.sourceId, territories);
      setKazgarClusterAttacks((prev) => ({
        ...prev,
        [clusterKey]: (prev[clusterKey] ?? 0) + 1,
      }));

      if (extraCost > 0) {
        const afterCost = Math.max(0, resources.kazgar - extraCost);
        setResources((r) => ({ ...r, kazgar: afterCost }));
        if (afterCost === 0) {
          nextBurnout = true;
          setCaloricBurnout((b) => ({ ...b, kazgar: true }));
        }
      }
    }

    setTerritories((prev) => ({
      ...prev,
      [src.id]: {
        ...prev[src.id],
        troops: Math.max(1, prev[src.id].troops - combat.committedTroops),
      },
    }));

    setCombat((prev) => ({
      ...prev,
      step: 'STANCE',
      selectedStance: 'HEAVY_PRESS',
      extraCaloricCostPaid: true,
      caloricBurnoutActive: nextBurnout,
    }));
    soundFX.playClick();
  }, [combat, territories, getExtraOffensiveCost, playerFaction, resources.kazgar]);

  // Execute one Combat Round (Player Attack OR Player Interactive Defense)
  const executeSingleCombatRound = useCallback(
    (overrideStance?: StanceId) => {
      if (!combat.isOpen) return;
      const chosenStance = overrideStance ?? combat.selectedStance ?? 'HEAVY_PRESS';
      const targetNode = territories[combat.targetId];
      const sourceNode = territories[combat.sourceId];
      if (!targetNode || !sourceNode) return;

      let currentRes = { ...resources };
      let nextBurnoutMap = { ...caloricBurnout };

      let attackerStance: StanceId;
      let defenderStance: StanceId;

      if (combat.isPlayerAttacking) {
        setHasCombatOccurredThisTurn(true);
        attackerStance =
          chosenStance === 'CONDUIT_SURGE' && currentRes[playerFaction] < 2
            ? 'HEAVY_PRESS'
            : chosenStance;
        if (attackerStance === 'CONDUIT_SURGE') {
          currentRes[playerFaction] = Math.max(0, currentRes[playerFaction] - 2);
          if (playerFaction === 'kazgar' && currentRes.kazgar === 0) {
            nextBurnoutMap.kazgar = true;
          }
          soundFX.playConduitSurge();
        }

        const defAvail =
          combat.defenderFaction === 'neutral' ? 0 : currentRes[combat.defenderFaction];
        defenderStance = pickAIStance(
          combat.defenderFaction === aiFaction ? aiPersonaId : null,
          combat.defenderFaction,
          defAvail,
          targetNode.isWorldEngine && combat.defenderFaction === 'neutral'
        );
        if (defenderStance === 'CONDUIT_SURGE' && combat.defenderFaction !== 'neutral') {
          currentRes[combat.defenderFaction] = Math.max(
            0,
            currentRes[combat.defenderFaction] - 2
          );
        }
      } else {
        // AI is attacking Player interactively
        defenderStance =
          chosenStance === 'CONDUIT_SURGE' && currentRes[playerFaction] < 2
            ? 'HEAVY_PRESS'
            : chosenStance;
        if (defenderStance === 'CONDUIT_SURGE') {
          currentRes[playerFaction] = Math.max(0, currentRes[playerFaction] - 2);
          soundFX.playConduitSurge();
        }

        attackerStance = pickAIStance(aiPersonaId, aiFaction, currentRes[aiFaction], false);
        if (attackerStance === 'CONDUIT_SURGE') {
          currentRes[aiFaction] = Math.max(0, currentRes[aiFaction] - 2);
          if (aiFaction === 'kazgar' && currentRes.kazgar === 0) {
            nextBurnoutMap.kazgar = true;
          }
        }
      }

      const burnoutForAttacker =
        combat.attackerFaction === 'kazgar' && nextBurnoutMap.kazgar;

      const outcome = resolveCombatExchange({
        roundNumber: combat.roundCount + 1,
        committedTroops: combat.committedTroops,
        defenderTroops: combat.defenderTroops,
        attackerFaction: combat.attackerFaction,
        defenderFaction: combat.defenderFaction,
        attackerStance,
        defenderStance,
        targetNode,
        isTargetLivingArch: isLivingArchNode(targetNode.id, territories),
        livingArchGroundedUsed: combat.livingArchGroundedUsed,
        caloricBurnoutActive: burnoutForAttacker,
      });

      setResources(currentRes);
      setCaloricBurnout(nextBurnoutMap);
      setDiceAnimating(true);
      window.setTimeout(() => setDiceAnimating(false), 300);
      soundFX.playDiceClatter();
      triggerGamepadRumble(110, 0.3, 0.45);

      let nextStep: CombatState['step'] = 'RESULT';
      let updatedMap = { ...territories };

      if (outcome.nextDefenderTroops <= 0) {
        nextStep = 'CONQUERED';
        const survivingVanguard = Math.max(1, outcome.nextCommittedTroops);
        updatedMap = {
          ...updatedMap,
          [targetNode.id]: {
            ...targetNode,
            owner: combat.attackerFaction,
            troops: survivingVanguard,
            stability: combat.attackerFaction === 'kazgar' ? 65 : 55,
            isCitadel: combat.attackerFaction === 'torag' ? targetNode.isCitadel : false,
            conscriptedThisTurn: false,
          },
        };
        setTerritories(updatedMap);
        soundFX.playAnvilClang();
        appendLog(
          combat.attackerFaction,
          `Captured ${targetNode.name} from ${formatFactionName(combat.defenderFaction)} with ${survivingVanguard} vanguard troops!`,
          'combat'
        );
      } else if (outcome.nextCommittedTroops <= 0) {
        nextStep = 'REPELLED';
        updatedMap = {
          ...updatedMap,
          [targetNode.id]: {
            ...targetNode,
            troops: outcome.nextDefenderTroops,
          },
        };
        setTerritories(updatedMap);
        appendLog(
          combat.defenderFaction,
          `Repelled ${formatFactionName(combat.attackerFaction)}'s offensive at ${targetNode.name} (${outcome.nextDefenderTroops} garrison standing).`,
          'combat'
        );
      } else {
        updatedMap = {
          ...updatedMap,
          [targetNode.id]: {
            ...targetNode,
            troops: outcome.nextDefenderTroops,
          },
        };
        setTerritories(updatedMap);
      }

      setCombat((prev) => ({
        ...prev,
        committedTroops: outcome.nextCommittedTroops,
        defenderTroops: outcome.nextDefenderTroops,
        livingArchGroundedUsed: outcome.nextGroundedUsed,
        caloricBurnoutActive: burnoutForAttacker,
        lastRound: outcome.log,
        roundCount: prev.roundCount + 1,
        step: nextStep,
      }));

      if (nextStep === 'CONQUERED') {
        evaluateAndApplyVictory(updatedMap, turn, false);
      }
    },
    [
      combat,
      territories,
      resources,
      caloricBurnout,
      playerFaction,
      aiFaction,
      aiPersonaId,
      turn,
      appendLog,
      evaluateAndApplyVictory,
    ]
  );

  // Blitz (Auto-Resolve remaining rounds of current Player Offensive)
  const handleBlitzCombat = useCallback(() => {
    if (!combat.isOpen || !combat.isPlayerAttacking || combat.step !== 'RESULT') return;
    const targetNode = territories[combat.targetId];
    if (!targetNode) return;
    setHasCombatOccurredThisTurn(true);

    let attTroops = combat.committedTroops;
    let defTroops = combat.defenderTroops;
    let groundedUsed = combat.livingArchGroundedUsed;
    let roundNum = combat.roundCount;
    let currentRes = { ...resources };
    let nextBurnoutMap = { ...caloricBurnout };
    let lastLog = combat.lastRound;

    const chosen = combat.selectedStance ?? 'HEAVY_PRESS';

    while (attTroops > 0 && defTroops > 0) {
      roundNum += 1;
      const attStance: StanceId =
        chosen === 'CONDUIT_SURGE' && currentRes[playerFaction] >= 2
          ? 'CONDUIT_SURGE'
          : chosen === 'CONDUIT_SURGE'
            ? 'HEAVY_PRESS'
            : chosen;

      if (attStance === 'CONDUIT_SURGE') {
        currentRes[playerFaction] = Math.max(0, currentRes[playerFaction] - 2);
        if (playerFaction === 'kazgar' && currentRes.kazgar === 0) {
          nextBurnoutMap.kazgar = true;
        }
      }

      const defAvail =
        combat.defenderFaction === 'neutral' ? 0 : currentRes[combat.defenderFaction];
      const defStance = pickAIStance(
        combat.defenderFaction === aiFaction ? aiPersonaId : null,
        combat.defenderFaction,
        defAvail,
        targetNode.isWorldEngine && combat.defenderFaction === 'neutral'
      );
      if (defStance === 'CONDUIT_SURGE' && combat.defenderFaction !== 'neutral') {
        currentRes[combat.defenderFaction] = Math.max(0, currentRes[combat.defenderFaction] - 2);
      }

      const res = resolveCombatExchange({
        roundNumber: roundNum,
        committedTroops: attTroops,
        defenderTroops: defTroops,
        attackerFaction: combat.attackerFaction,
        defenderFaction: combat.defenderFaction,
        attackerStance: attStance,
        defenderStance: defStance,
        targetNode,
        isTargetLivingArch: isLivingArchNode(targetNode.id, territories),
        livingArchGroundedUsed: groundedUsed,
        caloricBurnoutActive: combat.attackerFaction === 'kazgar' && nextBurnoutMap.kazgar,
      });

      attTroops = res.nextCommittedTroops;
      defTroops = res.nextDefenderTroops;
      groundedUsed = res.nextGroundedUsed;
      lastLog = res.log;
    }

    setResources(currentRes);
    setCaloricBurnout(nextBurnoutMap);
    soundFX.playAnvilClang();
    triggerGamepadRumble(180, 0.45, 0.65);

    const conquered = defTroops <= 0;
    const updatedMap = {
      ...territories,
      [targetNode.id]: conquered
        ? {
            ...targetNode,
            owner: combat.attackerFaction,
            troops: Math.max(1, attTroops),
            stability: combat.attackerFaction === 'kazgar' ? 65 : 55,
            isCitadel: combat.attackerFaction === 'torag' ? targetNode.isCitadel : false,
            conscriptedThisTurn: false,
          }
        : {
            ...targetNode,
            troops: defTroops,
          },
    };

    setTerritories(updatedMap);
    setCombat((prev) => ({
      ...prev,
      committedTroops: attTroops,
      defenderTroops: defTroops,
      livingArchGroundedUsed: groundedUsed,
      lastRound: lastLog,
      roundCount: roundNum,
      step: conquered ? 'CONQUERED' : 'REPELLED',
    }));

    if (conquered) {
      appendLog(
        combat.attackerFaction,
        `Blitz conquered ${targetNode.name} with ${Math.max(1, attTroops)} surviving vanguard troops!`,
        'combat'
      );
      evaluateAndApplyVictory(updatedMap, turn, false);
    } else {
      appendLog(
        combat.defenderFaction,
        `Held ${targetNode.name} against Blitz offensive (${defTroops} garrison left).`,
        'combat'
      );
    }
  }, [
    combat,
    territories,
    resources,
    caloricBurnout,
    playerFaction,
    aiFaction,
    aiPersonaId,
    turn,
    appendLog,
    evaluateAndApplyVictory,
  ]);

  // Retreat or Close Combat Modal
  const handleRetreatOrCloseCombat = useCallback(() => {
    if (!combat.isOpen) return;

    let updatedMap = { ...latestTerritoriesRef.current };

    if (combat.step === 'COMMIT') {
      // Nothing was deducted yet
      setCombat(INITIAL_COMBAT);
      setSelectedTargetId(null);
      return;
    }

    if (
      (combat.step === 'STANCE' || combat.step === 'RESULT') &&
      combat.isPlayerAttacking &&
      combat.committedTroops > 0
    ) {
      // If player backs out at STANCE before rolling any dice (roundCount === 0), refund Kazgar cluster cost cleanly
      if (combat.step === 'STANCE' && combat.roundCount === 0 && playerFaction === 'kazgar') {
        const clusterKey = getKazgarClusterId(combat.sourceId, updatedMap);
        const prevCount = kazgarClusterAttacks[clusterKey] ?? 0;
        if (prevCount >= 2) {
          setResources((r) => {
            const refunded = r.kazgar + 2;
            setCaloricBurnout((b) => ({ ...b, kazgar: refunded === 0 }));
            return { ...r, kazgar: refunded };
          });
        }
        setKazgarClusterAttacks((prev) => ({
          ...prev,
          [clusterKey]: Math.max(0, (prev[clusterKey] ?? 1) - 1),
        }));
      }

      // Return surviving vanguard troops to source territory
      const src = updatedMap[combat.sourceId];
      if (src) {
        updatedMap = {
          ...updatedMap,
          [src.id]: {
            ...src,
            troops: src.troops + combat.committedTroops,
          },
        };
        setTerritories(updatedMap);
        if (combat.roundCount > 0) {
          appendLog(
            playerFaction,
            `Withdrew ${combat.committedTroops} vanguard troops back to ${src.name}.`,
            'combat'
          );
        }
      }
    }

    setCombat(INITIAL_COMBAT);
    setSelectedTargetId(null);

    // If this was an interactive defense during the AI turn, resolve the AI promise!
    if (aiDefenseResolverRef.current) {
      const resolver = aiDefenseResolverRef.current;
      aiDefenseResolverRef.current = null;
      resolver({
        updatedTerritories: updatedMap,
        aiResLeft: latestResourcesRef.current[aiFaction],
      });
    }
  }, [combat, playerFaction, aiFaction, kazgarClusterAttacks, appendLog]);

  // Fortify Chain Execution
  const handleExecuteFortify = useCallback(() => {
    if (
      phase !== 'FORTIFY' ||
      fortifyUsedThisTurn ||
      !selectedSourceId ||
      !selectedTargetId
    ) {
      return;
    }
    const src = territories[selectedSourceId];
    const tgt = territories[selectedTargetId];
    if (
      !src ||
      !tgt ||
      src.owner !== playerFaction ||
      tgt.owner !== playerFaction ||
      src.troops < 2
    ) {
      return;
    }

    const moveAmount = Math.min(fortifyCount, src.troops - 1);
    if (moveAmount <= 0) return;

    setTerritories((prev) => ({
      ...prev,
      [src.id]: { ...src, troops: src.troops - moveAmount },
      [tgt.id]: { ...tgt, troops: tgt.troops + moveAmount },
    }));
    setFortifyUsedThisTurn(true);
    setSelectedSourceId(tgt.id);
    setSelectedTargetId(null);
    soundFX.playAnvilClang();
    appendLog(
      playerFaction,
      `Transferred ${moveAmount} troops along the chain from ${src.name} to ${tgt.name}.`,
      'info'
    );
  }, [
    phase,
    fortifyUsedThisTurn,
    selectedSourceId,
    selectedTargetId,
    territories,
    playerFaction,
    fortifyCount,
    appendLog,
  ]);

  // Granite Shear Crisis Handlers (Seasons 4, 8, 12)
  const handleToggleCrisisBrace = useCallback(
    (territoryId: string) => {
      setCrisis((prev) => {
        const currentBraced = prev.items.filter((i) => i.braced).length;
        return {
          ...prev,
          items: prev.items.map((item) => {
            if (item.territoryId !== territoryId) return item;
            if (!item.braced && (currentBraced + 1) * 3 > resources[playerFaction]) {
              return item;
            }
            return { ...item, braced: !item.braced };
          }),
        };
      });
      soundFX.playClick();
    },
    [resources, playerFaction]
  );

  const handleBraceAllAffordable = useCallback(() => {
    setCrisis((prev) => {
      let spent = prev.items.filter((i) => i.braced).length * 3;
      const avail = resources[playerFaction];
      return {
        ...prev,
        items: prev.items.map((item) => {
          if (item.braced) return item;
          if (spent + 3 <= avail) {
            spent += 3;
            return { ...item, braced: true };
          }
          return item;
        }),
      };
    });
    soundFX.playClick();
  }, [resources, playerFaction]);

  const handleConfirmGraniteShear = useCallback(() => {
    if (!crisis.isOpen) return;
    const bracedCount = crisis.items.filter((i) => i.braced).length;
    const cost = bracedCount * 3;
    const nextRes = Math.max(0, resources[playerFaction] - cost);

    const nextMap = { ...territories };
    let lostTotal = 0;

    crisis.items.forEach((item) => {
      const node = nextMap[item.territoryId];
      if (!node) return;
      if (item.braced) {
        nextMap[node.id] = {
          ...node,
          stability: Math.min(100, node.stability + 8),
        };
      } else {
        const nextTroops = Math.max(1, node.troops - item.potentialLoss);
        lostTotal += node.troops - nextTroops;
        nextMap[node.id] = {
          ...node,
          troops: nextTroops,
          stability: Math.max(15, node.stability - 10),
        };
      }
    });

    const nextResMap: Record<FactionId, number> = {
      ...resources,
      [playerFaction]: nextRes,
    };
    const nextBurnoutMap: Record<FactionId, boolean> = {
      ...caloricBurnout,
      kazgar: playerFaction === 'kazgar' && nextRes === 0 ? true : caloricBurnout.kazgar,
    };

    setResources(nextResMap);
    setCaloricBurnout(nextBurnoutMap);
    setTerritories(nextMap);
    setDeploySnapshot({
      territories: nextMap,
      resources: nextResMap,
      caloricBurnout: nextBurnoutMap,
      reinforcementsLeft,
      decreeUsedThisTurn: false,
    });
    setFortifySnapshot(null);
    setHasCombatOccurredThisTurn(false);
    setCrisis((prev) => ({ ...prev, isOpen: false }));
    setPhase('DEPLOY');

    if (lostTotal > 0) {
      soundFX.playGraniteShear();
      triggerGamepadRumble(220, 0.45, 0.7);
      setMapShaking(true);
      window.setTimeout(() => setMapShaking(false), 180);
    } else {
      soundFX.playAnvilClang();
    }

    appendLog(
      'tor_world',
      `Granite Shear resolved: ${bracedCount} ceilings braced (-${cost} resources), ${lostTotal} garrison troops lost to fault shifts.`,
      'crisis'
    );
  }, [
    crisis,
    resources,
    caloricBurnout,
    reinforcementsLeft,
    playerFaction,
    territories,
    appendLog,
  ]);

  // Step-by-Step Animated AI Commander Turn
  const runAICommanderTurn = useCallback(async () => {
    const runId = ++campaignRunIdRef.current;
    const isCancelled = () => campaignRunIdRef.current !== runId;

    setPhase('AI_TURN');
    setSelectedSourceId(null);
    setSelectedTargetId(null);

    let workingMap = { ...latestTerritoriesRef.current };
    let aiRes = latestResourcesRef.current[aiFaction];

    // Pre-upkeep smart tithe check for Torag AI so Vael/Stonehand suspend tithes on dangerously low stability provinces
    if (aiFaction === 'torag') {
      Object.values(workingMap).forEach((t) => {
        if (t.owner === 'torag') {
          const threshold = aiPersonaId === 'vael' ? 42 : 30;
          workingMap[t.id] = {
            ...t,
            highTithe: t.stability > threshold,
          };
        }
      });
    }

    // 1. AI Upkeep
    setAiStatusText(`${aiPersona.name} collects seasonal tithes and musters reserves...`);
    await delay(650);
    if (isCancelled()) return;

    const upkeep = calculateFactionUpkeep(aiFaction, aiRes, workingMap, turn === 1);
    workingMap = upkeep.updatedTerritories;
    aiRes = upkeep.newResources;

    setTerritories(workingMap);
    setResources((r) => ({ ...r, [aiFaction]: aiRes }));
    if (aiFaction === 'kazgar' && aiRes > 0) {
      setCaloricBurnout((b) => ({ ...b, kazgar: false }));
    }

    upkeep.strikes.forEach((st) => {
      appendLog(
        'torag',
        `Worker Strike erupted in ${st.name}! ${aiPersona.name} lost garrison control to ${formatFactionName(st.flippedTo)}.`,
        'strike'
      );
    });

    if (evaluateAndApplyVictory(workingMap, turn, false)) return;

    // 1b. AI Granite Shear on Turns 4, 8, 12
    if (turn === 4 || turn === 8 || turn === 12) {
      const aiShears = buildGraniteShearItems(aiFaction, workingMap);
      if (aiShears.length > 0) {
        setAiStatusText(`${aiPersona.name} braces shafts against the Season ${turn} Granite Shear...`);
        await delay(650);
        if (isCancelled()) return;

        let bracedByAi = 0;
        let aiShearLosses = 0;
        for (const item of aiShears) {
          const node = workingMap[item.territoryId];
          if (!node) continue;
          if (aiRes >= 3 && (node.isWorldEngine || node.troops >= 3 || aiRes >= 6)) {
            aiRes -= 3;
            bracedByAi += 1;
          } else {
            const rem = Math.max(1, node.troops - item.potentialLoss);
            aiShearLosses += node.troops - rem;
            workingMap[node.id] = { ...node, troops: rem };
          }
        }
        setTerritories({ ...workingMap });
        setResources((r) => ({ ...r, [aiFaction]: aiRes }));
        appendLog(
          aiFaction,
          `During Granite Shear, ${aiPersona.name} braced ${bracedByAi} provinces and lost ${aiShearLosses} troops.`,
          'crisis'
        );
      }
    }

    // 2. AI Doctrine Decree
    const aiOwned = Object.values(workingMap).filter((t) => t.owner === aiFaction);
    if (aiOwned.length > 0) {
      if (aiFaction === 'torag') {
        const citadelTarget = aiOwned
          .filter((t) => !t.isCitadel)
          .sort(
            (a, b) =>
              scoreNodeThreatAndValue(b, aiFaction, aiPersonaId, workingMap) -
              scoreNodeThreatAndValue(a, aiFaction, aiPersonaId, workingMap)
          )[0];

        if (citadelTarget && aiRes >= 5 && (aiPersonaId === 'vael' || Math.random() < 0.55)) {
          aiRes -= 5;
          workingMap[citadelTarget.id] = {
            ...citadelTarget,
            isCitadel: true,
            stability: Math.min(100, citadelTarget.stability + 15),
          };
          setAiHighlightIds([citadelTarget.id]);
          setAiStatusText(`${aiPersona.name} raises a Keystone Citadel Wall at ${citadelTarget.name}!`);
          setTerritories({ ...workingMap });
          setResources((r) => ({ ...r, torag: aiRes }));
          soundFX.playAnvilClang();
          appendLog(aiFaction, `${aiPersona.name} fortified ${citadelTarget.name} into a d8 Citadel.`, 'decree');
          await delay(700);
          if (isCancelled()) return;
        } else {
          const safeTaxNode = aiOwned.find((t) => t.stability >= 55);
          if (safeTaxNode) {
            aiRes += 4;
            workingMap[safeTaxNode.id] = {
              ...safeTaxNode,
              stability: safeTaxNode.stability - 20,
            };
            setAiHighlightIds([safeTaxNode.id]);
            setAiStatusText(`${aiPersona.name} enforces a Debt-Lien on ${safeTaxNode.name} (+4 Silver).`);
            setTerritories({ ...workingMap });
            setResources((r) => ({ ...r, torag: aiRes }));
            appendLog(aiFaction, `${aiPersona.name} enforced a Debt-Lien at ${safeTaxNode.name} (+4 Silver).`, 'decree');
            await delay(700);
            if (isCancelled()) return;
          }
        }
      } else {
        // Kazgar AI Decree
        if (aiRes <= 3) {
          aiRes += 5;
          setAiStatusText(`${aiPersona.name} calls a Shared Loaf Feast (+5 Caloric Rations).`);
          setResources((r) => ({ ...r, kazgar: aiRes }));
          setCaloricBurnout((b) => ({ ...b, kazgar: false }));
          appendLog(aiFaction, `${aiPersona.name} held a Shared Loaf Feast (+5 Rations).`, 'decree');
          await delay(700);
          if (isCancelled()) return;
        } else {
          const markTarget = [...aiOwned].sort((a, b) => a.stability - b.stability)[0];
          if (markTarget && aiRes >= 3) {
            aiRes -= 3;
            workingMap[markTarget.id] = {
              ...markTarget,
              troops: markTarget.troops + 1,
              stability: Math.min(100, markTarget.stability + 25),
              hasHonestMark: true,
            };
            setAiHighlightIds([markTarget.id]);
            setAiStatusText(`${aiPersona.name} mints an Honest Mark Charter at ${markTarget.name}.`);
            setTerritories({ ...workingMap });
            setResources((r) => ({ ...r, kazgar: aiRes }));
            appendLog(aiFaction, `${aiPersona.name} minted Honest Marks at ${markTarget.name} (+25 Stability, +1 Troop).`, 'decree');
            await delay(700);
            if (isCancelled()) return;
          }
        }
      }
    }

    // 3. AI Deploy Reinforcements
    const rankedOwned = Object.values(workingMap)
      .filter((t) => t.owner === aiFaction)
      .sort(
        (a, b) =>
          scoreNodeThreatAndValue(b, aiFaction, aiPersonaId, workingMap) -
          scoreNodeThreatAndValue(a, aiFaction, aiPersonaId, workingMap)
      );

    if (rankedOwned.length > 0) {
      let pool = upkeep.reinforcements;
      let idx = 0;
      const deployedIds = new Set<string>();
      while (pool > 0) {
        const pick = rankedOwned[idx % Math.min(2, rankedOwned.length)];
        const give = Math.min(pool, Math.ceil(upkeep.reinforcements / 2));
        workingMap[pick.id] = {
          ...workingMap[pick.id],
          troops: workingMap[pick.id].troops + give,
        };
        deployedIds.add(pick.id);
        pool -= give;
        idx += 1;
      }

      // Optional Torag Citadel Conscription
      if (aiFaction === 'torag' && aiRes >= 5) {
        const frontCitadel = rankedOwned.find((t) => t.isCitadel && !t.conscriptedThisTurn);
        if (frontCitadel) {
          aiRes -= 3;
          workingMap[frontCitadel.id] = {
            ...workingMap[frontCitadel.id],
            troops: workingMap[frontCitadel.id].troops + 2,
            conscriptedThisTurn: true,
          };
          deployedIds.add(frontCitadel.id);
          setResources((r) => ({ ...r, torag: aiRes }));
        }
      }

      const depNames = Array.from(deployedIds)
        .map((id) => workingMap[id].shortName)
        .join(' & ');
      setAiHighlightIds(Array.from(deployedIds));
      setAiStatusText(`${aiPersona.name} deploys +${upkeep.reinforcements} troops to ${depNames}.`);
      setTerritories({ ...workingMap });
      soundFX.playClick();
      appendLog(aiFaction, `${aiPersona.name} reinforced ${depNames} (+${upkeep.reinforcements} troops).`, 'info');
      await delay(720);
      if (isCancelled()) return;
    }

    // 4. AI Tactical Offensives (scaled by Campaign Difficulty Tier)
    let attacksDone = 0;
    const maxAiAttacks =
      difficulty === 'greenhorn' ? 2 : difficulty === 'iron_ledger' ? 4 : 3;
    const aiUsedClusters = new Set<string>();

    while (attacksDone < maxAiAttacks) {
      if (isCancelled()) return;

      // Find best offensive pair
      let bestPair: { src: TerritoryState; tgt: TerritoryState; score: number } | null = null;

      Object.values(workingMap)
        .filter((t) => t.owner === aiFaction && t.troops >= 4)
        .forEach((src) => {
          getNeighbors(src.id, workingMap).forEach((nId) => {
            const tgt = workingMap[nId];
            if (!tgt || tgt.owner === aiFaction) return;
            const advantage = src.troops - tgt.troops;
            if (advantage < 1) return;

            let score = advantage * 4;
            if (tgt.isWorldEngine) {
              score += aiPersonaId === 'stonehand' ? 18 : 11;
              if (difficulty === 'iron_ledger') score += 10;
            }
            if (tgt.owner === playerFaction) score += 5;
            if (aiPersonaId === 'milicent' && src.tunnels.includes(tgt.id)) score += 12;
            if (aiPersonaId === 'grimslam' && tgt.isHavenOrFarmland) score += 8;

            if (!bestPair || score > bestPair.score) {
              bestPair = { src, tgt, score };
            }
          });
        });

      if (!bestPair) break;

      const { src, tgt } = bestPair as { src: TerritoryState; tgt: TerritoryState; score: number };

      // Check Kazgar AI thermodynamic ration cost for >1 attack per cluster
      if (aiFaction === 'kazgar') {
        const cKey = getKazgarClusterId(src.id, workingMap);
        if (aiUsedClusters.has(cKey)) {
          if (aiRes < 2) break;
          aiRes -= 2;
          setResources((r) => ({ ...r, kazgar: aiRes }));
        }
        aiUsedClusters.add(cKey);
      }

      attacksDone += 1;
      setAiHighlightIds([src.id, tgt.id]);
      const vanguard = src.troops - 1;

      if (tgt.owner === 'neutral') {
        // Resolve AI vs Neutral clash smoothly with visual log
        setAiStatusText(`${aiPersona.name} assaults neutral ${tgt.name} from ${src.name}!`);
        await delay(720);
        if (isCancelled()) return;

        let attLeft = vanguard;
        let defLeft = tgt.troops;
        let rNum = 0;

        while (attLeft > 0 && defLeft > 0) {
          rNum += 1;
          const aiStance = pickAIStance(aiPersonaId, aiFaction, aiRes, false);
          if (aiStance === 'CONDUIT_SURGE') aiRes = Math.max(0, aiRes - 2);
          const neuStance = pickAIStance(null, 'neutral', 0, tgt.isWorldEngine);

          const ex = resolveCombatExchange({
            roundNumber: rNum,
            committedTroops: attLeft,
            defenderTroops: defLeft,
            attackerFaction: aiFaction,
            defenderFaction: 'neutral',
            attackerStance: aiStance,
            defenderStance: neuStance,
            targetNode: tgt,
            isTargetLivingArch: false,
            livingArchGroundedUsed: false,
            caloricBurnoutActive: aiFaction === 'kazgar' && aiRes === 0,
          });
          attLeft = ex.nextCommittedTroops;
          defLeft = ex.nextDefenderTroops;
          if (attLeft === 1 && defLeft >= 3) break; // Tactical withdrawal
        }

        if (defLeft <= 0) {
          workingMap = {
            ...workingMap,
            [src.id]: { ...src, troops: 1 },
            [tgt.id]: {
              ...tgt,
              owner: aiFaction,
              troops: Math.max(1, attLeft),
              stability: aiFaction === 'kazgar' ? 65 : 55,
            },
          };
          soundFX.playAnvilClang();
          appendLog(
            aiFaction,
            `${aiPersona.name} captured ${tgt.name} with ${Math.max(1, attLeft)} troops.`,
            'combat'
          );
        } else {
          workingMap = {
            ...workingMap,
            [src.id]: { ...src, troops: 1 + attLeft },
            [tgt.id]: { ...tgt, troops: defLeft },
          };
          soundFX.playDiceClatter();
          appendLog(
            aiFaction,
            `${aiPersona.name}'s assault on ${tgt.name} stalled (${defLeft} neutral garrison held).`,
            'combat'
          );
        }

        setTerritories({ ...workingMap });
        setResources((r) => ({ ...r, [aiFaction]: aiRes }));
        if (evaluateAndApplyVictory(workingMap, turn, false)) return;
        await delay(650);
      } else {
        // AI attacks PLAYER -> Interactive RPS Defense Modal!
        setAiStatusText(`${aiPersona.name} marches ${vanguard} troops against your garrison at ${tgt.name}!`);
        workingMap = {
          ...workingMap,
          [src.id]: { ...src, troops: 1 },
        };
        setTerritories({ ...workingMap });
        soundFX.playAnvilClang();
        triggerGamepadRumble(160, 0.4, 0.6);

        const defenseOutcome = await new Promise<{
          updatedTerritories: Record<string, TerritoryState>;
          aiResLeft: number;
        }>((resolve) => {
          aiDefenseResolverRef.current = resolve;
          setCombat({
            isOpen: true,
            attackerFaction: aiFaction,
            defenderFaction: playerFaction,
            isPlayerAttacking: false,
            isPlayerDefending: true,
            sourceId: src.id,
            targetId: tgt.id,
            committedTroops: vanguard,
            defenderTroops: tgt.troops,
            step: 'STANCE',
            selectedStance: 'HEAVY_PRESS',
            livingArchGroundedUsed: false,
            extraCaloricCostPaid: true,
            caloricBurnoutActive: aiFaction === 'kazgar' && aiRes === 0,
            lastRound: null,
            roundCount: 0,
          });
        });

        if (isCancelled()) return;
        workingMap = defenseOutcome.updatedTerritories;
        aiRes = defenseOutcome.aiResLeft;
        if (evaluateAndApplyVictory(workingMap, turn, false)) return;
        await delay(500);
      }
    }

    // 5. AI Fortify Move
    const interiorNode = Object.values(workingMap).find(
      (t) =>
        t.owner === aiFaction &&
        t.troops >= 3 &&
        getNeighbors(t.id, workingMap).every((nId) => workingMap[nId]?.owner === aiFaction)
    );
    if (interiorNode) {
      const cluster = getConnectedFriendlyCluster(interiorNode.id, workingMap);
      const bestFront = cluster
        .map((id) => workingMap[id])
        .filter((t) => t && t.id !== interiorNode.id)
        .sort(
          (a, b) =>
            scoreNodeThreatAndValue(b, aiFaction, aiPersonaId, workingMap) -
            scoreNodeThreatAndValue(a, aiFaction, aiPersonaId, workingMap)
        )[0];

      if (bestFront) {
        const xfer = interiorNode.troops - 1;
        workingMap = {
          ...workingMap,
          [interiorNode.id]: { ...interiorNode, troops: 1 },
          [bestFront.id]: { ...bestFront, troops: bestFront.troops + xfer },
        };
        setAiHighlightIds([interiorNode.id, bestFront.id]);
        setAiStatusText(
          `${aiPersona.name} fortifies ${bestFront.name} (+${xfer} troops from ${interiorNode.shortName}).`
        );
        setTerritories({ ...workingMap });
        appendLog(
          aiFaction,
          `${aiPersona.name} moved ${xfer} troops from ${interiorNode.name} to ${bestFront.name}.`,
          'info'
        );
        await delay(650);
        if (isCancelled()) return;
      }
    }

    setAiHighlightIds([]);

    // 6. End of Full Season Check (Turn 12 Sovereign Weight OR Advance to Next Season)
    if (turn >= MAX_TURNS) {
      evaluateAndApplyVictory(workingMap, turn, true);
      return;
    }

    const nextTurn = turn + 1;
    const playerResNow = latestResourcesRef.current[playerFaction];
    const playerUpkeep = calculateFactionUpkeep(playerFaction, playerResNow, workingMap, false);

    workingMap = playerUpkeep.updatedTerritories;
    const newPlayerRes = playerUpkeep.newResources;

    const updatedResourcesForTurn: Record<FactionId, number> = {
      ...latestResourcesRef.current,
      [aiFaction]: aiRes,
      [playerFaction]: newPlayerRes,
    };
    const updatedBurnoutForTurn: Record<FactionId, boolean> = {
      torag: false,
      kazgar:
        playerFaction === 'kazgar'
          ? newPlayerRes === 0
          : aiFaction === 'kazgar'
            ? aiRes === 0
            : false,
    };

    setTurn(nextTurn);
    setTerritories(workingMap);
    setResources(updatedResourcesForTurn);
    setCaloricBurnout(updatedBurnoutForTurn);
    setReinforcementsLeft(playerUpkeep.reinforcements);
    setDeployCount(playerUpkeep.reinforcements);
    setDecreeUsedThisTurn(false);
    setFortifyUsedThisTurn(false);
    setHasCombatOccurredThisTurn(false);
    setKazgarClusterAttacks({});
    setFortifySnapshot(null);
    setAiStatusText('');

    playerUpkeep.strikes.forEach((st) => {
      soundFX.playGraniteShear();
      appendLog(
        'torag',
        `Worker Strike erupted at ${st.name}! Lost ${st.lostTroops} garrison and flipped to ${formatFactionName(st.flippedTo)}.`,
        'strike',
        nextTurn
      );
    });

    appendLog(
      'tor_world',
      `Season ${nextTurn} (${SEASON_NAMES[nextTurn - 1]}): +${playerUpkeep.reinforcements} reinforcements, +${playerUpkeep.resourceDelta} ${
        playerFaction === 'torag' ? 'Silver' : 'Rations'
      }.`,
      'info',
      nextTurn
    );

    if (evaluateAndApplyVictory(workingMap, nextTurn, false)) return;

    // Trigger Granite Shear Crisis on Seasons 4, 8, and 12!
    if (nextTurn === 4 || nextTurn === 8 || nextTurn === 12) {
      const shearItems = buildGraniteShearItems(playerFaction, workingMap);
      setCrisis({
        isOpen: true,
        turn: nextTurn,
        seasonName: SEASON_NAMES[nextTurn - 1],
        items: shearItems,
      });
      setPhase('CRISIS');
      soundFX.playGraniteShear();
      triggerGamepadRumble(200, 0.4, 0.65);
    } else {
      setDeploySnapshot({
        territories: workingMap,
        resources: updatedResourcesForTurn,
        caloricBurnout: updatedBurnoutForTurn,
        reinforcementsLeft: playerUpkeep.reinforcements,
        decreeUsedThisTurn: false,
      });
      setPhase('DEPLOY');
      soundFX.playAnvilClang();
    }
  }, [
    aiFaction,
    aiPersona.name,
    aiPersonaId,
    difficulty,
    turn,
    playerFaction,
    appendLog,
    evaluateAndApplyVictory,
  ]);

  // Advance Player Phase
  const handleAdvancePhase = useCallback(() => {
    if (combat.isOpen || crisis.isOpen || victory) return;
    if (phase === 'DEPLOY') {
      if (reinforcementsLeft > 0) return;
      setPhase('ATTACK');
      setSelectedTargetId(null);
      soundFX.playAnvilClang();
    } else if (phase === 'ATTACK') {
      setFortifySnapshot(territories);
      setPhase('FORTIFY');
      setSelectedTargetId(null);
      soundFX.playAnvilClang();
    } else if (phase === 'FORTIFY') {
      soundFX.playAnvilClang();
      runAICommanderTurn();
    }
  }, [
    combat.isOpen,
    crisis.isOpen,
    victory,
    phase,
    reinforcementsLeft,
    territories,
    runAICommanderTurn,
  ]);

  // Go Back to Previous Phase (allowed at each phase as long as no actual combat has occurred)
  const canGoBackPhase = useMemo(
    () => !hasCombatOccurredThisTurn && (phase === 'ATTACK' || phase === 'FORTIFY'),
    [hasCombatOccurredThisTurn, phase]
  );

  const canResetDeployChanges = useMemo(() => {
    if (hasCombatOccurredThisTurn || !deploySnapshot) return false;
    if (territories !== deploySnapshot.territories) return true;
    if (reinforcementsLeft !== deploySnapshot.reinforcementsLeft) return true;
    if (decreeUsedThisTurn !== deploySnapshot.decreeUsedThisTurn) return true;
    if (resources[playerFaction] !== deploySnapshot.resources[playerFaction]) return true;
    return false;
  }, [
    hasCombatOccurredThisTurn,
    deploySnapshot,
    territories,
    reinforcementsLeft,
    decreeUsedThisTurn,
    resources,
    playerFaction,
  ]);

  const handleResetDeployChanges = useCallback(() => {
    if (hasCombatOccurredThisTurn || !deploySnapshot || phase !== 'DEPLOY') return;
    setTerritories(deploySnapshot.territories);
    setResources(deploySnapshot.resources);
    setCaloricBurnout(deploySnapshot.caloricBurnout);
    setReinforcementsLeft(deploySnapshot.reinforcementsLeft);
    setDeployCount(deploySnapshot.reinforcementsLeft);
    setDecreeUsedThisTurn(deploySnapshot.decreeUsedThisTurn);
    setSelectedTargetId(null);
    soundFX.playClick();
    appendLog(playerFaction, 'Reset Deploy Phase placements to make adjustments.', 'info');
  }, [hasCombatOccurredThisTurn, deploySnapshot, phase, playerFaction, appendLog]);

  const handleGoBackPhase = useCallback(() => {
    if (combat.isOpen || crisis.isOpen || victory || hasCombatOccurredThisTurn) return;

    if (phase === 'FORTIFY') {
      if (fortifySnapshot) {
        setTerritories(fortifySnapshot);
      }
      setFortifyUsedThisTurn(false);
      setSelectedTargetId(null);
      setPhase('ATTACK');
      soundFX.playClick();
      appendLog(playerFaction, 'Returned to Offensives phase.', 'info');
    } else if (phase === 'ATTACK') {
      setSelectedTargetId(null);
      setPhase('DEPLOY');
      soundFX.playClick();
      appendLog(playerFaction, 'Returned to Deploy & Decree phase to make changes.', 'info');
    }
  }, [
    combat.isOpen,
    crisis.isOpen,
    victory,
    hasCombatOccurredThisTurn,
    phase,
    fortifySnapshot,
    playerFaction,
    appendLog,
  ]);

  // Directional Reticle Navigation for Controller
  const moveCursorByVector = useCallback(
    (dx: number, dy: number) => {
      if (screen === 'TITLE') {
        if (Math.abs(dx) > Math.abs(dy)) {
          const nextFac: FactionId = dx < 0 ? 'torag' : 'kazgar';
          setPlayerFaction(nextFac);
          setAiPersonaId(nextFac === 'torag' ? 'grimslam' : 'stonehand');
          soundFX.playClick();
        } else {
          const enemyFac: FactionId = playerFaction === 'torag' ? 'kazgar' : 'torag';
          const opts = Object.values(AI_PERSONAS).filter((p) => p.faction === enemyFac);
          const curIdx = opts.findIndex((o) => o.id === aiPersonaId);
          const nextIdx = (curIdx + 1) % opts.length;
          setAiPersonaId(opts[nextIdx].id);
          soundFX.playClick();
        }
        return;
      }

      if (combat.isOpen && combat.step === 'STANCE') {
        const order: StanceId[] = ['HEAVY_PRESS', 'LEDGER_BREAD', 'CONDUIT_SURGE'];
        const cur = order.indexOf(combat.selectedStance ?? 'HEAVY_PRESS');
        const step = dx >= 0 ? 1 : -1;
        const next = order[(cur + step + order.length) % order.length];
        if (next === 'CONDUIT_SURGE' && resources[playerFaction] < 2) return;
        setCombat((prev) => ({ ...prev, selectedStance: next }));
        soundFX.playClick();
        return;
      }

      if (combat.isOpen || crisis.isOpen || codexOpen) return;

      const curr = territories[cursorNodeId] ?? Object.values(territories)[0];
      if (!curr) return;

      let bestId: string | null = null;
      let bestScore = -Infinity;

      Object.values(territories).forEach((cand) => {
        if (cand.id === curr.id) return;
        const vx = cand.x - curr.x;
        const vy = cand.y - curr.y;
        const dist = Math.hypot(vx, vy);
        if (dist < 1) return;
        const cos = (vx * dx + vy * dy) / dist;
        if (cos < 0.32) return;
        const score = cos * 220 - dist * 0.45;
        if (score > bestScore) {
          bestScore = score;
          bestId = cand.id;
        }
      });

      if (bestId) {
        setCursorNodeId(bestId);
        soundFX.playClick();
      }
    },
    [
      screen,
      playerFaction,
      aiPersonaId,
      combat.isOpen,
      combat.step,
      combat.selectedStance,
      crisis.isOpen,
      codexOpen,
      territories,
      cursorNodeId,
      resources,
    ]
  );

  // Wire HTML5 Gamepad API Callbacks
  const { gamepadConnected } = useGamepad({
    onNavigate: moveCursorByVector,
    onConfirm: () => {
      if (archiveModalOpen) {
        setArchiveModalOpen(false);
        return;
      }
      if (codexOpen) {
        setCodexOpen(false);
        return;
      }
      if (screen === 'TITLE') {
        startNewCampaign();
        return;
      }
      if (victory) {
        startNewCampaign();
        return;
      }
      if (crisis.isOpen) {
        handleConfirmGraniteShear();
        return;
      }
      if (combat.isOpen) {
        if (combat.step === 'COMMIT') handleConfirmCommitment();
        else if (combat.step === 'STANCE' || combat.step === 'RESULT') executeSingleCombatRound();
        else handleRetreatOrCloseCombat();
        return;
      }
      if (
        phase === 'DEPLOY' &&
        selectedSourceId === cursorNodeId &&
        territories[cursorNodeId]?.owner === playerFaction &&
        reinforcementsLeft > 0
      ) {
        handleDeployTroops(Math.min(deployCount, reinforcementsLeft));
        return;
      }
      if (
        phase === 'FORTIFY' &&
        selectedSourceId &&
        selectedTargetId === cursorNodeId &&
        !fortifyUsedThisTurn
      ) {
        handleExecuteFortify();
        return;
      }
      handleSelectMapNode(cursorNodeId);
    },
    onCancel: () => {
      if (archiveModalOpen) {
        setArchiveModalOpen(false);
        return;
      }
      if (codexOpen) {
        setCodexOpen(false);
        return;
      }
      if (combat.isOpen) {
        if (combat.isPlayerAttacking || combat.step === 'CONQUERED' || combat.step === 'REPELLED') {
          handleRetreatOrCloseCombat();
        }
        return;
      }
      setSelectedSourceId(null);
      setSelectedTargetId(null);
    },
    onButtonX: () => {
      if (combat.isOpen && combat.step === 'STANCE') {
        setCombat((prev) => ({ ...prev, selectedStance: 'HEAVY_PRESS' }));
        soundFX.playClick();
      }
    },
    onButtonY: () => {
      if (combat.isOpen && combat.step === 'STANCE') {
        setCombat((prev) => ({ ...prev, selectedStance: 'LEDGER_BREAD' }));
        soundFX.playClick();
      }
    },
    onBumpLeft: () => {
      if (combat.isOpen && combat.step === 'COMMIT') {
        setCombat((prev) => ({
          ...prev,
          committedTroops: Math.max(1, prev.committedTroops - 1),
        }));
      } else if (phase === 'DEPLOY') {
        setDeployCount((c) => Math.max(1, c - 1));
      } else if (phase === 'FORTIFY') {
        setFortifyCount((c) => Math.max(1, c - 1));
      }
    },
    onBumpRight: () => {
      if (combat.isOpen && combat.step === 'STANCE') {
        if (resources[playerFaction] >= 2) {
          setCombat((prev) => ({ ...prev, selectedStance: 'CONDUIT_SURGE' }));
          soundFX.playClick();
        }
      } else if (combat.isOpen && combat.step === 'COMMIT') {
        const src = territories[combat.sourceId];
        const maxC = src ? Math.max(1, src.troops - 1) : 1;
        setCombat((prev) => ({
          ...prev,
          committedTroops: Math.min(maxC, prev.committedTroops + 1),
        }));
      } else if (phase === 'DEPLOY') {
        setDeployCount((c) => Math.min(Math.max(1, reinforcementsLeft), c + 1));
      } else if (phase === 'FORTIFY' && selectedSourceId) {
        const maxF = Math.max(1, (territories[selectedSourceId]?.troops ?? 2) - 1);
        setFortifyCount((c) => Math.min(maxF, c + 1));
      }
    },
    onStart: () => {
      if (screen === 'TITLE') startNewCampaign();
      else handleAdvancePhase();
    },
  });

  // Laptop Keyboard Shortcuts (CombatModal owns its own window hotkeys when combat.isOpen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (archiveModalOpen) {
          setArchiveModalOpen(false);
          return;
        }
        if (codexOpen) {
          setCodexOpen(false);
          return;
        }
        if (screen === 'PLAYING' && !combat.isOpen) {
          setSelectedSourceId(null);
          setSelectedTargetId(null);
        }
        return;
      }

      if (screen !== 'PLAYING' || combat.isOpen || archiveModalOpen || codexOpen) return;

      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return;

      if ((e.key === 'e' || e.key === 'E') && !crisis.isOpen && !victory) {
        handleAdvancePhase();
      }

      if (e.key === 'Backspace' && !crisis.isOpen && !victory && canGoBackPhase) {
        e.preventDefault();
        handleGoBackPhase();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    archiveModalOpen,
    codexOpen,
    combat.isOpen,
    crisis.isOpen,
    victory,
    canGoBackPhase,
    handleAdvancePhase,
    handleGoBackPhase,
  ]);

  // Derived HUD & Vault metrics
  const unlockedChronicleCount = useMemo(
    () => computeUnlockedChronicleCount(archiveProgress),
    [archiveProgress]
  );

  const playerOwnedNodes = useMemo(
    () => Object.values(territories).filter((t) => t.owner === playerFaction),
    [territories, playerFaction]
  );
  const playerEnginesHeld = useMemo(
    () => playerOwnedNodes.filter((t) => t.isWorldEngine).length,
    [playerOwnedNodes]
  );
  const playerStableCount = useMemo(
    () => playerOwnedNodes.filter((t) => t.stability >= 40).length,
    [playerOwnedNodes]
  );

  if (screen === 'TITLE') {
    return (
      <>
        <TitleScreen
          selectedFaction={playerFaction}
          onSelectFaction={setPlayerFaction}
          selectedPersona={aiPersonaId}
          onSelectPersona={setAiPersonaId}
          selectedDifficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          unlockedChronicleCount={unlockedChronicleCount}
          onOpenArchive={() => setArchiveModalOpen(true)}
          onStartGame={startNewCampaign}
          onOpenCodex={() => setCodexOpen(true)}
          muted={muted}
          onToggleMute={toggleMute}
          gamepadConnected={gamepadConnected}
        />
        <TheologyCodexModal
          isOpen={codexOpen}
          onClose={() => setCodexOpen(false)}
          onReplayTurn1Coach={handleReplayTurn1Coach}
        />
        <ChainbreakArchiveModal
          isOpen={archiveModalOpen}
          onClose={() => setArchiveModalOpen(false)}
          chronicles={archiveChronicles}
          progress={archiveProgress}
          onRestoreSealCode={handleRestoreSealCode}
        />
      </>
    );
  }

  return (
    <div className="h-dvh w-full bg-[#141417] text-slate-100 flex flex-col overflow-hidden">
      {/* Compact 3-Zone Strategy HUD Header */}
      <header className="h-12 sm:h-14 px-3 sm:px-6 bg-gradient-to-b from-[#1a1b22] to-[#121318] border-b border-amber-500/20 shadow-[0_6px_24px_rgba(0,0,0,0.45)] flex items-center justify-between gap-3 sm:gap-6 shrink-0 z-20">
        {/* Zone 1: Compact Unbroken Press Crest + Faction Emblem + Brand Short Title */}
        <div className="flex items-center gap-2 shrink-0">
          <UnbrokenPressLogo variant="compact" />
          <FactionBadgeIcon owner={playerFaction} className="w-5 h-5 hidden sm:block shrink-0" />
          <span className="font-display text-xs sm:text-base font-bold text-slate-100 whitespace-nowrap shrink-0">
            {BRAND_CONFIG.shortTitle}
          </span>
        </div>

        {/* Zone 2: Clean Unboxed Tabular Campaign Metrics */}
        <div className="flex items-center gap-2 sm:gap-3.5 text-xs sm:text-sm font-mono tabular-nums text-slate-300 overflow-x-auto no-scrollbar">
          <span className="whitespace-nowrap shrink-0">
            <span className="text-slate-400 font-sans">Season</span>{' '}
            <strong className="text-amber-300">{turn}</strong>/{MAX_TURNS}
          </span>
          <span aria-hidden="true" className="text-stone-600">
            ·
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
            {playerFaction === 'torag' ? (
              <Coins className="w-3.5 h-3.5 text-[#eab308]" />
            ) : (
              <Wheat className="w-3.5 h-3.5 text-[#ef4444]" />
            )}
            <strong className="text-slate-100">{resources[playerFaction]}</strong>
            <span className="hidden sm:inline font-sans text-slate-400">
              {playerFaction === 'torag' ? 'Silver' : 'Rations'}
            </span>
          </span>
          <span aria-hidden="true" className="text-stone-600">
            ·
          </span>
          <span
            className="whitespace-nowrap shrink-0"
            title="Hold 2+ World Engines & 11+ Stable Provinces to win"
          >
            <span className="font-sans text-slate-400">Engines</span>{' '}
            <strong className="text-amber-400">{playerEnginesHeld}</strong>/3
          </span>
          <span aria-hidden="true" className="hidden md:inline text-stone-600">
            ·
          </span>
          <span className="hidden md:inline whitespace-nowrap shrink-0">
            <span className="font-sans text-slate-400">Stable</span>{' '}
            <strong className="text-slate-100">{playerStableCount}</strong>/11
          </span>
          {gamepadConnected && (
            <>
              <span aria-hidden="true" className="hidden xl:inline text-stone-600">
                ·
              </span>
              <span className="hidden xl:inline-flex items-center gap-1.5 text-amber-400 font-sans text-xs whitespace-nowrap shrink-0">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Controller Active</span>
              </span>
            </>
          )}
        </div>

        {/* Zone 3: AI Turn Speed Segmented Control + Archive Vault + Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Persistent AI Turn Speed Control (1x · 2x · Fast) */}
          <div
            className="hidden md:inline-flex items-center gap-0.5 p-0.5 bg-[#1c1c22] border border-stone-800 rounded-lg"
            role="group"
            aria-label="Rival AI Turn Speed"
            title="Rival AI Turn Speed"
          >
            {(
              [
                { id: '1x', label: '1x' },
                { id: '2x', label: '2x' },
                { id: 'fast', label: 'Fast' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSetAiSpeed(opt.id)}
                className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aiSpeed === opt.id
                    ? 'bg-[#d97706] text-stone-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setArchiveModalOpen(true)}
            className="px-2.5 py-1.5 text-xs font-mono font-medium text-[#e5c158] hover:text-amber-200 bg-[#1c1c22] hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            title="Open Chainbreak Archive Prequel Vault"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-sans">Archive Vault</span>
            <span className="tabular-nums">({unlockedChronicleCount}/7)</span>
          </button>

          <button
            type="button"
            onClick={() => setCodexOpen(true)}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#1c1c22] hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            title="Theology Codex & Controls"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Codex</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 text-slate-300 hover:text-white bg-[#1c1c22] hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors cursor-pointer"
            aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              campaignRunIdRef.current += 1;
              setScreen('TITLE');
            }}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#1c1c22] hover:bg-stone-800 border border-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
            title="Return to Setup Screen"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Interactive SVG Map + Command Panel / Mobile Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 relative pb-12 lg:pb-0">
        <main className="flex-1 min-h-0 relative">
          <TorMap
            territories={territories}
            playerFaction={playerFaction}
            phase={phase}
            selectedSourceId={selectedSourceId}
            selectedTargetId={selectedTargetId}
            cursorNodeId={cursorNodeId}
            aiHighlightIds={aiHighlightIds}
            gamepadConnected={gamepadConnected}
            mapShaking={mapShaking}
            onSelectNode={handleSelectMapNode}
          />
        </main>

        <CommandPanel
          playerFaction={playerFaction}
          aiPersona={aiPersona}
          turn={turn}
          phase={phase}
          playerResources={resources[playerFaction]}
          reinforcementsLeft={reinforcementsLeft}
          decreeUsedThisTurn={decreeUsedThisTurn}
          fortifyUsedThisTurn={fortifyUsedThisTurn}
          caloricBurnout={caloricBurnout[playerFaction]}
          selectedSource={selectedSourceId ? territories[selectedSourceId] ?? null : null}
          selectedTarget={selectedTargetId ? territories[selectedTargetId] ?? null : null}
          territories={territories}
          deployCount={deployCount}
          onSetDeployCount={setDeployCount}
          fortifyCount={fortifyCount}
          onSetFortifyCount={setFortifyCount}
          onDeployTroops={handleDeployTroops}
          onConscriptCitadelLevies={handleConscriptCitadelLevies}
          onToggleHighTithe={handleToggleHighTithe}
          onExecuteDecree={handleExecuteDecree}
          onExecuteFortify={handleExecuteFortify}
          onClearSelection={() => {
            setSelectedSourceId(null);
            setSelectedTargetId(null);
          }}
          onAdvancePhase={handleAdvancePhase}
          canGoBackPhase={canGoBackPhase}
          hasCombatOccurredThisTurn={hasCombatOccurredThisTurn}
          canResetDeployChanges={canResetDeployChanges}
          onGoBackPhase={handleGoBackPhase}
          onResetDeployChanges={handleResetDeployChanges}
          aiStatusText={aiStatusText}
          aiSpeed={aiSpeed}
          onSetAiSpeed={handleSetAiSpeed}
          showTurn1Coach={showTurn1Coach}
          onDismissTurn1Coach={handleDismissTurn1Coach}
          chronicle={chronicle}
          gamepadConnected={gamepadConnected}
          nextOffensiveExtraCost={nextOffensiveExtraCost}
        />
      </div>

      {/* Tactical RPS + Risk Dice Combat Modal */}
      <CombatModal
        combat={combat}
        territories={territories}
        playerResources={resources[playerFaction]}
        gamepadConnected={gamepadConnected}
        diceAnimating={diceAnimating}
        extraOffensiveCost={
          combat.sourceId ? getExtraOffensiveCost(combat.sourceId, territories) : 0
        }
        onAdjustCommitment={(delta) => {
          const src = territories[combat.sourceId];
          const maxC = src ? Math.max(1, src.troops - 1) : 1;
          setCombat((prev) => ({
            ...prev,
            committedTroops: Math.max(1, Math.min(maxC, prev.committedTroops + delta)),
          }));
        }}
        onSetCommitment={(val) =>
          setCombat((prev) => ({
            ...prev,
            committedTroops: val,
          }))
        }
        onConfirmCommitment={handleConfirmCommitment}
        onSelectStance={(stance) => {
          setCombat((prev) => ({ ...prev, selectedStance: stance }));
          soundFX.playClick();
        }}
        onRollRound={() => executeSingleCombatRound()}
        onBlitz={handleBlitzCombat}
        onChangeStanceNextRound={() =>
          setCombat((prev) => ({
            ...prev,
            step: 'STANCE',
          }))
        }
        onRetreatOrClose={handleRetreatOrCloseCombat}
      />

      {/* Seasons 4, 8, and 12 Granite Shear Crisis Modal */}
      <GraniteShearModal
        crisis={crisis}
        playerFaction={playerFaction}
        playerResources={resources[playerFaction]}
        gamepadConnected={gamepadConnected}
        onToggleBrace={handleToggleCrisisBrace}
        onBraceAllAffordable={handleBraceAllAffordable}
        onConfirmCrisis={handleConfirmGraniteShear}
      />

      {/* Campaign Victory / Sovereign Weight Summary Modal */}
      <VictoryModal
        victory={victory}
        playerFaction={playerFaction}
        unlockReport={lastVictoryUnlockReport}
        unlockedChronicleCount={unlockedChronicleCount}
        onOpenArchive={() => setArchiveModalOpen(true)}
        onPlayAgain={startNewCampaign}
      />

      {/* How to Play & Theology Codex Modal */}
      <TheologyCodexModal
        isOpen={codexOpen}
        onClose={() => setCodexOpen(false)}
        onReplayTurn1Coach={handleReplayTurn1Coach}
      />

      {/* 7-Win Chainbreak Archive Prequel Vault Modal */}
      <ChainbreakArchiveModal
        isOpen={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        chronicles={archiveChronicles}
        progress={archiveProgress}
        onRestoreSealCode={handleRestoreSealCode}
      />
    </div>
  );
}
