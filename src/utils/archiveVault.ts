/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import { BRAND_CONFIG } from '../config/brandConfig';
import { AIPersonaId, FactionId } from '../types/game';

export const ARCHIVE_STORAGE_KEY = 'unbroken_archive_wins_v1';

export type ArchiveChronicleStatus = 'live' | 'upcoming';

export interface ArchiveChronicle {
  id: number;
  romanNumeral: string;
  status: ArchiveChronicleStatus;
  title: string;
  subtitle: string;
  downloadUrl: string;
  teaser: string;
  classifiedExcerpt?: string;
}

export interface ArchiveProgressState {
  campaignWins: number;
  defeatedCommanders: AIPersonaId[];
  victoriousCovenants: FactionId[];
  dualCovenantBonusClaimed: boolean;
  restoredSealTier: number;
  verifiedSealCode?: string;
}

export interface VictoryUnlockReport {
  previousUnlockedCount: number;
  newUnlockedCount: number;
  newlyUnlockedIds: number[];
  dualCovenantBonusJustEarned: boolean;
}

// SHA-256 hex digests of normalized (.trim().toLowerCase()) 4-Word Backup Passphrases for Tiers 1–7
export const BACKUP_SEAL_HASHES: Record<number, string> = {
  1: 'cae7bee2698daca0440dcf899c600ff3bf12181808137b82b9359214cac39ba6',
  2: '71da485163640dd843cd32552882a73391cec4b9cf831cd4b99a4037a0a4f963',
  3: 'b61b3719a8d86312fecc7a1be347dc83b12db774831d7e019d37463f13681e65',
  4: '0ee5115b33c12468827a0deb5d9a8f9570c3409248617f007589e9d376b744fd',
  5: 'cd32a99b622365525831ccd655429d66b81c695f4ff24813a62ebc7c560ec270',
  6: '1aed9227023116c31540043553a1b04d7ecb90613f6d5a50e3e39c6585682034',
  7: '79c59f5eceb7dd027adb640071449346cfe474c41395644ce72ff10b79a000ab',
};

