/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Heart Chamber III ("The Kintsugi Hearth & Ceiling-Holders' Vigil"),
 * Part B Two-Door Labyrinth Recovery Room ("The Watch-Captain's Shutter Post"
 * + "Sun-Shorn Waste Overlook"), and Part C Heart Shard III Reliquary.
 * Bilingual (EN | ES), WCAG 2.3.1 motion-safe (<3 Hz), zero plaintext secrets.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SanctumEngineIcon, SanctumShardBadge } from '../components/SanctumEmblems';
import { GothicArchCathodeScreen, ShutterClockCathodeScreen } from './HeartCathodeScreens';
import { heartChamberSoundscape } from './heartChamberSoundscape';
import {
  QuestLang,
  SANCTUM_BRIDGE_URL,
  SubArchQuestState,
  mintHeartShardIII,
} from './questConfig';

type HeartSubView = 'HEARTH' | 'DETOUR_POST' | 'SUN_SHORN_OVERLOOK' | 'RELIQUARY';
type FractureId = 'I' | 'II' | 'III' | 'IV' | 'V';
type AlloyId = 'cold_iron' | 'brittle_lead' | 'kintsugi_gold';
type ArchwayChoice = 'left' | 'center' | 'right';

const FRACTURE_ORDER: FractureId[] = ['I', 'II', 'III', 'IV', 'V'];
const HEARTH_GOAL = 10;
const DRAFT_CADENCE_MS = 1400; // Relaxed, accessible 1.4-second cadence

interface HeartChamberCopy {
  backToBoiler: string;
  chamberTitle: string;
  chamberSubtitle: string;
  calmLightsOn: string;
  calmLightsOff: string;
  muteLabel: string;
  unmuteLabel: string;
  returnToGame: string;
  gothicMonitorLabel: string;
  gothicMonitorCaption: string;
  gothicMonitorCalmCaption: string;
  creedLabel: string;
  creedQuote: string;
  creedExpanded: string;
  lanternTitle: string;
  lanternSubtitle: string;
  lanternNote: string;
  duckTitle: string;
  duckQuips: string[];
  beat1Badge: string;
  beat1Title: string;
  beat1Desc: string;
  beat1ProgressLabel: string;
  beat1Restart: string;
  beat1VentActive: string;
  beat1VentWarm: string;
  beat1CrucibleLabel: string;
  beat1CompleteNote: string;
  beat2Badge: string;
  beat2Title: string;
  beat2LedgerHeading: string;
  beat2LedgerQuote: string;
  beat2FractureLabel: string;
  beat2AlloyLabel: string;
  alloyColdIron: string;
  alloyBrittleLead: string;
  alloyKintsugiGold: string;
  beat2ArchwaysLabel: string;
  beat2SelectHint: string;
  archLeftTitle: string;
  archLeftSub: string;
  archCenterTitle: string;
  archCenterSub: string;
  archRightTitle: string;
  archRightSub: string;
  replayBeat1: string;
  openReliquaryBtn: string;
  whisperBannerTitle: string;
  whisperQuote: string;
  detourTitle: string;
  detourSubtitle: string;
  detourNotice: string;
  detourClockLabel: string;
  detourClockCaption: string;
  detourClockCalmCaption: string;
  detourChooseHeading: string;
  doorCrimsonTitle: string;
  doorCrimsonSub: string;
  doorCrimsonCrest: string;
  doorSlateTitle: string;
  doorSlateSub: string;
  doorSlateCrest: string;
  overlookTitle: string;
  overlookSubtitle: string;
  overlookBody: string;
  overlookReturnBtn: string;
  reliquaryClearedBadge: string;
  reliquaryTitle: string;
  reliquarySubtitle: string;
  reliquaryShardLabel: string;
  copyShardBtn: string;
  copiedShardBtn: string;
  convergenceBanner: string;
  sanctumBridgeBtn: string;
  revisitChamberBtn: string;
}

