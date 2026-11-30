/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Self-contained configuration, bilingual EN | ES copy, localStorage persistence,
 * and Web Crypto SHA-256 digest verification for the Sub-Arch Boiler Vestibule
 * and Three World-Engine Portals module.
 */

export type QuestLang = 'en' | 'es';
export type WorldEngineId = 'heart' | 'hand' | 'brain';

export const QUEST_STORAGE_KEY = 'unbroken_la_quest_v1';
export const SANCTUM_BRIDGE_URL = 'https://unbrokenpress.com/#sanctum';

/**
 * SHA-256 hex digests of normalized (.trim().toLowerCase()) Keystone Shard passphrases.
 * Raw passphrases are never stored in source code.
 */
export const WORLD_ENGINE_SHARD_HASHES: Record<WorldEngineId, string> = {
  heart: 'bc55aba01bda9d32bd95d4555b12784b6f00a15712eb55bea7a48c525bfc4d17',
  hand: 'bc7ce4684367ad550fa30291fadb5da28320e11a9c5c47a3396a0fece9005b84',
  brain: '4ffd51c1032ea283de29b3bef35368153a4579941ddbd26f7e769c3f1e909a72',
};

export interface SubArchQuestState {
  lang: QuestLang;
  calmLights: boolean;
  slideSolved: boolean;
  unlockedEngines: Record<WorldEngineId, boolean>;
  duckClicks: number;
  ledgerInspected: boolean;
  hearthTended: boolean;
  heartShard: string | null;
  rivetsQuenched: boolean;
  handShard: string | null;
  astrolabeAligned: boolean;
  brainShard: string | null;
}

export const DEFAULT_QUEST_STATE: SubArchQuestState = {
  lang: 'en',
  calmLights: false,
  slideSolved: false,
  unlockedEngines: {
    heart: false,
    hand: false,
    brain: false,
  },
  duckClicks: 0,
  ledgerInspected: false,
  hearthTended: false,
  heartShard: null,
  rivetsQuenched: false,
  handShard: null,
  astrolabeAligned: false,
  brainShard: null,
};

export function shouldBypassThresholdCurtain(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('play') === '1') return true;
    const hash = window.location.hash.trim().toLowerCase();
    if (hash === '#play' || hash.startsWith('#play/') || hash.startsWith('#play?')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function loadSubArchQuestState(): SubArchQuestState {
  const reduced = prefersReducedMotion();
  try {
    const raw = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_QUEST_STATE, calmLights: reduced };
    }
    const parsed = JSON.parse(raw) as Partial<SubArchQuestState>;
    const engines = parsed.unlockedEngines;
    const storedHeartShard =
      typeof parsed.heartShard === 'string' && /^HRT3-[A-Z0-9]{4}-[A-F0-9]{8}$/.test(parsed.heartShard)
        ? parsed.heartShard
        : null;
    const storedHandShard =
      typeof parsed.handShard === 'string' && /^HND3-[A-Z0-9]{4}-[A-F0-9]{8}$/.test(parsed.handShard)
        ? parsed.handShard
        : null;
    const storedBrainShard =
      typeof parsed.brainShard === 'string' &&
      /^BRN3-[A-Z0-9]{4}-[A-F0-9]{8}$/.test(parsed.brainShard)
        ? parsed.brainShard
        : null;
    return {
      lang: parsed.lang === 'es' ? 'es' : 'en',
      calmLights: typeof parsed.calmLights === 'boolean' ? parsed.calmLights : reduced,
      slideSolved: Boolean(parsed.slideSolved),
      unlockedEngines: {
        heart: Boolean(engines?.heart) || Boolean(storedHeartShard),
        hand: Boolean(engines?.hand) || Boolean(storedHandShard),
        brain: Boolean(engines?.brain) || Boolean(storedBrainShard),
      },
      duckClicks:
        typeof parsed.duckClicks === 'number' && parsed.duckClicks >= 0
          ? Math.floor(parsed.duckClicks)
          : 0,
      ledgerInspected: Boolean(parsed.ledgerInspected),
      hearthTended: Boolean(parsed.hearthTended),
      heartShard: storedHeartShard,
      rivetsQuenched: Boolean(parsed.rivetsQuenched),
      handShard: storedHandShard,
      astrolabeAligned: Boolean(parsed.astrolabeAligned),
      brainShard: storedBrainShard,
    };
  } catch {
    return { ...DEFAULT_QUEST_STATE, calmLights: reduced };
  }
}