export const DEFAULT_ARCHIVE_CHRONICLES: ArchiveChronicle[] = [
  {
    id: 1,
    romanNumeral: 'I',
    status: 'live',
    title: 'The Law of the Haul',
    subtitle: 'Wainwright Family Origin',
    downloadUrl: 'https://dl.bookfunnel.com/5aynh3jste',
    teaser:
      "Seven winters before the Broken Axle crash, master hauler Danek Wainwright, twelve-year-old Milicent, and four-year-old Eli defy Bailiff Hurn's rigged foreclosure writ and lead forty neighbor wagons up the blizzard-swept cliffs of the Singing Cut.",
  },
  {
    id: 2,
    romanNumeral: 'II',
    status: 'live',
    title: 'The Spill at the High Seam',
    subtitle: 'Grimslam Goldvain Origin',
    downloadUrl: 'https://books.bookfunnel.com/human-written-novels/8uec0cr79u', // replace with direct standalone BookFunnel link anytime
    teaser:
      "Before Grimslam bore the five-link scar across his cheek, uncover the tragic cost of King Thrain's star-iron armor, the scalding banquet that broke a royal clan, and the night the living chain was cast.",
  },
  {
    id: 3,
    romanNumeral: 'III',
    status: 'upcoming',
    title: "Whisper's Edge",
    subtitle: 'Isadora ("Izzy") Origin',
    downloadUrl: '',
    teaser:
      'How a starving street runner in the drowned alleys of Mudskip claimed the bone-handled dagger Whisper and swore never to leave another kid behind.',
    classifiedExcerpt:
      'LOW GUT NIGHT-WATCH DISPATCH — THIRD BELL, SLEET TIDE: Bailiff-Clerk Morv reports the Tide-Gate scale-house lockbox breached from the rafters without a single ward-chime tripped. Missing: three brass forfeiture seals, twelve silver tally-scrips, and the confiscated bone-hilted skinning blade catalogued under Dockside Writ #409. Halfway down Eel-Skin Alley, patrolmen recovered little Tommy’s torn red wool vest snagged dry beneath a tarpaulin awning, wrapped around two warm barley loaves and a chalked dock-mark on the piling—three linked arches over an open palm. Witness on the oyster-barge claims a barefoot girl no heavier than a wet rope-coil vaulted the canal sluice as the watch-horns sounded, bright bone steel tucked at her belt, vanishing across the wet slate roofs before the lanterns cleared the fog.',
  },
  {
    id: 4,
    romanNumeral: 'IV',
    status: 'upcoming',
    title: 'Shaft Three',
    subtitle: 'Brom Ironhand Origin',
    downloadUrl: '',
    teaser:
      'Thirty-five winters ago beneath the Iron Ridge: rotten spruce shoring-timbers, a suppressed safety ledger, and the strike that cost a master mason his eye and forged his iron resolve.',
    classifiedExcerpt:
      'CROWN CUT FOREMAN’S INSPECTION SLATE — ENTRY 88-B (SUPPRESSED): High-Seat auditors ordered the third-tier ironwood cribbing pulled from Gallery Six to timber the Councilor’s new smelting flue, substituting green bog-spruce already weeping sour resin under a forty-ton granite shelf. Master Mason Brom set his plumb-bob on the wet sill, chalked CONDEMNED across the haul-gate, and refused the hoist key while thirty picks were still working below the sump-line. When Bailiff-Guards swung leaded staves to clear the collar-beam, Brom wedged his own shoulder and iron pry-bar beneath the buckling cap-stone until the last boy cleared the cage. The spruce split like pistol-shot; granite splinters took his left eye, yet every miner walked into daylight breathing.',
  },
  {
    id: 5,
    romanNumeral: 'V',
    status: 'upcoming',
    title: "The Butcher's Weight",
    subtitle: 'Grok Origin',
    downloadUrl: '',
    teaser:
      "Inside the syndicate pit-camps, a gentle seven-foot half-orc baker's apprentice learns pebble-arithmetic in the dirt so High-Seat clerks can never cheat his crew's bread ration again.",
    classifiedExcerpt:
      'THIRD UNBONDED SUMP-CAMP RATION FRAGMENT (CHARCOAL ON FLOUR SACK): Sixriver gravel-stones equal one honest pound of dry mill-barley when balanced on an oak paddle-handle. For three freezes, Clerk Venn’s stamped brass two-pound counterweight rang hollow when Grok set it beside the hearth-trough. Tonight, after the ovens cooled, Grok pried the lead plug from the clerk’s brass bell-weight with his thumb: four ounces shaved hollow from the core—nineteen loaves stolen from the night-shift pit-crew every week while boys fainted on the slag-ramps. Grok baked nineteen extra hearth-rounds before dawn, stacked the hollowed brass weight split open atop the bailiff’s ledger, and sat cross-legged before the bakehouse door with his rolling-beam across his knees.',
  },
  {
    id: 6,
    romanNumeral: 'VI',
    status: 'upcoming',
    title: "The High Rigger's Line",
    subtitle: 'Stone-Kin Goliath Origin',
    downloadUrl: '',
    teaser:
      "High above the freezing mountain chasms, Goliath riggers drive star-iron pitons into sheer basalt to span a thirty-league conduit no lord's whip could ever build.",
    classifiedExcerpt:
      'STAR-IRON SPAN CHARTER LOG — ANCHOR STATION SEVEN, WIND-LOAD 9: Ice-rime thickened four fingers deep along the primary hawser at daybreak; canyon updrafts tore the High Council’s survey cage clean off its brassackle into the white gorge. Below on the warm abutment, overseers shouted to lash double slave-gangs to the capstan, ignorant that cold-short iron snaps under jerky whip-hauls. Lead Rigger Kael-Vorn cut the bailiff’s signal horn, tied six Stone-Kin climbers onto a single shared hemp lifeline, and sang the four-beat pendulum cadence across the gale. No whip ever hung thirty leagues of star-iron over empty sky—only math you trust with your sister’s weight on the other end of the rope.',
  },
  {
    id: 7,
    romanNumeral: 'VII',
    status: 'upcoming',
    title: 'Songs of the Blackwater',
    subtitle: 'Dry Hummock Halfling Origin',
    downloadUrl: '',
    teaser:
      'In black peat dugouts across the sunken marshes, halfling terrace-singers hide First-Age terminal logs inside working songs the High Council forgot how to read.',
    classifiedExcerpt:
      'MARGINALIA IN A PEAT-CUTTER’S REED SONGBOOK (WEST BASIN FEN): “Seven strokes for the sluice-spade, three rests when the silver needle hums in the bog-mist; never wake the clerk in the glass cellar before the third spring thaw.” High Council inquisitors burned every copper scroll they dragged from the Drowned Vault, mistaking our women’s turf-stacking rounds for marsh superstition. Count the syllables in the chorus, child: each stanza is a pressure-valve checksum from the First Age. Four fathoms under the blackwater lilies, wrapped in star-iron chains that shed no rust, a silver sleeper still listens to the Sunken Spire’s barometric pulse—waiting for hands that know the working tune rather than the master’s seal.',
  },
];