const HEART_COPY: Record<QuestLang, HeartChamberCopy> = {
  en: {
    backToBoiler: 'Sub-Arch Boiler',
    chamberTitle: 'Heart Chamber III — The Kintsugi Hearth',
    chamberSubtitle: "Ceiling-Holders' Vigil · Beneath The Living Arch",
    calmLightsOn: 'Calm Lights: On',
    calmLightsOff: 'Calm Lights',
    muteLabel: 'Mute',
    unmuteLabel: 'Soundscape',
    returnToGame: 'Return to Game',
    gothicMonitorLabel: 'Mason’s Niche · Chiaroscuro Loop',
    gothicMonitorCaption: 'Swinging lantern watch · Silver-nitrate vignette',
    gothicMonitorCalmCaption: 'Calm Lights active · Static silver-nitrate frame',
    creedLabel: 'Carved Hearthstone · House Creed',
    creedQuote:
      'Lords build thrones. We hold the ceiling. No living being is rubble for another.',
    creedExpanded:
      'Chiseled into the bedrock sill by the First Free Crews of the Tor—every arch stands only when shared load protects those working below.',
    lanternTitle: 'Chief Marshal Milicent’s Lantern',
    lanternSubtitle: 'Frost-Rimmed · Cold Iron Road',
    lanternNote:
      'Milicent carried this frost-rimmed iron lantern through the blizzard passes of the Cold Iron Road. Its tallow flame never once surrendered to the shear wind.',
    duckTitle: 'Kintsugi Ceramic Duck',
    duckQuips: [
      'Squeak! Cracked by a ceiling tremor, mended with molten gold—stronger along the seams than before.',
      'Squeak! Watch the five fractures above the hearth: outer iron snaps the ribs, center gold holds every miner safe.',
      'Squeak! If you ever land in the Watch-Captain’s Shutter Post, follow the warm Crimson Pulse-Heart crest home.',
    ],
    beat1Badge: 'Beat 1 · Hearth Draft Tending',
    beat1Title: 'Seal the Cold Hearth Drafts',
    beat1Desc:
      'Cold blue frost-drafts are rising through 6 stone vents to chill the golden lacquer crucible. Gently tap 10 frost-drafts at a steady pace to seal the hearth.',
    beat1ProgressLabel: 'Drafts Sealed',
    beat1Restart: 'Restart Hearth',
    beat1VentActive: 'Seal Draft',
    beat1VentWarm: 'Warm Stone',
    beat1CrucibleLabel: 'Molten Gold Crucible',
    beat1CompleteNote: 'Hearth vents sealed · Molten Kintsugi Gold crucible glowing steady.',
    beat2Badge: "Beat 2 · The Ceiling-Holders' Fracture Seal",
    beat2Title: 'Mend the Load-Bearing Stone Archway',
    beat2LedgerHeading: 'Mason’s Ledger · Ceiling-Holders’ Doctrine',
    beat2LedgerQuote:
      'Lords demand we wedge Cold Iron spikes into the outer ribs, even if the shockwave collapses the lower gallery onto the miners. True Ceiling-Holders pour Molten Gold Lacquer into the Heart-Center Seam where left and right burdens meet equally, sacrificing zero souls below.',
    beat2FractureLabel: '1. Select Archway Fracture (I – V)',
    beat2AlloyLabel: '2. Select Binding Alloy',
    alloyColdIron: 'Cold Iron Spike',
    alloyBrittleLead: 'Brittle Lead',
    alloyKintsugiGold: 'Molten Kintsugi Gold',
    beat2ArchwaysLabel: '3. Step Through an Onward Stone Archway',
    beat2SelectHint: 'Choose a Fracture and a Binding Alloy above to unlock the three archways.',
    archLeftTitle: 'Outer Iron Rib Arch',
    archLeftSub: 'Flanking Passage · West Rib',
    archCenterTitle: 'Crimson Pulse-Heart Archway',
    archCenterSub: 'Central Keystone Passage',
    archRightTitle: 'Ash-Vault Gallery Arch',
    archRightSub: 'Flanking Passage · East Rib',
    replayBeat1: 'Replay Hearth Tending',
    openReliquaryBtn: 'Open Heart Shard III Reliquary',
    whisperBannerTitle: 'Mason’s Whisper from the Crimson Arch',
    whisperQuote: 'Count five ribs to the center heart, and mend with gold—never iron...',
    detourTitle: "The Watch-Captain's Shutter Post",
    detourSubtitle: 'Subterranean Guard Detour · Two-Door Labyrinth',
    detourNotice:
      'That seam or flanking passage shook loose a patrol shutter! Study the color and crest of the two onward doors to find your way back.',
    detourClockLabel: 'Guardroom Cathode · Silent Clock',
    detourClockCaption: 'Snowy monochrome relay · Watch shift ticking',
    detourClockCalmCaption: 'Calm Lights active · Static monochrome clock',
    detourChooseHeading: 'Two Onward Doors — Read Color & Iconology',
    doorCrimsonTitle: 'Warm Harmonic Crimson Arch',
    doorCrimsonSub: 'Pulse-Heart & Ember Crest · Harmonic Return',
    doorCrimsonCrest: 'Warm crimson resonance · Safe passage back to the Kintsugi Crucible',
    doorSlateTitle: 'Cold Discordant Slate Arch',
    doorSlateSub: 'Inverted Hybrid Crest · Outer Patrol Loop',
    doorSlateCrest: 'Cold discordant ironwork · Leads toward the misty waste overlook',
    overlookTitle: 'Sun-Shorn Waste Overlook',
    overlookSubtitle: 'Misty Granite Crossroad · Labyrinth Loop',
    overlookBody:
      'A chill draft sweeps across the fog-choked viaduct of the Sun-Shorn Waste. The inverted crest only circles the High Council’s outer patrol ledges—turn back toward the Watch-Captain’s Shutter Post and trust the warm Pulse-Heart crest.',
    overlookReturnBtn: "Return to Watch-Captain's Shutter Post",
    reliquaryClearedBadge: 'PORTAL OF THE HEART · CLEARED',
    reliquaryTitle: 'Heart Shard III Reliquary',
    reliquarySubtitle: 'The Kintsugi Arch Holds · Zero Souls Sacrificed Below',
    reliquaryShardLabel: 'Minted Heart Shard III (Saved Locally)',
    copyShardBtn: 'Copy Heart Shard III / Copiar Fragmento III',
    copiedShardBtn: 'Copied Heart Shard III!',
    convergenceBanner:
      '❤️ ALL THREE WORLDS ECHO AS ONE: Carry HRT1 (Brain Blaster) + HRT2 (Evo Crush) + HRT3 (The Living Arch) to the Forge of the Heart at https://unbrokenpress.com/#sanctum to mint your Master HEART ENGINE KEY!',
    sanctumBridgeBtn: 'Travel to the Forge of the Heart (unbrokenpress.com)',
    revisitChamberBtn: 'Inspect Kintsugi Hearth',
  },
  es: {
    backToBoiler: 'Calderas Sub-Arco',
    chamberTitle: 'Cámara del Corazón III — El Hogar Kintsugi',
    chamberSubtitle: 'Vigilia de los Sostenedores · Bajo El Arco Viviente',
    calmLightsOn: 'Luces Suaves: Sí',
    calmLightsOff: 'Luces Suaves',
    muteLabel: 'Silenciar',
    unmuteLabel: 'Sonido',
    returnToGame: 'Volver al Juego',
    gothicMonitorLabel: 'Nicho del Albañil · Bucle Claroscuro',
    gothicMonitorCaption: 'Vigilia del farol oscilante · Viñeta de nitrato',
    gothicMonitorCalmCaption: 'Luces Suaves activas · Fotograma fijo de nitrato',
    creedLabel: 'Piedra de Hogar Tallada · Credo de la Casa',
    creedQuote:
      'Los señores alzan tronos. Nosotros sostenemos el techo. Ningún ser vivo es escombro para otro.',
    creedExpanded:
      'Cincelado en la roca madre por las Primeras Cuadrillas Libres del Tor: cada arco resiste solo cuando la carga compartida protege a quienes trabajan abajo.',
    lanternTitle: 'Farol de la Mariscal Jefe Milicent',
    lanternSubtitle: 'Borde de Escarcha · Camino del Hierro Frío',
    lanternNote:
      'Milicent llevó este farol de hierro escarchado por las ventiscas del Camino del Hierro Frío. Su llama jamás se rindió ante el viento de fractura.',
    duckTitle: 'Pato de Cerámica Kintsugi',
    duckQuips: [
      '¡Cuac! Agrietado por un temblor del techo y reparado con oro fundido: más fuerte en sus costuras que antes.',
      '¡Cuac! Observa las cinco fracturas del arco: el hierro exterior parte las costillas; el oro en el centro salva a cada minero.',
      '¡Cuac! Si caes en el Puesto de Persianas del Capitán, sigue el emblema cálido Carmesí del Corazón Latiente.',
    ],
    beat1Badge: 'Compás 1 · Cuidado del Hogar',
    beat1Title: 'Sella las Corrientes Heladas del Hogar',
    beat1Desc:
      'Corrientes azules heladas brotan por 6 respiraderos de piedra intentando enfriar el crisol de oro. Pulsa 10 corrientes con calma para sellar el hogar.',
    beat1ProgressLabel: 'Corrientes Selladas',
    beat1Restart: 'Reiniciar Hogar',
    beat1VentActive: 'Sellar Corriente',
    beat1VentWarm: 'Piedra Cálida',
    beat1CrucibleLabel: 'Crisol de Oro Fundido',
    beat1CompleteNote: 'Respiraderos sellados · Crisol de Oro Kintsugi brillando con calor estable.',
    beat2Badge: 'Compás 2 · Sello de Fractura de los Sostenedores',
    beat2Title: 'Repara el Arco de Piedra Portante',
    beat2LedgerHeading: 'Registro del Albañil · Doctrina de los Sostenedores',
    beat2LedgerQuote:
      'Los señores exigen clavar púas de Hierro Frío en las costillas exteriores, aunque el derrumbe sepulte a los mineros de la galería baja. Los verdaderos Sostenedores del Techo vierten Laca de Oro Fundido en la Grieta Central del Corazón, donde las cargas izquierda y derecha se equilibran sin sacrificar un solo alma.',
    beat2FractureLabel: '1. Elige la Fractura del Arco (I – V)',
    beat2AlloyLabel: '2. Elige la Aleación de Unión',
    alloyColdIron: 'Clavo de Hierro Frío',
    alloyBrittleLead: 'Plomo Quebradizo',
    alloyKintsugiGold: 'Oro Kintsugi Fundido',
    beat2ArchwaysLabel: '3. Cruza uno de los Tres Arcos de Piedra',
    beat2SelectHint: 'Elige una Fractura y una Aleación arriba para abrir los tres arcos.',
    archLeftTitle: 'Arco de Costilla Férrea',
    archLeftSub: 'Pasaje Lateral · Costilla Oeste',
    archCenterTitle: 'Arco Carmesí del Corazón Latiente',
    archCenterSub: 'Pasaje Central de la Clave',
    archRightTitle: 'Arco de la Galería de Ceniza',
    archRightSub: 'Pasaje Lateral · Costilla Este',
    replayBeat1: 'Repetir Cuidado del Hogar',
    openReliquaryBtn: 'Abrir Relicario del Fragmento III',
    whisperBannerTitle: 'Susurro del Albañil desde el Arco Carmesí',
    whisperQuote: 'Cuenta cinco costillas hasta el corazón central, y repara con oro, nunca con hierro...',
    detourTitle: 'El Puesto de Persianas del Capitán de Guardia',
    detourSubtitle: 'Desvío Subterráneo · Laberinto de Dos Puertas',
    detourNotice:
      '¡Esa costura o pasaje lateral activó una persiana de patrulla! Observa el color y el emblema de las dos puertas para regresar.',
    detourClockLabel: 'Monitor de Guardia · Reloj Silente',
    detourClockCaption: 'Señal monocroma nevada · Turno de guardia en marcha',
    detourClockCalmCaption: 'Luces Suaves activas · Reloj monocromo fijo',
    detourChooseHeading: 'Dos Puertas Adelante — Lee Color e Iconología',
    doorCrimsonTitle: 'Arco Carmesí Armónico Cálido',
    doorCrimsonSub: 'Emblema Corazón Latiente y Brasa · Retorno Armónico',
    doorCrimsonCrest: 'Resonancia carmesí cálida · Paso seguro al Crisol Kintsugi',
    doorSlateTitle: 'Arco Pizarra Discordante Frío',
    doorSlateSub: 'Emblema Híbrido Invertido · Ronda Exterior',
    doorSlateCrest: 'Hierro frío discordante · Conduce al mirador neblinoso del yermo',
    overlookTitle: 'Mirador del Yermo Sin Sol',
    overlookSubtitle: 'Cruce de Granito Neblinoso · Bucle del Laberinto',
    overlookBody:
      'Una brisa helada barre el viaducto cubierto de niebla del Yermo Sin Sol. El emblema invertido solo rodea las cornisas exteriores de patrulla: regresa al Puesto de Persianas del Capitán y confía en el emblema cálido del Corazón Latiente.',
    overlookReturnBtn: 'Volver al Puesto de Persianas del Capitán',
    reliquaryClearedBadge: 'PORTAL DEL CORAZÓN · COMPLETADO',
    reliquaryTitle: 'Relicario del Fragmento del Corazón III',
    reliquarySubtitle: 'El Arco Kintsugi Resiste · Cero Almas Sacrificadas Abajo',
    reliquaryShardLabel: 'Fragmento del Corazón III Acuñado (Guardado Localmente)',
    copyShardBtn: 'Copiar Fragmento III / Copy Heart Shard III',
    copiedShardBtn: '¡Fragmento del Corazón III Copiado!',
    convergenceBanner:
      '❤️ LOS TRES MUNDOS RESUENAN COMO UNO: Lleva HRT1 (Brain Blaster) + HRT2 (Evo Crush) + HRT3 (El Arco Viviente) a la Forja del Corazón en https://unbrokenpress.com/#sanctum para acuñar tu LLAVE MAESTRA DEL MOTOR DEL CORAZÓN.',
    sanctumBridgeBtn: 'Viajar a la Forja del Corazón (unbrokenpress.com)',
    revisitChamberBtn: 'Inspeccionar Hogar Kintsugi',
  },
};