export function saveSubArchQuestState(state: SubArchQuestState): void {
  try {
    window.localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

export async function unbrokenSha256(str: string): Promise<string> {
  const buf = new TextEncoder().encode(str.trim().toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const SHARD_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export async function mintHeartShardIII(): Promise<string> {
  const randomBytes = new Uint8Array(4);
  crypto.getRandomValues(randomBytes);
  let p = '';
  for (let i = 0; i < 4; i++) {
    p += SHARD_ALPHABET[randomBytes[i] % SHARD_ALPHABET.length];
  }
  const seal = (await unbrokenSha256('unbroken-heart-v1:la:' + p)).slice(0, 8);
  return `HRT3-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export async function mintHandShardIII(): Promise<string> {
  const randomBytes = new Uint8Array(4);
  crypto.getRandomValues(randomBytes);
  let p = '';
  for (let i = 0; i < 4; i++) {
    p += SHARD_ALPHABET[randomBytes[i] % SHARD_ALPHABET.length];
  }
  const seal = (await unbrokenSha256('unbroken-hand-v1:la:' + p)).slice(0, 8);
  return `HND3-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export async function mintBrainShardIII(): Promise<string> {
  const randomBytes = new Uint8Array(4);
  crypto.getRandomValues(randomBytes);
  let p = '';
  for (let i = 0; i < 4; i++) {
    p += SHARD_ALPHABET[randomBytes[i] % SHARD_ALPHABET.length];
  }
  const seal = (await unbrokenSha256('unbroken-brain-v1:la:' + p)).slice(0, 8);
  return `BRN3-${p.toUpperCase()}-${seal.toUpperCase()}`;
}

export function normalizeShardInput(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function sha256HexDigest(normalizedValue: string): Promise<string> {
  return unbrokenSha256(normalizedValue);
}

export async function verifyWorldEngineShard(
  engineId: WorldEngineId,
  rawInput: string
): Promise<boolean> {
  const normalized = normalizeShardInput(rawInput);
  if (!normalized) return false;
  try {
    const candidateHash = await sha256HexDigest(normalized);
    return candidateHash === WORLD_ENGINE_SHARD_HASHES[engineId];
  } catch {
    return false;
  }
}

export interface EnginePortalCopy {
  id: WorldEngineId;
  shortName: string;
  portalTitle: string;
  engineSubtitle: string;
  loreHeading: string;
  loreInscription: string;
  shardPrompt: string;
  shardPlaceholder: string;
  sealedStatus: string;
  unsealedStatus: string;
  unsealedMessage: string;
}

export interface QuestCopyBundle {
  brandTitle: string;
  brandSubtitle: string;
  cornerToggleLabel: string;
  curtainKicker: string;
  curtainHeroTitle: string;
  curtainHeroSubtitle: string;
  curtainPlayButton: string;
  curtainPlaySubnote: string;
  curtainDescendButton: string;
  curtainSanctumLink: string;
  socketHeart: string;
  socketHand: string;
  socketBrain: string;
  socketSealed: string;
  socketOpen: string;
  chamberTitle: string;
  chamberSubtitle: string;
  calmLightsOn: string;
  calmLightsOff: string;
  muteLabel: string;
  unmuteLabel: string;
  returnToGame: string;
  backToCurtain: string;
  monitorLabel: string;
  monitorCaption: string;
  monitorCalmCaption: string;
  ledgerButtonTitle: string;
  ledgerEngraving: string;
  ledgerHeading: string;
  ledgerBody: string;
  ledgerStamp: string;
  ledgerClose: string;
  pressureGaugeLabel: string;
  pressureReading: string;
  duckTooltipTitle: string;
  duckQuips: string[];
  slideHeading: string;
  slideInstructions: string;
  slideMovesLabel: string;
  slideResetButton: string;
  slideSolvedBanner: string;
  slideReopenButton: string;
  slideHideButton: string;
  bulkheadTitle: string;
  bulkheadSubtitle: string;
  portalsHeading: string;
  portalsSubtitle: string;
  portalInspectAction: string;
  portalUnsealedAction: string;
  modalVerifyButton: string;
  modalBridgeButton: string;
  modalCloseButton: string;
  modalEmptyError: string;
  modalMismatchError: string;
  modalVerifiedBanner: string;
  engines: Record<WorldEngineId, EnginePortalCopy>;
}

export const QUEST_COPY: Record<QuestLang, QuestCopyBundle> = {
  en: {
    brandTitle: 'The Living Arch',
    brandSubtitle: 'War for the World Engines · Unbroken Press',
    cornerToggleLabel: 'Three Engines Sanctum Trail',
    curtainKicker: 'Unbroken Press · Forged Threshold',
    curtainHeroTitle: 'THE LIVING ARCH',
    curtainHeroSubtitle:
      'Command the granite frontlines across 12 seasonal turns—or descend beneath the keystone into the Sub-Arch Boiler Vestibule.',
    curtainPlayButton: 'PLAY NOW — THE LIVING ARCH',
    curtainPlaySubnote: 'Instant entry · Zero loading delay · Press Esc anytime',
    curtainDescendButton: 'DESCEND TO THE SUB-ARCH BOILER ROOM (THE THREE ENGINES QUEST)',
    curtainSanctumLink: 'Visit the Unbroken Press Sanctum',
    socketHeart: 'Heart',
    socketHand: 'Hand',
    socketBrain: 'Brain',
    socketSealed: 'Sealed',
    socketOpen: 'Unsealed',
    chamberTitle: 'Sub-Arch Boiler Vestibule',
    chamberSubtitle: 'The Living Arch · Subterranean World-Engine Chamber',
    calmLightsOn: 'Calm Lights: On',
    calmLightsOff: 'Calm Lights',
    muteLabel: 'Mute',
    unmuteLabel: 'Soundscape',
    returnToGame: 'Return to Game',
    backToCurtain: 'Threshold',
    monitorLabel: 'Alcove Monitor · 1927 Optical Loop',
    monitorCaption: 'Monochrome turbine telemetry · Steam piston cycle steady',
    monitorCalmCaption: 'Calm Lights active · Static silver-halide inspection frame',
    ledgerButtonTitle: 'Inspect Mason’s Haul Ledger',
    ledgerEngraving: 'Cold Iron Road — Thunder’s Anvil Crew',
    ledgerHeading: 'Mason’s Haul Ledger · Cold Iron Road',
    ledgerBody:
      'Shift Entry #412 — Thunder’s Anvil Crew: Twelve wagon-loads of star-iron rivets hauled before first frost. Foreman Brom tallied every loaf and timber pin in chalk so no High Council bailiff could shave the weight. Deep beneath the boiler sill, three conduit bulkheads hum in B minor whenever the pressure holds true.',
    ledgerStamp: 'Verified by Honest Mark · Zero Short Weights',
    ledgerClose: 'Close Ledger',
    pressureGaugeLabel: 'Boiler Manifold',
    pressureReading: '48 HZ · NOMINAL',
    duckTooltipTitle: 'Brass Gauge Duck',
    duckQuips: [
      'Squeak! Thunder’s Anvil Crew swears this brass duck warns of Granite Shears before the gauges do.',
      'Squeak! Forged from leftover pressure-valve brass on the Cold Iron Road—never leaves its post.',
      'Squeak! Three engines hum below the Tor: Heart warms the crew, Hand drives the rivet, Brain reads the fault line.',
    ],
    slideHeading: '3×3 Forged Keystone Slide Box',
    slideInstructions:
      'Slide the carved basalt tiles into order (I through VIII) to align the golden Kintsugi Archway and unbolt the World-Engine bulkhead.',
    slideMovesLabel: 'Moves',
    slideResetButton: 'Reset Scramble',
    slideSolvedBanner: 'Keystone Archway Aligned · Bulkhead Unbolted',
    slideReopenButton: 'Inspect Slide Box',
    slideHideButton: 'Return to Portals',
    bulkheadTitle: 'Basalt Bulkhead Sealed',
    bulkheadSubtitle: 'Align tiles I–VIII to open the Three World-Engine Portals.',
    portalsHeading: 'The Three Monumental World-Engine Portals',
    portalsSubtitle:
      'Select any unbolted portal below to read its Living Arch inscription and test a Keystone Shard.',
    portalInspectAction: 'Inspect Seal',
    portalUnsealedAction: 'Portal Unsealed',
    modalVerifyButton: 'Verify Keystone Shard',
    modalBridgeButton: 'Cross Bridge to Unbroken Press Sanctum',
    modalCloseButton: 'Close Portal',
    modalEmptyError: 'Enter a Keystone Shard phrase before testing the seal.',
    modalMismatchError:
      'The basalt seal holds firm. That Keystone Shard does not match this World Engine.',
    modalVerifiedBanner: 'Keystone Shard Verified · Portal Unsealed',
    engines: {
      heart: {
        id: 'heart',
        shortName: 'Heart',
        portalTitle: 'Portal of the Heart',
        engineSubtitle: 'Engine I · Empathy & Story · Crimson Kintsugi',
        loreHeading: 'Inscription of The Living Arch — First Keystone',
        loreInscription:
          'Iron engines endure the frost only while a shared hearth burns behind the wall. Beneath the Southern Iron Ridge, solidarity outlasts every crown.',
        shardPrompt: 'Keystone Shard (Heart)',
        shardPlaceholder: 'Enter shard phrase...',
        sealedStatus: 'Sealed',
        unsealedStatus: 'Unsealed',
        unsealedMessage:
          'Crimson Kintsugi veins flare steadily across the first arch. The Heart Engine answers your mark.',
      },
      hand: {
        id: 'hand',
        shortName: 'Hand',
        portalTitle: 'Portal of the Hand',
        engineSubtitle: 'Engine II · Craft & Action · Forged Amber-Iron',
        loreHeading: 'Inscription of The Living Arch — Second Keystone',
        loreInscription:
          'At Thunder’s Anvil, no decree lifts a thirty-ton beam—only calloused palms, honest iron, and crews who brace the arch together under load.',
        shardPrompt: 'Keystone Shard (Hand)',
        shardPlaceholder: 'Enter shard phrase...',
        sealedStatus: 'Sealed',
        unsealedStatus: 'Unsealed',
        unsealedMessage:
          'Forged amber-iron teeth lock into alignment. The Hand Engine rings true across the caldera.',
      },
      brain: {
        id: 'brain',
        shortName: 'Brain',
        portalTitle: 'Portal of the Brain',
        engineSubtitle: 'Engine III · Logic & Science · Cobalt-Teal Conduit',
        loreHeading: 'Inscription of The Living Arch — Third Keystone',
        loreInscription:
          'Along the Sunken Coast, the Needle reads every tremor in the granite sky—proving that clear measurement and disciplined reason can outthink tyranny.',
        shardPrompt: 'Keystone Shard (Brain)',
        shardPlaceholder: 'Enter shard phrase...',
        sealedStatus: 'Sealed',
        unsealedStatus: 'Unsealed',
        unsealedMessage:
          'Electric cobalt-teal arcs settle into a calm harmonic. The Brain Engine records your passage.',
      },
    },
  },
  es: {
    brandTitle: 'El Arco Viviente',
    brandSubtitle: 'Guerra por los Motores del Mundo · Unbroken Press',
    cornerToggleLabel: 'Sendero de los Tres Motores',
    curtainKicker: 'Unbroken Press · Umbral Forjado',
    curtainHeroTitle: 'EL ARCO VIVIENTE',
    curtainHeroSubtitle:
      'Dirige los frentes de granito durante 12 turnos estacionales, o desciende bajo la piedra angular al Vestíbulo de Calderas Sub-Arco.',
    curtainPlayButton: 'PLAY NOW / JUGAR AHORA — EL ARCO VIVIENTE',
    curtainPlaySubnote: 'Entrada inmediata · Sin esperas · Pulsa Esc cuando quieras',
    curtainDescendButton: 'DESCENDER A LA SALA DE CALDERAS SUB-ARCO (MISIÓN DE LOS TRES MOTORES)',
    curtainSanctumLink: 'Visitar el Santuario de Unbroken Press',
    socketHeart: 'Corazón',
    socketHand: 'Mano',
    socketBrain: 'Cerebro',
    socketSealed: 'Sellado',
    socketOpen: 'Abierto',
    chamberTitle: 'Vestíbulo de Calderas Sub-Arco',
    chamberSubtitle: 'El Arco Viviente · Cámara Subterránea de los Motores del Mundo',
    calmLightsOn: 'Luces Suaves: Sí',
    calmLightsOff: 'Luces Suaves',
    muteLabel: 'Silenciar',
    unmuteLabel: 'Sonido',
    returnToGame: 'Volver al Juego',
    backToCurtain: 'Umbral',
    monitorLabel: 'Monitor de Alcoba · Bucle Óptico 1927',
    monitorCaption: 'Telemetría monocroma de turbinas · Ciclo de pistón estable',
    monitorCalmCaption: 'Luces Suaves activas · Fotograma fijo de haluro de plata',
    ledgerButtonTitle: 'Inspeccionar Registro de Carga del Albañil',
    ledgerEngraving: 'Camino del Hierro Frío — Cuadrilla del Yunque del Trueno',
    ledgerHeading: 'Registro de Carga · Camino del Hierro Frío',
    ledgerBody:
      'Asiento de Turno #412 — Cuadrilla del Yunque del Trueno: Doce carros de remaches de hierro estelar acarreados antes de la primera helada. El capataz Brom anotó cada hogaza y viga con tiza para que ningún alguacil del Alto Consejo rasura el peso. Bajo la caldera, tres mamparos zumban en si menor cuando la presión es justa.',
    ledgerStamp: 'Verificado por Marca Honesta · Peso Íntegro',
    ledgerClose: 'Cerrar Registro',
    pressureGaugeLabel: 'Colector de Caldera',
    pressureReading: '48 HZ · NOMINAL',
    duckTooltipTitle: 'Pato de Latón del Manómetro',
    duckQuips: [
      '¡Cuac! La cuadrilla del Yunque del Trueno jura que este pato de latón presiente las Fracturas de Granito antes que los manómetros.',
      '¡Cuac! Fundido con restos de válvulas de presión en el Camino del Hierro Frío; jamás abandona su puesto.',
      '¡Cuac! Tres motores laten bajo el Tor: el Corazón da abrigo, la Mano forja el remache y el Cerebro lee la falla.',
    ],
    slideHeading: 'Caja Deslizante de Piedra Angular 3×3',
    slideInstructions:
      'Desliza las losas de basalto en orden (I a VIII) para alinear el emblema dorado Kintsugi de El Arco Viviente y abrir el mamparo.',
    slideMovesLabel: 'Movimientos',
    slideResetButton: 'Reiniciar Mezcla',
    slideSolvedBanner: 'Arco Angular Alineado · Mamparo Desbloqueado',
    slideReopenButton: 'Ver Caja 3×3',
    slideHideButton: 'Volver a Portales',
    bulkheadTitle: 'Mamparo de Basalto Sellado',
    bulkheadSubtitle: 'Alinea las losas I–VIII para abrir los Tres Portales de los Motores.',
    portalsHeading: 'Los Tres Portales Monumentales de los Motores del Mundo',
    portalsSubtitle:
      'Selecciona cualquier portal abierto para leer su inscripción de El Arco Viviente y probar un Fragmento Angular.',
    portalInspectAction: 'Abrir Sello',
    portalUnsealedAction: 'Portal Desellado',
    modalVerifyButton: 'Verificar Fragmento Angular',
    modalBridgeButton: 'Cruzar al Santuario de Unbroken Press',
    modalCloseButton: 'Cerrar Portal',
    modalEmptyError: 'Escribe una frase de Fragmento Angular antes de probar el sello.',
    modalMismatchError:
      'El sello de basalto resiste. Ese Fragmento Angular no resuena con este Motor del Mundo.',
    modalVerifiedBanner: 'Fragmento Verificado · Portal Desellado',
    engines: {
      heart: {
        id: 'heart',
        shortName: 'Corazón',
        portalTitle: 'Portal del Corazón',
        engineSubtitle: 'Motor I · Empatía e Historia · Kintsugi Carmesí',
        loreHeading: 'Inscripción de El Arco Viviente — Primera Clave',
        loreInscription:
          'Los motores de hierro resisten la escarcha solo mientras arde un hogar compartido tras el muro. Bajo la Cresta Sur, la solidaridad vence a toda corona.',
        shardPrompt: 'Fragmento Angular (Corazón)',
        shardPlaceholder: 'Escribe la frase clave...',
        sealedStatus: 'Sellado',
        unsealedStatus: 'Desellado',
        unsealedMessage:
          'Las vetas de Kintsugi carmesí iluminan el primer arco. El Motor del Corazón responde a tu marca.',
      },
      hand: {
        id: 'hand',
        shortName: 'Mano',
        portalTitle: 'Portal de la Mano',
        engineSubtitle: 'Motor II · Oficio y Acción · Hierro Ámbar Forjado',
        loreHeading: 'Inscripción de El Arco Viviente — Segunda Clave',
        loreInscription:
          'En el Yunque del Trueno ningún decreto levanta una viga de treinta toneladas: solo manos encallecidas, hierro honesto y cuadrillas que sostienen el arco juntas.',
        shardPrompt: 'Fragmento Angular (Mano)',
        shardPlaceholder: 'Escribe la frase clave...',
        sealedStatus: 'Sellado',
        unsealedStatus: 'Desellado',
        unsealedMessage:
          'Los engranajes de hierro ámbar encajan con precisión. El Motor de la Mano resuena en la caldera.',
      },
      brain: {
        id: 'brain',
        shortName: 'Cerebro',
        portalTitle: 'Portal del Cerebro',
        engineSubtitle: 'Motor III · Lógica y Ciencia · Conducto Cobalto-Turquesa',
        loreHeading: 'Inscripción de El Arco Viviente — Tercera Clave',
        loreInscription:
          'En la Costa Hundida, la Aguja lee cada temblor del cielo de granito y demuestra que la medición clara y la razón disciplinada superan la tiranía.',
        shardPrompt: 'Fragmento Angular (Cerebro)',
        shardPlaceholder: 'Escribe la frase clave...',
        sealedStatus: 'Sellado',
        unsealedStatus: 'Desellado',
        unsealedMessage:
          'Los arcos cobalto-turquesa se estabilizan en un armónico sereno. El Motor del Cerebro registra tu paso.',
      },
    },
  },
};