const EMPTY_PROGRESS: ArchiveProgressState = {
  campaignWins: 0,
  defeatedCommanders: [],
  victoriousCovenants: [],
  dualCovenantBonusClaimed: false,
  restoredSealTier: 0,
};

export function computeUnlockedChronicleCount(state: ArchiveProgressState): number {
  const earned = state.campaignWins + (state.dualCovenantBonusClaimed ? 1 : 0);
  return Math.min(7, Math.max(state.restoredSealTier, earned));
}

async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function normalizeSealInput(rawInput: string): string {
  return rawInput
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

export function getSealCodeForTier(
  tier: number,
  state?: ArchiveProgressState
): string | null {
  const clamped = Math.max(0, Math.min(7, Math.floor(tier)));
  if (clamped < 1) return null;
  return state?.verifiedSealCode ? state.verifiedSealCode : null;
}

export async function parseRestoreSealCode(rawInput: string): Promise<number | null> {
  const normalized = normalizeSealInput(rawInput);
  if (!normalized) return null;
  try {
    const candidateHash = await sha256Hex(normalized);
    for (const [tierStr, expectedHash] of Object.entries(BACKUP_SEAL_HASHES)) {
      if (expectedHash === candidateHash) {
        return Number(tierStr);
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function loadArchiveProgress(): ArchiveProgressState {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ArchiveProgressState>;
    return {
      campaignWins:
        typeof parsed.campaignWins === 'number' && parsed.campaignWins >= 0
          ? Math.floor(parsed.campaignWins)
          : 0,
      defeatedCommanders: Array.isArray(parsed.defeatedCommanders)
        ? (parsed.defeatedCommanders.filter((x) =>
            ['stonehand', 'vael', 'grimslam', 'milicent'].includes(String(x))
          ) as AIPersonaId[])
        : [],
      victoriousCovenants: Array.isArray(parsed.victoriousCovenants)
        ? (parsed.victoriousCovenants.filter((x) =>
            ['torag', 'kazgar'].includes(String(x))
          ) as FactionId[])
        : [],
      dualCovenantBonusClaimed: Boolean(parsed.dualCovenantBonusClaimed),
      restoredSealTier:
        typeof parsed.restoredSealTier === 'number'
          ? Math.max(0, Math.min(7, Math.floor(parsed.restoredSealTier)))
          : 0,
      verifiedSealCode:
        typeof parsed.verifiedSealCode === 'string' && parsed.verifiedSealCode.trim().length > 0
          ? parsed.verifiedSealCode.trim()
          : undefined,
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveArchiveProgress(state: ArchiveProgressState): void {
  try {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode restrictions silently
  }
}

export function recordCampaignVictoryInArchive(
  playerCovenant: FactionId,
  defeatedPersona: AIPersonaId
): { state: ArchiveProgressState; report: VictoryUnlockReport } {
  const prev = loadArchiveProgress();
  const previousUnlockedCount = computeUnlockedChronicleCount(prev);

  const nextCommanders = prev.defeatedCommanders.includes(defeatedPersona)
    ? prev.defeatedCommanders
    : [...prev.defeatedCommanders, defeatedPersona];

  const nextCovenants = prev.victoriousCovenants.includes(playerCovenant)
    ? prev.victoriousCovenants
    : [...prev.victoriousCovenants, playerCovenant];

  const hasBothCovenants =
    nextCovenants.includes('torag') && nextCovenants.includes('kazgar');
  const dualCovenantBonusJustEarned = !prev.dualCovenantBonusClaimed && hasBothCovenants;

  const nextState: ArchiveProgressState = {
    campaignWins: prev.campaignWins + 1,
    defeatedCommanders: nextCommanders,
    victoriousCovenants: nextCovenants,
    dualCovenantBonusClaimed: prev.dualCovenantBonusClaimed || hasBothCovenants,
    restoredSealTier: prev.restoredSealTier,
  };

  const newUnlockedCount = computeUnlockedChronicleCount(nextState);
  saveArchiveProgress(nextState);

  const newlyUnlockedIds: number[] = [];
  for (let id = previousUnlockedCount + 1; id <= newUnlockedCount; id++) {
    newlyUnlockedIds.push(id);
  }

  return {
    state: nextState,
    report: {
      previousUnlockedCount,
      newUnlockedCount,
      newlyUnlockedIds,
      dualCovenantBonusJustEarned,
    },
  };
}

export async function restoreArchiveSealCode(rawCode: string): Promise<{
  success: boolean;
  tier: number | null;
  state: ArchiveProgressState;
}> {
  const tier = await parseRestoreSealCode(rawCode);
  const current = loadArchiveProgress();
  if (!tier) {
    return { success: false, tier: null, state: current };
  }
  const normalizedDisplay = normalizeSealInput(rawCode).toUpperCase();
  const updated: ArchiveProgressState = {
    ...current,
    restoredSealTier: Math.max(current.restoredSealTier, tier),
    verifiedSealCode: normalizedDisplay,
  };
  saveArchiveProgress(updated);
  return { success: true, tier, state: updated };
}

export async function fetchRemoteArchiveChronicles(): Promise<ArchiveChronicle[]> {
  const url = BRAND_CONFIG.remoteVaultManifestUrl.trim();
  if (!url || !url.startsWith('https://')) {
    return DEFAULT_ARCHIVE_CHRONICLES;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    window.clearTimeout(timeoutId);
    if (!res.ok) return DEFAULT_ARCHIVE_CHRONICLES;

    const payload = (await res.json()) as unknown;
    const remoteItems = Array.isArray(payload)
      ? payload
      : payload &&
          typeof payload === 'object' &&
          Array.isArray((payload as { chronicles?: unknown[] }).chronicles)
        ? (payload as { chronicles: unknown[] }).chronicles
        : null;

    if (!remoteItems) return DEFAULT_ARCHIVE_CHRONICLES;

    return DEFAULT_ARCHIVE_CHRONICLES.map((localItem) => {
      const match = remoteItems.find(
        (r): r is Partial<ArchiveChronicle> =>
          Boolean(r && typeof r === 'object' && (r as { id?: number }).id === localItem.id)
      );
      if (!match) return localItem;
      return {
        ...localItem,
        status:
          match.status === 'live' || match.status === 'upcoming'
            ? match.status
            : localItem.status,
        title: typeof match.title === 'string' && match.title.trim() ? match.title : localItem.title,
        subtitle:
          typeof match.subtitle === 'string' && match.subtitle.trim()
            ? match.subtitle
            : localItem.subtitle,
        downloadUrl:
          typeof match.downloadUrl === 'string' && match.downloadUrl.startsWith('https://')
            ? match.downloadUrl
            : localItem.downloadUrl,
        teaser:
          typeof match.teaser === 'string' && match.teaser.trim() ? match.teaser : localItem.teaser,
      };
    });
  } catch {
    window.clearTimeout(timeoutId);
    return DEFAULT_ARCHIVE_CHRONICLES;
  }
}