/**
 * Full-bleed Crimson-and-Gold Kintsugi Stone Backdrop pulsing smoothly at 0.65 Hz + rising embers
 */
const HearthKintsugiBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 w-full h-full"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="hearthWarmCore" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stopColor="#4c0d19" stopOpacity="0.48" />
        <stop offset="48%" stopColor="#261310" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#0a090c" stopOpacity="1" />
      </radialGradient>
      <linearGradient id="crimsonGoldSeam" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#fde047" />
      </linearGradient>
    </defs>

    <rect width="1440" height="900" fill="url(#hearthWarmCore)" />

    {/* Carved Masonry Arch Silhouettes */}
    <path
      d="M140 900 V430 A580 580 0 0 1 1300 430 V900"
      fill="none"
      stroke="#2b1e22"
      strokeWidth="3"
    />

    {/* Crimson & Gold Kintsugi Seams pulsing at 0.65 Hz (strictly <3 Hz) */}
    <g
      className="animate-kintsugi-heart-065hz"
      fill="none"
      stroke="url(#crimsonGoldSeam)"
      strokeLinecap="round"
    >
      <path d="M-10 220 L155 280 L255 248 L365 342 L455 322" strokeWidth="2.4" />
      <path d="M1450 205 L1275 270 L1180 236 L1065 330 L980 315" strokeWidth="2.4" />
      <path d="M220 900 L300 755 L268 655 L355 570" strokeWidth="2" />
      <path d="M1220 900 L1140 750 L1178 650 L1085 568" strokeWidth="2" />
    </g>

    <g
      className="animate-kintsugi-heart-065hz-offset"
      fill="none"
      stroke="#ef4444"
      strokeOpacity="0.65"
      strokeLinecap="round"
    >
      <path d="M455 322 L530 398 L502 478" strokeWidth="1.6" />
      <path d="M980 315 L910 392 L942 474" strokeWidth="1.6" />
    </g>

    {/* Slow Rising Golden Hearth Embers */}
    {[
      { x: 240, y: 780, delay: '0s' },
      { x: 460, y: 820, delay: '-1.3s' },
      { x: 720, y: 840, delay: '-2.6s' },
      { x: 980, y: 810, delay: '-0.8s' },
      { x: 1210, y: 790, delay: '-3.4s' },
    ].map((e, i) => (
      <circle
        key={i}
        cx={e.x}
        cy={e.y}
        r={2.8}
        fill="#fde047"
        className="animate-hearth-ember"
        style={{ animationDelay: e.delay }}
      />
    ))}
  </svg>
);

/**
 * Watch-Captain's Shutter Post Backdrop: Slatted iron window shutters washed by smooth
 * alternating 0.55 Hz crimson-red & cobalt-blue patrol lantern sweeps (strictly <3 Hz).
 */
const WatchCaptainShutterBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#090b10]" aria-hidden="true">
    {/* Smooth 0.55 Hz Alternating Patrol Lantern Sweeps */}
    <div
      className="absolute inset-0 animate-patrol-crimson-055hz"
      style={{
        background:
          'radial-gradient(ellipse at 22% 28%, rgba(220, 38, 38, 0.34), rgba(15, 16, 22, 0) 64%)',
      }}
    />
    <div
      className="absolute inset-0 animate-patrol-cobalt-055hz"
      style={{
        background:
          'radial-gradient(ellipse at 78% 28%, rgba(37, 99, 235, 0.34), rgba(15, 16, 22, 0) 64%)',
      }}
    />
    {/* Slatted Iron Shutter Shadows */}
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full opacity-45"
    >
      {Array.from({ length: 18 }).map((_, i) => (
        <rect key={i} x="0" y={i * 52} width="1440" height="18" fill="#050609" />
      ))}
    </svg>
  </div>
);

/**
 * Interactive Load-Bearing Stone Archway SVG with clickable Fractures I–V
 */
const LoadBearingArchwaySVG: React.FC<{
  selectedFracture: FractureId | null;
  selectedAlloy: AlloyId | null;
  onSelectFracture: (id: FractureId) => void;
}> = ({ selectedFracture, selectedAlloy, onSelectFracture }) => {
  const alloyStroke =
    selectedAlloy === 'kintsugi_gold'
      ? '#fde047'
      : selectedAlloy === 'cold_iron'
        ? '#94a3b8'
        : selectedAlloy === 'brittle_lead'
          ? '#a8a29e'
          : '#f59e0b';

  const fractures: Array<{
    id: FractureId;
    x: number;
    y: number;
    crackPath: string;
  }> = [
    { id: 'I', x: 74, y: 158, crackPath: 'M56 172 L76 156 L66 138' },
    { id: 'II', x: 146, y: 92, crackPath: 'M130 108 L148 92 L140 72' },
    { id: 'III', x: 250, y: 64, crackPath: 'M242 40 L252 64 L245 88 L256 106' },
    { id: 'IV', x: 354, y: 92, crackPath: 'M370 108 L352 92 L360 72' },
    { id: 'V', x: 426, y: 158, crackPath: 'M444 172 L424 156 L434 138' },
  ];

  return (
    <svg
      viewBox="0 0 500 220"
      className="w-full max-w-xl mx-auto block"
      role="img"
      aria-label="Load-bearing stone archway showing five fractures I through V"
    >
      {/* Stone Arch Body */}
      <path
        d="M36 212 V168 A214 148 0 0 1 464 168 V212 H392 V168 A142 96 0 0 0 108 168 V212 Z"
        fill="#1c1c22"
        stroke="#57534e"
        strokeWidth="2.5"
      />
      {/* Keystone Crown Block (Fracture III Center) */}
      <polygon
        points="222,22 278,22 268,96 232,96"
        fill="#242024"
        stroke={selectedFracture === 'III' ? alloyStroke : '#78716c'}
        strokeWidth="2"
      />
      {/* Lower Miner Gallery Silhouette Below the Arch */}
      <path
        d="M118 212 H382"
        stroke="#44403c"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <text
        x="250"
        y="196"
        textAnchor="middle"
        fill="#a8a29e"
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
      >
        LOWER GALLERY · MINERS BELOW
      </text>

      {/* Clickable Fracture Nodes I–V */}
      {fractures.map((f) => {
        const isSelected = selectedFracture === f.id;
        return (
          <g
            key={f.id}
            onClick={() => onSelectFracture(f.id)}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={`Fracture ${f.id}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectFracture(f.id);
              }
            }}
          >
            <path
              d={f.crackPath}
              fill="none"
              stroke={isSelected ? alloyStroke : '#ef4444'}
              strokeWidth={isSelected ? '4' : '2.2'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx={f.x}
              cy={f.y}
              r={isSelected ? 19 : 16}
              fill={isSelected ? '#271e12' : '#121318'}
              stroke={isSelected ? alloyStroke : '#a8a29e'}
              strokeWidth={isSelected ? '2.5' : '1.6'}
            />
            <text
              x={f.x}
              y={f.y + 4}
              textAnchor="middle"
              fill={isSelected ? '#fef08a' : '#e7e5e4'}
              fontSize="12"
              fontWeight="700"
              fontFamily="Cinzel, Georgia, serif"
            >
              {f.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

interface HeartChamberExperienceProps {
  questState: SubArchQuestState;
  onSetLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onPersistState: (updater: (prev: SubArchQuestState) => SubArchQuestState) => void;
  onBackToBoiler: () => void;
  onReturnToGame: () => void;
}

export const HeartChamberExperience: React.FC<HeartChamberExperienceProps> = ({
  questState,
  onSetLang,
  onToggleCalmLights,
  onPersistState,
  onBackToBoiler,
  onReturnToGame,
}) => {
  const [subView, setSubView] = useState<HeartSubView>(() =>
    questState.heartShard ? 'RELIQUARY' : 'HEARTH'
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Easter egg interactive states
  const [creedOpen, setCreedOpen] = useState<boolean>(false);
  const [lanternOpen, setLanternOpen] = useState<boolean>(false);
  const [duckNote, setDuckNote] = useState<string | null>(null);
  const [duckBob, setDuckBob] = useState<boolean>(false);
  const [duckIdx, setDuckIdx] = useState<number>(0);

  // Beat 1: Relaxed 1.4s Hearth Draft Tending (6 vents, 10 drafts to seal)
  const [beat1Done, setBeat1Done] = useState<boolean>(questState.hearthTended);
  const [draftsSealed, setDraftsSealed] = useState<number>(questState.hearthTended ? HEARTH_GOAL : 0);
  const [activeVentIdx, setActiveVentIdx] = useState<number>(0);

  // Beat 2: Ceiling-Holders' Fracture Seal
  const [selectedFracture, setSelectedFracture] = useState<FractureId | null>(null);
  const [selectedAlloy, setSelectedAlloy] = useState<AlloyId | null>(null);
  const [whisperUnlocked, setWhisperUnlocked] = useState<boolean>(false);
  const [minting, setMinting] = useState<boolean>(false);

  // Part C: Copy confirmation
  const [copiedShard, setCopiedShard] = useState<boolean>(false);

  const copy = HEART_COPY[questState.lang];

  // Cleanly stop Chopin / 50 Hz audio on unmount
  useEffect(() => {
    return () => {
      heartChamberSoundscape.stop();
    };
  }, []);

  // Switch audio texture smoothly between Hearth & Shutter Post detour
  useEffect(() => {
    if (!soundEnabled) return;
    heartChamberSoundscape.setMode(
      subView === 'DETOUR_POST' || subView === 'SUN_SHORN_OVERLOOK' ? 'detour' : 'hearth'
    );
  }, [subView, soundEnabled]);

  // Relaxed 1.4-second cadence frost-draft cycle for Beat 1 (6 stone vents)
  useEffect(() => {
    if (subView !== 'HEARTH' || beat1Done) return;
    const timer = window.setInterval(() => {
      setActiveVentIdx((prev) => {
        const candidates = [0, 1, 2, 3, 4, 5].filter((i) => i !== prev);
        return candidates[Math.floor(Math.random() * candidates.length)];
      });
    }, DRAFT_CADENCE_MS);
    return () => window.clearInterval(timer);
  }, [subView, beat1Done]);

  const handleToggleAudio = () => {
    if (soundEnabled) {
      heartChamberSoundscape.stop();
      setSoundEnabled(false);
    } else {
      heartChamberSoundscape.start(
        subView === 'DETOUR_POST' || subView === 'SUN_SHORN_OVERLOOK' ? 'detour' : 'hearth'
      );
      setSoundEnabled(true);
    }
  };

  const handleTapVent = (ventIdx: number) => {
    if (beat1Done || ventIdx !== activeVentIdx) return;
    heartChamberSoundscape.playFrostDraftSealed();
    const nextCount = draftsSealed + 1;
    setDraftsSealed(nextCount);

    // Move draft smoothly to another vent so player gets immediate feedback
    const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== ventIdx);
    setActiveVentIdx(others[Math.floor(Math.random() * others.length)]);

    if (nextCount >= HEARTH_GOAL) {
      heartChamberSoundscape.playCrucibleIgnite();
      setBeat1Done(true);
      onPersistState((prev) => ({ ...prev, hearthTended: true }));
    }
  };

  const handleRestartHearth = () => {
    setBeat1Done(false);
    setDraftsSealed(0);
    setActiveVentIdx(Math.floor(Math.random() * 6));
  };

  const handleClickCeramicDuck = () => {
    heartChamberSoundscape.playCeramicDuckSqueak();
    setDuckBob(true);
    window.setTimeout(() => setDuckBob(false), 260);
    setDuckNote(copy.duckQuips[duckIdx % copy.duckQuips.length]);
    setDuckIdx((i) => i + 1);
  };

  const handleEnterArchway = useCallback(
    async (choice: ArchwayChoice) => {
      if (!selectedFracture || !selectedAlloy || minting) return;

      const isTrueExit =
        choice === 'center' &&
        selectedFracture === 'III' &&
        selectedAlloy === 'kintsugi_gold';

      if (isTrueExit) {
        setMinting(true);
        try {
          const shardToStore = questState.heartShard ?? (await mintHeartShardIII());
          heartChamberSoundscape.playReliquaryMint();
          onPersistState((prev) => ({
            ...prev,
            hearthTended: true,
            heartShard: shardToStore,
            unlockedEngines: {
              ...prev.unlockedEngines,
              heart: true,
            },
          }));
          setSubView('RELIQUARY');
        } finally {
          setMinting(false);
        }
      } else {
        // Any other combination or flanking archway routes cleanly to Part B: Shutter Post
        heartChamberSoundscape.playAlloySelect(false);
        setSubView('DETOUR_POST');
      }
    },
    [selectedFracture, selectedAlloy, minting, questState.heartShard, onPersistState]
  );

  const handleCopyShard = async () => {
    if (!questState.heartShard) return;
    try {
      await navigator.clipboard.writeText(questState.heartShard);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      setCopiedShard(false);
    }
  };

  const isDetourView = subView === 'DETOUR_POST' || subView === 'SUN_SHORN_OVERLOOK';

  return (
    <div
      className={`fixed inset-0 z-[75] bg-[#0a090c] text-slate-100 overflow-y-auto flex flex-col ${
        questState.calmLights ? 'quest-calm-lights' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={copy.chamberTitle}
    >
      {isDetourView ? <WatchCaptainShutterBackdrop /> : <HearthKintsugiBackdrop />}

      {/* Always-Visible Top Chamber Controls (Calm Lights, Mute, EN|ES, Back, Return to Game) */}
      <header className="relative z-20 px-4 sm:px-6 py-3.5 bg-[#0f0d12]/92 border-b border-stone-800/90 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              heartChamberSoundscape.stop();
              onBackToBoiler();
            }}
            className="px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1a1820] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToBoiler}</span>
          </button>

          <div className="min-w-0 flex items-center gap-2.5">
            <SanctumEngineIcon engine="heart" className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-[#FB7185] truncate">
                {isDetourView ? copy.detourTitle : copy.chamberTitle}
              </h2>
              <p className="text-[11px] text-stone-400 truncate hidden sm:block">
                {isDetourView ? copy.detourSubtitle : copy.chamberSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleCalmLights}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              questState.calmLights
                ? 'bg-amber-950/60 border-[#e5c158]/70 text-amber-200'
                : 'bg-[#1a1820] border-stone-700 text-stone-300 hover:text-white'
            }`}
          >
            🌙 {questState.calmLights ? copy.calmLightsOn : copy.calmLightsOff}
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-rose-950/65 border-rose-600/80 text-rose-100'
                : 'bg-[#1a1820] border-stone-700 text-stone-300 hover:text-white'
            }`}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{copy.muteLabel}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>{copy.unmuteLabel}</span>
              </>
            )}
          </button>

          <div
            className="inline-flex items-center p-0.5 bg-[#121117] border border-stone-700 rounded-lg shrink-0"
            role="group"
            aria-label="Language"
          >
            {(['en', 'es'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onSetLang(code)}
                className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  questState.lang === code
                    ? 'bg-[#e5c158] text-stone-950'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              heartChamberSoundscape.stop();
              onReturnToGame();
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.returnToGame}
          </button>
        </div>
      </header>

      {/* =================================================================== */}
      {/* VIEW 1: PART A — HEART CHAMBER III (KINTSUGI HEARTH & VIGIL)        */}
      {/* =================================================================== */}
      {subView === 'HEARTH' && (
        <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Alcove: Gothic B&W Cathode Screen + Unbroken Press Easter Eggs */}
          <aside className="lg:col-span-4 space-y-4">
            <GothicArchCathodeScreen
              calmLights={questState.calmLights}
              label={copy.gothicMonitorLabel}
              caption={copy.gothicMonitorCaption}
              calmCaption={copy.gothicMonitorCalmCaption}
            />

            {/* Clickable Carved Hearthstone (Flagship House Creed) */}
            <button
              type="button"
              onClick={() => setCreedOpen((v) => !v)}
              className="w-full text-left rounded-xl bg-[#161317] hover:bg-[#1e181d] border border-amber-800/70 hover:border-[#e5c158] p-3.5 transition-colors cursor-pointer space-y-1.5"
            >
              <p className="text-[11px] font-mono text-[#e5c158]">{copy.creedLabel}</p>
              <p className="text-xs sm:text-sm font-serif italic text-amber-50 leading-relaxed">
                &ldquo;{copy.creedQuote}&rdquo;
              </p>
              {creedOpen && (
                <p className="text-xs text-stone-300 pt-2 border-t border-stone-800 leading-relaxed">
                  {copy.creedExpanded}
                </p>
              )}
            </button>

            {/* Milicent's Frost-Rimmed Lantern + Tiny Kintsugi Ceramic Rubber Duck */}
            <div className="grid grid-cols-2 gap-3">
              {/* Chief Marshal Milicent's Lantern */}
              <button
                type="button"
                onClick={() => setLanternOpen((v) => !v)}
                className="rounded-xl bg-[#13141a] hover:bg-[#1a1c24] border border-sky-900/70 hover:border-sky-400/70 p-3 text-left transition-colors cursor-pointer space-y-2"
              >
                <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
                  <path d="M18 8 H30 L27 14 H21 Z" fill="#334155" stroke="#bae6fd" strokeWidth="1.4" />
                  <path
                    d="M14 14 H34 L31 38 H17 Z"
                    fill="#161b26"
                    stroke="#7dd3fc"
                    strokeWidth="1.8"
                  />
                  {/* Frost Rim Crystals */}
                  <path d="M13 15 L17 19 M35 15 L31 19" stroke="#e0f2fe" strokeWidth="1.5" />
                  {/* Warm Tallow Flame */}
                  <path
                    d="M24 20 C27 25 27 30 24 33 C21 30 21 25 24 20 Z"
                    fill="#f59e0b"
                    stroke="#fef08a"
                    strokeWidth="1"
                  />
                  <rect x="13" y="38" width="22" height="4" rx="1" fill="#475569" />
                </svg>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-sky-200 leading-tight">
                    {copy.lanternTitle}
                  </p>
                  <p className="text-[10.5px] font-mono text-stone-400">{copy.lanternSubtitle}</p>
                </div>
              </button>

              {/* Tiny Kintsugi-Mended Ceramic Rubber Duck */}
              <button
                type="button"
                onClick={handleClickCeramicDuck}
                className="rounded-xl bg-[#161318] hover:bg-[#1f1920] border border-amber-800/70 hover:border-[#fde047] p-3 text-left transition-colors cursor-pointer space-y-2"
              >
                <svg
                  viewBox="0 0 48 42"
                  className={`w-10 h-10 transition-transform duration-150 ${
                    duckBob ? '-translate-y-1 rotate-6' : ''
                  }`}
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Cream Ceramic Duck Body */}
                  <path
                    d="M7 26 C7 20 13 18 19 20 L23 15 C22 10 25.5 6 30.5 6 C35.5 6 38.5 9.5 38 14 L44 15.5 L38 18.5 C38 27 31.5 33 21 33 C12 33 7 30 7 26 Z"
                    fill="#e7e5e4"
                    stroke="#a8a29e"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Golden Kintsugi Lacquer Mend Seams */}
                  <path
                    d="M17 20 L22 26 L18 32 M27 12 L31 18 L28 28"
                    stroke="#eab308"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle cx="32.5" cy="11.5" r="1.6" fill="#1c1917" />
                </svg>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-amber-200 leading-tight">
                    {copy.duckTitle}
                  </p>
                  <p className="text-[10.5px] font-mono text-stone-400">Kintsugi · Gold</p>
                </div>
              </button>
            </div>

            {lanternOpen && (
              <div className="rounded-xl bg-[#101822] border border-sky-800/70 p-3 flex items-start justify-between gap-2 text-xs text-sky-100 leading-relaxed">
                <span>{copy.lanternNote}</span>
                <button
                  type="button"
                  onClick={() => setLanternOpen(false)}
                  className="text-stone-400 hover:text-white cursor-pointer shrink-0"
                  aria-label="Close lantern note"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {duckNote && (
              <div className="rounded-xl bg-[#1e1812] border border-amber-700/70 p-3 flex items-start justify-between gap-2 text-xs text-amber-100 leading-relaxed">
                <span>{duckNote}</span>
                <button
                  type="button"
                  onClick={() => setDuckNote(null)}
                  className="text-stone-400 hover:text-white cursor-pointer shrink-0"
                  aria-label="Close duck note"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </aside>

          {/* Right Main Stage: Beat 1 (Hearth Draft Tending) → Beat 2 (Fracture Seal) */}
          <main className="lg:col-span-8 space-y-5">
            {!beat1Done ? (
              /* BEAT 1: RELAXED 1.4s HEARTH DRAFT TENDING */
              <section className="rounded-2xl bg-[#141218]/95 border border-rose-900/75 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.6)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-amber-300">{copy.beat1Badge}</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-50">
                      {copy.beat1Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-300 max-w-xl leading-relaxed">
                      {copy.beat1Desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRestartHearth}
                    className="px-3 py-1.5 text-xs font-medium text-stone-200 hover:text-white bg-[#1e1b24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{copy.beat1Restart}</span>
                  </button>
                </div>

                {/* Progress Bar + Crucible Glow Meter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="text-stone-300">{copy.beat1ProgressLabel}</span>
                    <span className="text-[#e5c158] font-bold">
                      {draftsSealed} / {HEARTH_GOAL}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#0d0c10] border border-stone-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-600 via-amber-500 to-[#fde047] transition-all duration-200"
                      style={{ width: `${Math.min(100, (draftsSealed / HEARTH_GOAL) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Central Molten Gold Crucible Indicator */}
                <div className="flex items-center justify-center gap-2.5 py-2 text-xs font-mono text-amber-200">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>{copy.beat1CrucibleLabel}</span>
                </div>

                {/* 6 Tactile Stone Hearth Vents (3x2 Grid, Large Touch Targets >= 96px) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[0, 1, 2, 3, 4, 5].map((ventIdx) => {
                    const isDraftActive = activeVentIdx === ventIdx;
                    return (
                      <button
                        key={ventIdx}
                        type="button"
                        onClick={() => handleTapVent(ventIdx)}
                        className={`min-h-[104px] rounded-xl border-2 p-4 flex flex-col items-center justify-center gap-2 transition-all duration-150 select-none focus-visible:outline-2 focus-visible:outline-amber-300 ${
                          isDraftActive
                            ? 'bg-gradient-to-b from-sky-950/90 via-[#10233a] to-[#0f172a] border-sky-400 shadow-[0_0_24px_rgba(56,189,248,0.3)] cursor-pointer hover:scale-[1.02] active:scale-[0.97]'
                            : 'bg-[#111015] border-stone-800/90 cursor-default'
                        }`}
                      >
                        {isDraftActive ? (
                          <>
                            <Snowflake className="w-7 h-7 text-sky-300" />
                            <span className="text-xs font-semibold text-sky-100">
                              {copy.beat1VentActive}
                            </span>
                          </>
                        ) : (
                          <>
                            <Flame className="w-5 h-5 text-amber-700/70" />
                            <span className="text-[11px] font-mono text-stone-500">
                              {copy.beat1VentWarm} · #{ventIdx + 1}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
              /* BEAT 2: THE CEILING-HOLDERS' FRACTURE SEAL */
              <section className="rounded-2xl bg-[#141218]/95 border border-[#e5c158]/50 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.6)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#e5c158]">{copy.beat2Badge}</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-50">
                      {copy.beat2Title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {questState.heartShard && (
                      <button
                        type="button"
                        onClick={() => setSubView('RELIQUARY')}
                        className="px-3 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
                      >
                        {copy.openReliquaryBtn}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRestartHearth}
                      className="px-3 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1e1b24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.replayBeat1}
                    </button>
                  </div>
                </div>

                {/* Returning Mason's Whisper (unlocked when returning via Warm Crimson Arch in Part B) */}
                {whisperUnlocked && (
                  <div className="p-3.5 rounded-xl bg-rose-950/45 border border-rose-500/70 space-y-1">
                    <p className="text-[11px] font-mono font-semibold text-rose-300">
                      ❤️ {copy.whisperBannerTitle}
                    </p>
                    <p className="text-xs sm:text-sm font-serif italic text-amber-100">
                      &ldquo;{copy.whisperQuote}&rdquo;
                    </p>
                  </div>
                )}

                {/* Mason's Ledger Clue Inscription */}
                <div className="p-4 rounded-xl bg-[#0f0e13] border border-stone-800 space-y-1.5">
                  <p className="text-[11px] font-mono text-[#e5c158]">{copy.beat2LedgerHeading}</p>
                  <p className="text-xs sm:text-sm text-stone-200 font-serif italic leading-relaxed">
                    &ldquo;{copy.beat2LedgerQuote}&rdquo;
                  </p>
                </div>

                {/* Load-Bearing Stone Archway Visual Diagram (Clickable Fractures I–V) */}
                <div className="p-4 rounded-xl bg-[#0d0c11] border border-stone-800/90 space-y-3">
                  <LoadBearingArchwaySVG
                    selectedFracture={selectedFracture}
                    selectedAlloy={selectedAlloy}
                    onSelectFracture={(id) => {
                      setSelectedFracture(id);
                      heartChamberSoundscape.playAlloySelect(id === 'III');
                    }}
                  />

                  {/* Explicit Tactile Fracture Selector Row */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-stone-300">
                      {copy.beat2FractureLabel}
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {FRACTURE_ORDER.map((fId) => {
                        const active = selectedFracture === fId;
                        return (
                          <button
                            key={fId}
                            type="button"
                            onClick={() => {
                              setSelectedFracture(fId);
                              heartChamberSoundscape.playAlloySelect(fId === 'III');
                            }}
                            className={`py-2.5 rounded-lg font-display text-sm sm:text-base font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2a2114] border-[#e5c158] text-[#fde047]'
                                : 'bg-[#17161d] border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white'
                            }`}
                          >
                            {fId}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Binding Alloy Selector */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-stone-300">{copy.beat2AlloyLabel}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'cold_iron', label: copy.alloyColdIron },
                        { id: 'brittle_lead', label: copy.alloyBrittleLead },
                        { id: 'kintsugi_gold', label: copy.alloyKintsugiGold },
                      ] as const
                    ).map((opt) => {
                      const active = selectedAlloy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedAlloy(opt.id);
                            heartChamberSoundscape.playAlloySelect(opt.id === 'kintsugi_gold');
                          }}
                          className={`px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? opt.id === 'kintsugi_gold'
                                ? 'bg-[#2d2312] border-[#fde047] text-[#fde68a]'
                                : 'bg-[#22242c] border-stone-400 text-white'
                              : 'bg-[#16151c] border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Onward Stone Archways */}
                <div className="space-y-2.5 pt-2 border-t border-stone-800">
                  <p className="text-xs font-semibold text-stone-300">{copy.beat2ArchwaysLabel}</p>
                  {(!selectedFracture || !selectedAlloy) && (
                    <p className="text-xs text-stone-400">{copy.beat2SelectHint}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                    {(
                      [
                        {
                          choice: 'left' as const,
                          title: copy.archLeftTitle,
                          sub: copy.archLeftSub,
                          isCenter: false,
                        },
                        {
                          choice: 'center' as const,
                          title: copy.archCenterTitle,
                          sub: copy.archCenterSub,
                          isCenter: true,
                        },
                        {
                          choice: 'right' as const,
                          title: copy.archRightTitle,
                          sub: copy.archRightSub,
                          isCenter: false,
                        },
                      ] as const
                    ).map((arch) => {
                      const ready = Boolean(selectedFracture && selectedAlloy) && !minting;
                      const attuned =
                        arch.isCenter &&
                        selectedFracture === 'III' &&
                        selectedAlloy === 'kintsugi_gold';

                      return (
                        <button
                          key={arch.choice}
                          type="button"
                          disabled={!ready}
                          onClick={() => handleEnterArchway(arch.choice)}
                          className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-3 transition-all duration-150 ${
                            !ready
                              ? 'bg-[#101015] border-stone-800/80 opacity-50 cursor-not-allowed'
                              : arch.isCenter
                                ? attuned
                                  ? 'bg-gradient-to-b from-rose-950/75 via-[#241418] to-[#141117] border-[#fde047] shadow-[0_0_24px_rgba(244,63,94,0.28)] cursor-pointer hover:-translate-y-0.5'
                                  : 'bg-gradient-to-b from-rose-950/40 via-[#1a1418] to-[#131116] border-rose-800/80 hover:border-rose-400 cursor-pointer hover:-translate-y-0.5'
                                : 'bg-[#14151b] border-stone-700 hover:border-stone-500 cursor-pointer hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="space-y-1">
                            <p
                              className={`font-display text-sm font-bold ${
                                arch.isCenter ? 'text-rose-200' : 'text-stone-200'
                              }`}
                            >
                              {arch.isCenter ? '❤️ ' : ''}
                              {arch.title}
                            </p>
                            <p className="text-[11px] text-stone-400">{arch.sub}</p>
                          </div>
                          <span className="text-[11px] font-mono text-amber-300/90">
                            {ready ? '→' : '—'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW 2: PART B — WATCH-CAPTAIN'S SHUTTER POST (TWO-DOOR LABYRINTH)  */}
      {/* =================================================================== */}
      {subView === 'DETOUR_POST' && (
        <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 space-y-4">
            <ShutterClockCathodeScreen
              calmLights={questState.calmLights}
              label={copy.detourClockLabel}
              caption={copy.detourClockCaption}
              calmCaption={copy.detourClockCalmCaption}
            />
          </aside>

          <main className="lg:col-span-8 rounded-2xl bg-[#11131a]/92 border border-stone-700/90 p-5 sm:p-7 space-y-6 shadow-[0_24px_56px_rgba(0,0,0,0.72)]">
            <div className="space-y-2">
              <p className="text-xs font-mono text-rose-300">{copy.detourSubtitle}</p>
              <h3 className="font-display text-2xl font-bold text-slate-100">
                {copy.detourTitle}
              </h3>
              <p className="text-sm text-stone-300 leading-relaxed">{copy.detourNotice}</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-stone-800">
              <p className="text-xs font-semibold text-stone-300">{copy.detourChooseHeading}</p>

              {/* EXACTLY TWO ONWARD DOORS (Universal Color + Iconology Grammar) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {/* Door 1: Warm Harmonic Crimson Arch (Pulse-Heart & Ember Crest) */}
                <button
                  type="button"
                  onClick={() => {
                    heartChamberSoundscape.playAlloySelect(true);
                    setWhisperUnlocked(true);
                    setSubView('HEARTH');
                  }}
                  className="group text-left rounded-xl bg-gradient-to-b from-rose-950/65 via-[#221216] to-[#141115] border-2 border-rose-500/80 hover:border-[#fde047] p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="space-y-3">
                    <svg viewBox="0 0 64 64" className="w-14 h-14 mx-auto" fill="none" aria-hidden="true">
                      <circle cx="32" cy="32" r="28" fill="#1e0f13" stroke="#f87171" strokeWidth="2.2" />
                      <path
                        d="M32 48 L16 33 C12.5 29 13.5 22 18.5 19.5 C23 17 28.5 19 32 23.5 C35.5 19 41 17 45.5 19.5 C50.5 22 51.5 29 48 33 Z"
                        fill="#7f1d1d"
                        stroke="#fca5a5"
                        strokeWidth="2"
                      />
                      <path
                        d="M32 25 C35 30 36 34 32 40 C28 34 29 30 32 25 Z"
                        fill="#f59e0b"
                        stroke="#fef08a"
                        strokeWidth="1.2"
                      />
                    </svg>
                    <div className="text-center space-y-1">
                      <h4 className="font-display text-base font-bold text-rose-200">
                        {copy.doorCrimsonTitle}
                      </h4>
                      <p className="text-xs font-mono text-amber-200/90">{copy.doorCrimsonSub}</p>
                    </div>
                  </div>
                  <p className="text-xs text-stone-300 text-center pt-2 border-t border-rose-900/60">
                    {copy.doorCrimsonCrest}
                  </p>
                </button>

                {/* Door 2: Cold Discordant Slate Arch (Inverted Hybrid Crest) */}
                <button
                  type="button"
                  onClick={() => {
                    heartChamberSoundscape.playAlloySelect(false);
                    setSubView('SUN_SHORN_OVERLOOK');
                  }}
                  className="group text-left rounded-xl bg-gradient-to-b from-slate-900/90 via-[#151a24] to-[#10131a] border-2 border-slate-600/80 hover:border-blue-400/80 p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="space-y-3">
                    <svg viewBox="0 0 64 64" className="w-14 h-14 mx-auto" fill="none" aria-hidden="true">
                      <polygon
                        points="32,6 58,32 32,58 6,32"
                        fill="#0f172a"
                        stroke="#64748b"
                        strokeWidth="2.2"
                      />
                      {/* Inverted Hybrid Broken Crest */}
                      <path
                        d="M20 24 L32 44 L44 24 M18 32 H46 M32 14 V50"
                        stroke="#94a3b8"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="32" cy="32" r="5" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.6" />
                    </svg>
                    <div className="text-center space-y-1">
                      <h4 className="font-display text-base font-bold text-slate-200">
                        {copy.doorSlateTitle}
                      </h4>
                      <p className="text-xs font-mono text-slate-400">{copy.doorSlateSub}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 text-center pt-2 border-t border-slate-800">
                    {copy.doorSlateCrest}
                  </p>
                </button>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW 3: SUN-SHORN WASTE OVERLOOK (MISTY LABYRINTH LOOP)             */}
      {/* =================================================================== */}
      {subView === 'SUN_SHORN_OVERLOOK' && (
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
          <section className="w-full max-w-xl rounded-2xl bg-[#11151f]/94 border border-slate-700 p-6 sm:p-8 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <p className="text-xs font-mono text-slate-400">{copy.overlookSubtitle}</p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-100">
              {copy.overlookTitle}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-serif italic">
              &ldquo;{copy.overlookBody}&rdquo;
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubView('DETOUR_POST')}
                className="px-6 py-3 text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                {copy.overlookReturnBtn}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW 4: PART C — HEART SHARD III RELIQUARY & SANCTUM CONVERGENCE    */}
      {/* =================================================================== */}
      {subView === 'RELIQUARY' && (
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
          <section className="w-full max-w-2xl rounded-2xl bg-[#161218]/95 border-2 border-[#e5c158]/80 p-6 sm:p-8 space-y-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.78)]">
            <div className="space-y-3">
              <div className="flex justify-center">
                <SanctumShardBadge
                  engine="heart"
                  label={copy.reliquaryClearedBadge}
                  active
                />
              </div>
              <div className="flex justify-center">
                <SanctumEngineIcon engine="heart" className="w-16 h-16" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FB7185]">
                {copy.reliquaryTitle}
              </h3>
              <p className="text-sm text-stone-300">{copy.reliquarySubtitle}</p>
            </div>

            {/* Minted SHA-256 Heart Shard III Display + One-Click Copy */}
            <div className="p-5 rounded-xl bg-[#0e0c11] border border-amber-700/70 space-y-3">
              <p className="text-xs font-mono text-stone-400">{copy.reliquaryShardLabel}</p>
              <p className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-[#fde047] tabular-nums select-all">
                {questState.heartShard ?? 'HRT3-MINTING'}
              </p>
              <button
                type="button"
                onClick={handleCopyShard}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {copiedShard ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{copy.copiedShardBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>📋 {copy.copyShardBtn}</span>
                  </>
                )}
              </button>
            </div>

            {/* Glowing Three-World Convergence Banner */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-rose-950/60 via-[#221614] to-[#1a1510] border border-rose-500/70 space-y-3">
              <div className="flex items-center justify-center gap-2 text-rose-200">
                <CheckCircle2 className="w-5 h-5 text-[#fde047] shrink-0" />
                <span className="font-mono text-xs font-semibold text-amber-200">
                  HRT1 + HRT2 + HRT3 → FORGE OF THE HEART
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-50 leading-relaxed">
                {copy.convergenceBanner}
              </p>
              <a
                href={SANCTUM_BRIDGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-gradient-to-b from-[#f3d16b] to-[#d9a430] hover:from-[#fde082] hover:to-[#e5b33d] rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>{copy.sanctumBridgeBtn}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setSubView('HEARTH')}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1b24] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.revisitChamberBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  heartChamberSoundscape.stop();
                  onBackToBoiler();
                }}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1b24] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.backToBoiler}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
