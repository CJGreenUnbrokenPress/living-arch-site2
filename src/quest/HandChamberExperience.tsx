/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Hand Chamber III ("Thunder's Anvil Forge & The Ceiling-Holders' Buttress"),
 * Part B Two-Door Labyrinth Recovery Room ("The Glass-Spine Watch Shutter" +
 * "Slag-Cart Siding"), and Part C Hand Shard III Reliquary.
 * Bilingual (EN | ES), WCAG 2.3.1 motion-safe (<3 Hz), zero plaintext secrets.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  Hammer,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SanctumEngineIcon, SanctumShardBadge } from '../components/SanctumEmblems';
import { FoundryFlywheelCathodeScreen, PendulumGearsCathodeScreen } from './HandCathodeScreens';
import { handChamberSoundscape } from './handChamberSoundscape';
import {
  QuestLang,
  SANCTUM_BRIDGE_URL,
  SubArchQuestState,
  mintHandShardIII,
} from './questConfig';

type HandSubView = 'FORGE' | 'WATCH_SHUTTER' | 'SLAG_SIDING' | 'RELIQUARY';
type FoundryArchChoice = 'left' | 'center' | 'right';

const RIVET_GOAL = 3;

interface HandChamberCopy {
  backToBoiler: string;
  chamberTitle: string;
  chamberSubtitle: string;
  calmLightsOn: string;
  calmLightsOff: string;
  muteLabel: string;
  unmuteLabel: string;
  returnToGame: string;
  flywheelLabel: string;
  flywheelCaption: string;
  flywheelCalmCaption: string;
  chestLabel: string;
  chestStamp: string;
  chestDetails: string;
  duckTitle: string;
  duckSubtitle: string;
  duckQuips: string[];
  beat1Badge: string;
  beat1Title: string;
  beat1Desc: string;
  beat1LatchesLabel: string;
  beat1ReheatBtn: string;
  beat1ThrowBtn: string;
  beat1ThrowingBtn: string;
  beat1PowerLabel: string;
  beat1SweetZoneLabel: string;
  beat1HitMsg: string;
  beat1MissMsg: string;
  beat1TapHint: string;
  beat2Badge: string;
  beat2Title: string;
  beat2RuleHeading: string;
  beat2RuleQuote: string;
  westPillarLabel: string;
  crownPinLabel: string;
  eastPillarLabel: string;
  tonsUnit: string;
  totalLoadLabel: string;
  crownRatioLabel: string;
  lateralShearLabel: string;
  zeroShearBadge: string;
  archwaysHeading: string;
  archLeftTitle: string;
  archLeftSub: string;
  archCenterTitle: string;
  archCenterSub: string;
  archRightTitle: string;
  archRightSub: string;
  replayBeat1: string;
  openReliquaryBtn: string;
  grimslamTipTitle: string;
  grimslamTipQuote: string;
  shutterTitle: string;
  shutterSubtitle: string;
  shutterNotice: string;
  shutterMonitorLabel: string;
  shutterMonitorCaption: string;
  shutterMonitorCalmCaption: string;
  shutterChooseHeading: string;
  doorAmberTitle: string;
  doorAmberSub: string;
  doorAmberCrest: string;
  doorSlateTitle: string;
  doorSlateSub: string;
  doorSlateCrest: string;
  sidingTitle: string;
  sidingSubtitle: string;
  sidingBody: string;
  sidingReturnBtn: string;
  reliquaryClearedBadge: string;
  reliquaryTitle: string;
  reliquarySubtitle: string;
  reliquaryShardLabel: string;
  copyShardBtn: string;
  copiedShardBtn: string;
  convergenceBanner: string;
  sanctumBridgeBtn: string;
  revisitForgeBtn: string;
}

const HAND_COPY: Record<QuestLang, HandChamberCopy> = {
  en: {
    backToBoiler: 'Sub-Arch Boiler',
    chamberTitle: "Hand Chamber III — Thunder's Anvil Forge",
    chamberSubtitle: "The Ceiling-Holders' Buttress · Northern Foundry",
    calmLightsOn: 'Calm Lights: On',
    calmLightsOff: 'Calm Lights',
    muteLabel: 'Mute',
    unmuteLabel: 'Soundscape',
    returnToGame: 'Return to Game',
    flywheelLabel: 'Iron Pillar Cathode · 1927 Foundry',
    flywheelCaption: 'Giant flywheel, lever-hands & steam-hammer silhouette',
    flywheelCalmCaption: 'Calm Lights active · Static silver-nitrate foundry frame',
    chestLabel: 'Iron-Bound Supply Chest',
    chestStamp:
      "NORTHERN EXPEDITION — Chief Marshal Milicent, Grimslam, Grok & Izzy — Cross the Glass Spine to Thunder's Anvil",
    chestDetails:
      'Packed with spare star-iron pitons, oat-barley hearth loaves baked by Grok, chalk plumb-lines, and Izzy’s annotated maps of the Glass Spine fault crossings.',
    duckTitle: 'Wrought-Iron Rubber Duck',
    duckSubtitle: 'Cooling beside the slack tub',
    duckQuips: [
      'Clink-squeak! Grimslam hammered this iron duck during a blizzard watch—never rusts, never sinks.',
      'Clink-squeak! Watch the thermodynamic scale: 12 tons split across equal shoulders with two-fifths suspended at the crown.',
      'Clink-squeak! If a watch shutter drops on you, trust the Warm Forged-Amber Anvil-Hand crest to lead you back.',
    ],
    beat1Badge: 'Beat 1 · Quench-Bucket Rivet Pitch',
    beat1Title: 'Pitch 3 Glowing Rivets Into the Quench Bucket',
    beat1Desc:
      'Use the blacksmith tongs to arc-toss 3 molten amber rivets into the wide iron quench bucket on the right column. Tap when the arc gauge enters the gold zone—or click directly on the forge arena.',
    beat1LatchesLabel: 'Brass Latches Lit',
    beat1ReheatBtn: 'Re-Heat Rivets',
    beat1ThrowBtn: 'Pitch Glowing Rivet',
    beat1ThrowingBtn: 'In Flight...',
    beat1PowerLabel: 'Arc Toss Power',
    beat1SweetZoneLabel: 'Quench Zone',
    beat1HitMsg: 'SIZZLE! Rivet quenched cleanly—brass latch engaged!',
    beat1MissMsg: 'CLANG! Rivet bounced off the iron lip—toss again when inside the gold zone.',
    beat1TapHint: 'Tip: Any arc between 52% and 86% sinks cleanly into the wide iron quench bucket.',
    beat2Badge: 'Beat 2 · The Thermodynamic Buttress Rig',
    beat2Title: 'Balance the 12-Ton Mountain Roof Counterweights',
    beat2RuleHeading: 'Master Mason’s Thermodynamic Rule',
    beat2RuleQuote:
      'Where magic obeys thermodynamics, 12 Tons of Mountain Roof press downward. Symmetric West and East pillars must carry equal heavy thrust while the suspended Central Crown Pin carries exactly two-fifths of a single outer pillar—reducing lateral shear to 0.0 kN.',
    westPillarLabel: 'West Pillar',
    crownPinLabel: 'Central Crown Pin',
    eastPillarLabel: 'East Pillar',
    tonsUnit: 'Tons',
    totalLoadLabel: 'Total Load',
    crownRatioLabel: 'Crown / Pillar',
    lateralShearLabel: 'Lateral Shear',
    zeroShearBadge: '0.0 kN · FORGED KINTSUGI EQUILIBRIUM',
    archwaysHeading: 'Step Through One of the Three Monumental Foundry Archways',
    archLeftTitle: 'Slag-Vent Flanking Arch',
    archLeftSub: 'West Foundry Runnel',
    archCenterTitle: 'Forged-Amber Anvil-Hand Archway',
    archCenterSub: 'Central Buttress Keystone Passage',
    archRightTitle: 'Cold-Quench Flanking Arch',
    archRightSub: 'East Foundry Runnel',
    replayBeat1: 'Replay Rivet Pitch',
    openReliquaryBtn: 'Open Hand Shard III Reliquary',
    grimslamTipTitle: "Grimslam's Muttered Tip from the Amber Arch",
    grimslamTipQuote: 'Twelve tons total: five on each shoulder, two on the crown pin...',
    shutterTitle: 'The Glass-Spine Watch Shutter',
    shutterSubtitle: 'Frost-Rimmed Foundry Watch Post · Two-Door Labyrinth',
    shutterNotice:
      'A heavy louver shutter slammed across the smelter gallery! Read the color and crest of the two onward doors to find your way back to Thunder’s Anvil.',
    shutterMonitorLabel: 'Watch Post CRT · Pendulum Gears',
    shutterMonitorCaption: 'Static-flecked silent-film escapement gears',
    shutterMonitorCalmCaption: 'Calm Lights active · Static pendulum frame',
    shutterChooseHeading: 'Two Onward Doors — Read Color & Iconology',
    doorAmberTitle: 'Warm Harmonic Forged-Amber Arch',
    doorAmberSub: 'Anvil-Hand & Gear Crest · Harmonic Return',
    doorAmberCrest: "Warm amber foundry resonance · Direct path back to Thunder's Anvil",
    doorSlateTitle: 'Cold Discordant Slate Arch',
    doorSlateSub: 'Inverted Hybrid Crest · Outer Rail Loop',
    doorSlateCrest: 'Cold discordant ironwork · Routes toward the frosted slag-cart siding',
    sidingTitle: 'Slag-Cart Siding',
    sidingSubtitle: 'Frosted Foundry Rail Crossroad · Labyrinth Loop',
    sidingBody:
      'Rusted ore carts sit frozen along a blind basalt siding overlooking the Glass Spine chasm. The inverted hybrid crest loops back into the smelter perimeter—return to the Watch Shutter and follow the Warm Forged-Amber Anvil-Hand crest.',
    sidingReturnBtn: 'Return to Glass-Spine Watch Shutter',
    reliquaryClearedBadge: 'PORTAL OF THE HAND · CLEARED',
    reliquaryTitle: 'Hand Shard III Reliquary',
    reliquarySubtitle: "Thunder's Anvil Holds at 0.0 kN Lateral Shear",
    reliquaryShardLabel: 'Minted Hand Shard III (Saved Locally)',
    copyShardBtn: 'Copy Hand Shard III / Copiar Fragmento III',
    copiedShardBtn: 'Copied Hand Shard III!',
    convergenceBanner:
      "🛠️ THUNDER'S ANVIL ANSWERS: Carry HND1 (Brain Blaster) + HND2 (Evo Crush) + HND3 (The Living Arch) to Sub-Vault II: The Forge of the Hand at https://unbrokenpress.com/#sanctum to mint your Master HAND ENGINE KEY!",
    sanctumBridgeBtn: 'Travel to Sub-Vault II: Forge of the Hand (unbrokenpress.com)',
    revisitForgeBtn: "Inspect Thunder's Anvil",
  },
  es: {
    backToBoiler: 'Calderas Sub-Arco',
    chamberTitle: 'Cámara de la Mano III — Forja del Yunque del Trueno',
    chamberSubtitle: 'Contrafuerte de los Sostenedores · Fundición Norte',
    calmLightsOn: 'Luces Suaves: Sí',
    calmLightsOff: 'Luces Suaves',
    muteLabel: 'Silenciar',
    unmuteLabel: 'Sonido',
    returnToGame: 'Volver al Juego',
    flywheelLabel: 'Monitor del Pilar · Fundición 1927',
    flywheelCaption: 'Volante gigante, palancas y martillo de vapor monocromo',
    flywheelCalmCaption: 'Luces Suaves activas · Fotograma fijo de fundición',
    chestLabel: 'Cofre de Suministros con Herrajes',
    chestStamp:
      'EXPEDICIÓN DEL NORTE — Mariscal Jefe Milicent, Grimslam, Grok e Izzy — Cruzar la Espina de Vidrio hacia el Yunque del Trueno',
    chestDetails:
      'Cargado con pitones de hierro estelar, hogazas de cebada horneadas por Grok, plomadas de tiza y los mapas de Izzy sobre las fallas de la Espina de Vidrio.',
    duckTitle: 'Pato de Hierro Forjado',
    duckSubtitle: 'Enfriándose junto a la cuba de temple',
    duckQuips: [
      '¡Clinc-cuac! Grimslam forjó este pato durante una guardia en la ventisca: jamás se oxida ni se hunde.',
      '¡Clinc-cuac! Vigila la escala termodinámica: 12 toneladas repartidas en hombros iguales con dos quintos en el pasador central.',
      '¡Clinc-cuac! Si cae una persiana de guardia, confía en el emblema cálido Ámbar Forjado del Yunque y la Mano.',
    ],
    beat1Badge: 'Compás 1 · Lanzamiento de Remaches al Temple',
    beat1Title: 'Lanza 3 Remaches Incandescentes a la Cuba de Temple',
    beat1Desc:
      'Usa las tenazas para lanzar 3 remaches ámbar incandescentes a la cuba ancha de hierro en la columna derecha. Pulsa cuando el medidor cruce la zona dorada o haz clic directo en la forja.',
    beat1LatchesLabel: 'Pestillos de Latón',
    beat1ReheatBtn: 'Recalentar Remaches',
    beat1ThrowBtn: 'Lanzar Remache',
    beat1ThrowingBtn: 'En Vuelo...',
    beat1PowerLabel: 'Fuerza de Arco',
    beat1SweetZoneLabel: 'Zona de Temple',
    beat1HitMsg: '¡FSSS! Remache templado con precisión: ¡pestillo de latón iluminado!',
    beat1MissMsg: '¡CLANC! El remache rebotó en el borde; vuelve a lanzar en la zona dorada.',
    beat1TapHint: 'Consejo: cualquier arco entre 52% y 86% cae limpio en la cuba ancha.',
    beat2Badge: 'Compás 2 · Aparejo Termodinámico del Contrafuerte',
    beat2Title: 'Equilibra los Contrapesos del Techo de 12 Toneladas',
    beat2RuleHeading: 'Regla Termodinámica del Maestro Albañil',
    beat2RuleQuote:
      'Donde la magia obedece la termodinámica, 12 Toneladas de Techo Montañoso presionan hacia abajo. Los pilares Oeste y Este deben soportar igual empuje pesado mientras el Pasador Central de Corona sostiene exactamente dos quintos de un solo pilar exterior, reduciendo la cizalladura lateral a 0.0 kN.',
    westPillarLabel: 'Pilar Oeste',
    crownPinLabel: 'Pasador de Corona',
    eastPillarLabel: 'Pilar Este',
    tonsUnit: 'Ton',
    totalLoadLabel: 'Carga Total',
    crownRatioLabel: 'Corona / Pilar',
    lateralShearLabel: 'Cizalladura',
    zeroShearBadge: '0.0 kN · EQUILIBRIO KINTSUGI FORJADO',
    archwaysHeading: 'Cruza Uno de los Tres Arcos Monumentales de la Fundición',
    archLeftTitle: 'Arco Lateral de Escoria',
    archLeftSub: 'Canal Oeste de Fundición',
    archCenterTitle: 'Arco Ámbar Forjado del Yunque y Mano',
    archCenterSub: 'Pasaje Central de la Clave del Contrafuerte',
    archRightTitle: 'Arco Lateral de Temple Frío',
    archRightSub: 'Canal Este de Fundición',
    replayBeat1: 'Repetir Remaches',
    openReliquaryBtn: 'Abrir Relicario del Fragmento III',
    grimslamTipTitle: 'Consejo Murmurado de Grimslam desde el Arco Ámbar',
    grimslamTipQuote: 'Doce toneladas en total: cinco en cada hombro, dos en el pasador de corona...',
    shutterTitle: 'La Persiana de Guardia de la Espina de Vidrio',
    shutterSubtitle: 'Puesto Escarchado de Fundición · Laberinto de Dos Puertas',
    shutterNotice:
      '¡Una pesada persiana metálica cerró la galería de fundición! Lee el color y el emblema de las dos puertas para regresar al Yunque del Trueno.',
    shutterMonitorLabel: 'CRT de Guardia · Engranajes de Péndulo',
    shutterMonitorCaption: 'Engranajes monocromos de película muda con estática',
    shutterMonitorCalmCaption: 'Luces Suaves activas · Fotograma fijo de péndulo',
    shutterChooseHeading: 'Dos Puertas Adelante — Lee Color e Iconología',
    doorAmberTitle: 'Arco Ámbar Forjado Armónico Cálido',
    doorAmberSub: 'Emblema Yunque-Mano y Engranaje · Retorno Armónico',
    doorAmberCrest: 'Resonancia cálida de fundición · Paso directo al Yunque del Trueno',
    doorSlateTitle: 'Arco Pizarra Discordante Frío',
    doorSlateSub: 'Emblema Híbrido Invertido · Bucle de Vías',
    doorSlateCrest: 'Hierro frío discordante · Conduce al desvío de carros de escoria',
    sidingTitle: 'Desvío de Carros de Escoria',
    sidingSubtitle: 'Cruce Ferroviario Escarchado · Bucle del Laberinto',
    sidingBody:
      'Carros de mineral oxidados yacen congelados en una vía muerta sobre el abismo de la Espina de Vidrio. El emblema híbrido invertido solo rodea el perímetro: regresa a la Persiana de Guardia y confía en el emblema cálido Ámbar Forjado del Yunque y la Mano.',
    sidingReturnBtn: 'Volver a la Persiana de la Espina de Vidrio',
    reliquaryClearedBadge: 'PORTAL DE LA MANO · COMPLETADO',
    reliquaryTitle: 'Relicario del Fragmento de la Mano III',
    reliquarySubtitle: 'El Yunque del Trueno Resiste con 0.0 kN de Cizalladura',
    reliquaryShardLabel: 'Fragmento de la Mano III Acuñado (Guardado Localmente)',
    copyShardBtn: 'Copiar Fragmento III / Copy Hand Shard III',
    copiedShardBtn: '¡Fragmento de la Mano III Copiado!',
    convergenceBanner:
      '🛠️ EL YUNQUE DEL TRUENO RESPONDE: Lleva HND1 (Brain Blaster) + HND2 (Evo Crush) + HND3 (El Arco Viviente) a la Sub-Bóveda II: La Forja de la Mano en https://unbrokenpress.com/#sanctum para acuñar tu LLAVE MAESTRA DEL MOTOR DE LA MANO.',
    sanctumBridgeBtn: 'Viajar a Sub-Bóveda II: Forja de la Mano (unbrokenpress.com)',
    revisitForgeBtn: 'Inspeccionar Yunque del Trueno',
  },
};

/**
 * Full-bleed Basalt Foundry Troughs with breathing 0.6 Hz molten amber-gold channels & lazy sparks
 */
const FoundryAmberBackdrop: React.FC = () => (
  <svg
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 w-full h-full"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="foundryWarmCore" cx="50%" cy="44%" r="60%">
        <stop offset="0%" stopColor="#451a03" stopOpacity="0.52" />
        <stop offset="52%" stopColor="#1e1510" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#09090c" stopOpacity="1" />
      </radialGradient>
      <linearGradient id="moltenAmberTrough" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#fde047" />
      </linearGradient>
    </defs>

    <rect width="1440" height="900" fill="url(#foundryWarmCore)" />

    {/* Monumental Foundry Ribs */}
    <path
      d="M110 900 V410 A610 610 0 0 1 1330 410 V900"
      fill="none"
      stroke="#2a241f"
      strokeWidth="3.5"
    />

    {/* Molten Amber-Gold Iron Trough Channels breathing at 0.6 Hz (strictly <3 Hz) */}
    <g
      className="animate-kintsugi-breathe"
      fill="none"
      stroke="url(#moltenAmberTrough)"
      strokeLinecap="round"
    >
      <path d="M-20 260 H185 L265 340 H445" strokeWidth="3.5" strokeOpacity="0.72" />
      <path d="M1460 260 H1255 L1175 340 H995" strokeWidth="3.5" strokeOpacity="0.72" />
      <path d="M140 900 L220 740 H360" strokeWidth="2.6" strokeOpacity="0.62" />
      <path d="M1300 900 L1220 740 H1080" strokeWidth="2.6" strokeOpacity="0.62" />
    </g>

    <g
      className="animate-kintsugi-breathe-offset"
      fill="none"
      stroke="#fbbf24"
      strokeLinecap="round"
    >
      <path d="M445 340 L515 410 V520" strokeWidth="1.8" strokeOpacity="0.52" />
      <path d="M995 340 L925 410 V520" strokeWidth="1.8" strokeOpacity="0.52" />
    </g>

    {/* Lazy Rising Forge Sparks */}
    {[
      { x: 220, y: 800, delay: '0s' },
      { x: 480, y: 830, delay: '-1.5s' },
      { x: 740, y: 810, delay: '-2.7s' },
      { x: 1020, y: 820, delay: '-0.9s' },
      { x: 1240, y: 785, delay: '-3.3s' },
    ].map((s, idx) => (
      <circle
        key={idx}
        cx={s.x}
        cy={s.y}
        r={2.6}
        fill="#fbbf24"
        className="animate-hearth-ember"
        style={{ animationDelay: s.delay }}
      />
    ))}
  </svg>
);

/**
 * Glass-Spine Watch Shutter Backdrop: Heavy iron louver shutters swept by smooth
 * alternating 0.55 Hz crimson-and-cobalt watch-beacon beams (strictly <3 Hz).
 */
const GlassSpineShutterBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#090b10]" aria-hidden="true">
    <div
      className="absolute inset-0 animate-patrol-crimson-055hz"
      style={{
        background:
          'radial-gradient(ellipse at 24% 26%, rgba(220, 38, 38, 0.34), rgba(15, 16, 22, 0) 64%)',
      }}
    />
    <div
      className="absolute inset-0 animate-patrol-cobalt-055hz"
      style={{
        background:
          'radial-gradient(ellipse at 76% 26%, rgba(37, 99, 235, 0.34), rgba(15, 16, 22, 0) 64%)',
      }}
    />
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
 * Interactive Load-Bearing Stone Arch Stress Simulator SVG
 */
const ThermodynamicButtressSVG: React.FC<{
  west: number;
  crown: number;
  east: number;
  isBalanced: boolean;
}> = ({ west, crown, east, isBalanced }) => {
  const vectorColor = isBalanced ? '#fde047' : '#f59e0b';
  const stoneStroke = isBalanced ? '#fde047' : '#78716c';
  const westArrowLen = 14 + west * 4.5;
  const crownArrowLen = 12 + crown * 4.5;
  const eastArrowLen = 14 + east * 4.5;

  return (
    <svg
      viewBox="0 0 520 220"
      className="w-full max-w-xl mx-auto block"
      role="img"
      aria-label={`Thermodynamic buttress stress diagram: West ${west} tons, Crown ${crown} tons, East ${east} tons`}
    >
      {/* 12-Ton Mountain Roof Burden Arrows */}
      <g stroke="#a8a29e" strokeWidth="1.8" strokeOpacity="0.65">
        {[120, 190, 260, 330, 400].map((x) => (
          <g key={x}>
            <line x1={x} y1="8" x2={x} y2="28" />
            <polygon points={`${x},32 ${x - 4},25 ${x + 4},25`} fill="#a8a29e" />
          </g>
        ))}
      </g>

      {/* Main Stone Arch Buttress */}
      <path
        d="M44 206 V154 A216 122 0 0 1 476 154 V206 H404 V154 A144 78 0 0 0 116 154 V206 Z"
        fill={isBalanced ? '#272013' : '#1b1b21'}
        stroke={stoneStroke}
        strokeWidth={isBalanced ? '3' : '2.2'}
      />

      {/* Central Suspended Crown Pin */}
      <polygon
        points="234,34 286,34 276,94 244,94"
        fill={isBalanced ? '#451a03' : '#262328'}
        stroke={vectorColor}
        strokeWidth="2.4"
      />

      {/* Live Golden Compression Vectors Along Arch Shoulders */}
      <path
        d="M112 162 Q156 80 242 66"
        fill="none"
        stroke={vectorColor}
        strokeWidth={Math.min(6, 1.5 + west * 0.55)}
        strokeDasharray={isBalanced ? undefined : '6 5'}
      />
      <path
        d="M408 162 Q364 80 278 66"
        fill="none"
        stroke={vectorColor}
        strokeWidth={Math.min(6, 1.5 + east * 0.55)}
        strokeDasharray={isBalanced ? undefined : '6 5'}
      />

      {/* Iron Chain Counterweight Readouts Hanging on West, Crown, East */}
      {/* West Pillar Chain */}
      <line x1="80" y1="158" x2="80" y2={158 + Math.min(44, westArrowLen * 0.7)} stroke="#d4d4d8" strokeWidth="2.5" strokeDasharray="3 2" />
      <rect x="52" y="160" width="56" height="32" rx="6" fill="#141418" stroke={vectorColor} strokeWidth="1.8" />
      <text x="80" y="180" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        {west} T
      </text>

      {/* Central Crown Pin Chain */}
      <line x1="260" y1="94" x2="260" y2={94 + Math.min(48, crownArrowLen)} stroke="#d4d4d8" strokeWidth="2.5" strokeDasharray="3 2" />
      <rect x="232" y="138" width="56" height="32" rx="6" fill="#141418" stroke={vectorColor} strokeWidth="1.8" />
      <text x="260" y="158" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        {crown} T
      </text>

      {/* East Pillar Chain */}
      <line x1="440" y1="158" x2="440" y2={158 + Math.min(44, eastArrowLen * 0.7)} stroke="#d4d4d8" strokeWidth="2.5" strokeDasharray="3 2" />
      <rect x="412" y="160" width="56" height="32" rx="6" fill="#141418" stroke={vectorColor} strokeWidth="1.8" />
      <text x="440" y="180" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        {east} T
      </text>
    </svg>
  );
};

interface HandChamberExperienceProps {
  questState: SubArchQuestState;
  onSetLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onPersistState: (updater: (prev: SubArchQuestState) => SubArchQuestState) => void;
  onBackToBoiler: () => void;
  onReturnToGame: () => void;
}

export const HandChamberExperience: React.FC<HandChamberExperienceProps> = ({
  questState,
  onSetLang,
  onToggleCalmLights,
  onPersistState,
  onBackToBoiler,
  onReturnToGame,
}) => {
  const [subView, setSubView] = useState<HandSubView>(() =>
    questState.handShard ? 'RELIQUARY' : 'FORGE'
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Easter egg interactive states
  const [chestOpen, setChestOpen] = useState<boolean>(false);
  const [duckNote, setDuckNote] = useState<string | null>(null);
  const [duckBob, setDuckBob] = useState<boolean>(false);
  const [duckIdx, setDuckIdx] = useState<number>(0);

  // Beat 1: Quench-Bucket Rivet Pitch (3 glowing amber rivets)
  const [beat1Done, setBeat1Done] = useState<boolean>(questState.rivetsQuenched);
  const [rivetsSunk, setRivetsSunk] = useState<number>(questState.rivetsQuenched ? RIVET_GOAL : 0);
  const [arcPower, setArcPower] = useState<number>(68); // 0..100; 52..86 lands cleanly inside wide bucket
  const [flightPos, setFlightPos] = useState<{ x: number; y: number } | null>(null);
  const [steamBurst, setSteamBurst] = useState<boolean>(false);
  const [pitchFeedback, setPitchFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isThrowing, setIsThrowing] = useState<boolean>(false);
  const flightRafRef = useRef<number>(0);
  const meterRafRef = useRef<number>(0);

  // Beat 2: Thermodynamic Buttress Rig (West 1–8, Crown 1–8, East 1–8; true solution 5-2-5)
  const [westTons, setWestTons] = useState<number>(4);
  const [crownTons, setCrownTons] = useState<number>(4);
  const [eastTons, setEastTons] = useState<number>(4);
  const [grimslamTipUnlocked, setGrimslamTipUnlocked] = useState<boolean>(false);
  const [minting, setMinting] = useState<boolean>(false);

  // Part C: Copy confirmation
  const [copiedShard, setCopiedShard] = useState<boolean>(false);

  const copy = HAND_COPY[questState.lang];

  // Cleanly stop audio & animation frames on unmount
  useEffect(() => {
    return () => {
      handChamberSoundscape.stop();
      if (flightRafRef.current) window.cancelAnimationFrame(flightRafRef.current);
      if (meterRafRef.current) window.cancelAnimationFrame(meterRafRef.current);
    };
  }, []);

  // Shift audio texture between Forge & Watch Shutter
  useEffect(() => {
    if (!soundEnabled) return;
    handChamberSoundscape.setMode(
      subView === 'WATCH_SHUTTER' || subView === 'SLAG_SIDING' ? 'shutter' : 'forge'
    );
  }, [subView, soundEnabled]);

  // Smooth gentle oscillating arc meter for Beat 1 (pauses cleanly when throwing or Calm Lights active)
  useEffect(() => {
    if (subView !== 'FORGE' || beat1Done || isThrowing || questState.calmLights) return;
    const startTs = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      // Relaxed sinusoidal sweep ~0.42 Hz across 22%..96%
      const next = Math.round(59 + Math.sin(elapsed * 2.55) * 37);
      setArcPower(next);
      meterRafRef.current = window.requestAnimationFrame(tick);
    };
    meterRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (meterRafRef.current) window.cancelAnimationFrame(meterRafRef.current);
    };
  }, [subView, beat1Done, isThrowing, questState.calmLights]);

  const handleToggleAudio = () => {
    if (soundEnabled) {
      handChamberSoundscape.stop();
      setSoundEnabled(false);
    } else {
      handChamberSoundscape.start(
        subView === 'WATCH_SHUTTER' || subView === 'SLAG_SIDING' ? 'shutter' : 'forge'
      );
      setSoundEnabled(true);
    }
  };

  // Launch parabolic glowing rivet from blacksmith tongs (72, 146) toward target x based on power (0..100)
  const launchRivetWithPower = useCallback(
    (powerPct: number) => {
      if (beat1Done || isThrowing) return;
      const clamped = Math.max(18, Math.min(100, powerPct));
      setIsThrowing(true);
      setPitchFeedback(null);
      handChamberSoundscape.playRivetToss();

      const startX = 72;
      const startY = 146;
      // Wide forgiving quench bucket mouth sits at x = 326..442 (center 384)
      // Power 52..86 maps directly to x = 330..436!
      const endX = 168 + clamped * 3.12;
      const endY = 146;
      const apexY = 30;
      const durationMs = 430;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const x = startX + (endX - startX) * t;
        const y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * apexY + t * t * endY;
        setFlightPos({ x, y });

        if (t < 1) {
          flightRafRef.current = window.requestAnimationFrame(step);
        } else {
          setFlightPos(null);
          setIsThrowing(false);
          const inBucket = endX >= 324 && endX <= 444;
          if (inBucket) {
            handChamberSoundscape.playQuenchHiss();
            setSteamBurst(true);
            window.setTimeout(() => setSteamBurst(false), 650);
            setPitchFeedback({ ok: true, text: copy.beat1HitMsg });
            setRivetsSunk((prev) => {
              const next = prev + 1;
              if (next >= RIVET_GOAL) {
                setBeat1Done(true);
                onPersistState((s) => ({ ...s, rivetsQuenched: true }));
              }
              return next;
            });
          } else {
            handChamberSoundscape.playRivetClangMiss();
            setPitchFeedback({ ok: false, text: copy.beat1MissMsg });
          }
        }
      };

      flightRafRef.current = window.requestAnimationFrame(step);
    },
    [beat1Done, isThrowing, copy.beat1HitMsg, copy.beat1MissMsg, onPersistState]
  );

  const handleArenaClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (beat1Done || isThrowing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatioX = (e.clientX - rect.left) / rect.width;
    const targetSvgX = clickRatioX * 480;
    const derivedPower = Math.max(20, Math.min(98, (targetSvgX - 168) / 3.12));
    setArcPower(Math.round(derivedPower));
    launchRivetWithPower(derivedPower);
  };

  const handleReheatRivets = () => {
    if (flightRafRef.current) window.cancelAnimationFrame(flightRafRef.current);
    setBeat1Done(false);
    setRivetsSunk(0);
    setFlightPos(null);
    setIsThrowing(false);
    setPitchFeedback(null);
  };

  const handleClickIronDuck = () => {
    handChamberSoundscape.playIronDuckSqueak();
    setDuckBob(true);
    window.setTimeout(() => setDuckBob(false), 260);
    setDuckNote(copy.duckQuips[duckIdx % copy.duckQuips.length]);
    setDuckIdx((i) => i + 1);
  };

  // Thermodynamic stress calculation
  const totalTons = westTons + crownTons + eastTons;
  const avgPillar = (westTons + eastTons) / 2;
  const loadError = Math.abs(totalTons - 12) * 14.5;
  const symmetryError = Math.abs(westTons - eastTons) * 18.0;
  const crownRatioError = Math.abs(crownTons - avgPillar * 0.4) * 22.0;
  const lateralShearKn = Number((loadError + symmetryError + crownRatioError).toFixed(1));
  const isZeroShear = westTons === 5 && crownTons === 2 && eastTons === 5;

  const adjustWeight = (which: 'west' | 'crown' | 'east', nextVal: number) => {
    const clamped = Math.max(1, Math.min(8, Math.round(nextVal)));
    const nextW = which === 'west' ? clamped : westTons;
    const nextC = which === 'crown' ? clamped : crownTons;
    const nextE = which === 'east' ? clamped : eastTons;
    if (which === 'west') setWestTons(clamped);
    if (which === 'crown') setCrownTons(clamped);
    if (which === 'east') setEastTons(clamped);
    handChamberSoundscape.playChainAdjust(nextW === 5 && nextC === 2 && nextE === 5);
  };

  const handleEnterFoundryArch = useCallback(
    async (choice: FoundryArchChoice) => {
      if (minting) return;
      const isTrueExit = choice === 'center' && isZeroShear;

      if (isTrueExit) {
        setMinting(true);
        try {
          const shardToStore = questState.handShard ?? (await mintHandShardIII());
          handChamberSoundscape.playReliquaryMint();
          onPersistState((prev) => ({
            ...prev,
            rivetsQuenched: true,
            handShard: shardToStore,
            unlockedEngines: {
              ...prev.unlockedEngines,
              hand: true,
            },
          }));
          setSubView('RELIQUARY');
        } finally {
          setMinting(false);
        }
      } else {
        handChamberSoundscape.playRivetClangMiss();
        setSubView('WATCH_SHUTTER');
      }
    },
    [minting, isZeroShear, questState.handShard, onPersistState]
  );

  const handleCopyShard = async () => {
    if (!questState.handShard) return;
    try {
      await navigator.clipboard.writeText(questState.handShard);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      setCopiedShard(false);
    }
  };

  const isShutterView = subView === 'WATCH_SHUTTER' || subView === 'SLAG_SIDING';
  const previewEndX = 168 + arcPower * 3.12;

  return (
    <div
      className={`fixed inset-0 z-[75] bg-[#0a0a0d] text-slate-100 overflow-y-auto flex flex-col ${
        questState.calmLights ? 'quest-calm-lights' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={copy.chamberTitle}
    >
      {isShutterView ? <GlassSpineShutterBackdrop /> : <FoundryAmberBackdrop />}

      {/* Always-Visible Top Chamber Controls (Calm Lights, Mute, EN|ES, Back, Return to Game) */}
      <header className="relative z-20 px-4 sm:px-6 py-3.5 bg-[#0f0f13]/92 border-b border-stone-800/90 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              handChamberSoundscape.stop();
              onBackToBoiler();
            }}
            className="px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1a1920] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToBoiler}</span>
          </button>

          <div className="min-w-0 flex items-center gap-2.5">
            <SanctumEngineIcon engine="hand" className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-[#FBBF24] truncate">
                {isShutterView ? copy.shutterTitle : copy.chamberTitle}
              </h2>
              <p className="text-[11px] text-stone-400 truncate hidden sm:block">
                {isShutterView ? copy.shutterSubtitle : copy.chamberSubtitle}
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
                : 'bg-[#1a1920] border-stone-700 text-stone-300 hover:text-white'
            }`}
          >
            🌙 {questState.calmLights ? copy.calmLightsOn : copy.calmLightsOff}
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-amber-950/65 border-amber-500/80 text-amber-100'
                : 'bg-[#1a1920] border-stone-700 text-stone-300 hover:text-white'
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
            className="inline-flex items-center p-0.5 bg-[#121218] border border-stone-700 rounded-lg shrink-0"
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
              handChamberSoundscape.stop();
              onReturnToGame();
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.returnToGame}
          </button>
        </div>
      </header>

      {/* =================================================================== */}
      {/* VIEW 1: PART A — HAND CHAMBER III (THUNDER'S ANVIL FORGE)           */}
      {/* =================================================================== */}
      {subView === 'FORGE' && (
        <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Iron Pillar Alcove: 1927 B&W Foundry Screen + Unbroken Press Easter Eggs */}
          <aside className="lg:col-span-4 space-y-4">
            <FoundryFlywheelCathodeScreen
              calmLights={questState.calmLights}
              label={copy.flywheelLabel}
              caption={copy.flywheelCaption}
              calmCaption={copy.flywheelCalmCaption}
            />

            {/* Inspectable Iron-Bound Supply Chest (Northern Expedition) */}
            <button
              type="button"
              onClick={() => setChestOpen((v) => !v)}
              className="w-full text-left rounded-xl bg-[#151419] hover:bg-[#1d1a1f] border border-amber-800/75 hover:border-[#e5c158] p-3.5 transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#e5c158]">
                <span className="inline-flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.chestLabel}</span>
                </span>
                <span className="text-stone-400">{chestOpen ? '−' : '+'}</span>
              </div>
              <p className="text-xs font-serif italic text-amber-50 leading-relaxed">
                &ldquo;{copy.chestStamp}&rdquo;
              </p>
              {chestOpen && (
                <p className="text-xs text-stone-300 pt-2 border-t border-stone-800 leading-relaxed">
                  {copy.chestDetails}
                </p>
              )}
            </button>

            {/* Tiny Wrought-Iron Rubber Duck cooling beside Blacksmith's Slack Tub */}
            <button
              type="button"
              onClick={handleClickIronDuck}
              className="w-full rounded-xl bg-[#131419] hover:bg-[#1a1b22] border border-stone-700/90 hover:border-amber-500/80 p-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 64 46"
                className={`w-14 h-10 shrink-0 transition-transform duration-150 ${
                  duckBob ? '-translate-y-1 rotate-3' : ''
                }`}
                fill="none"
                aria-hidden="true"
              >
                {/* Blacksmith Slack Tub */}
                <path
                  d="M36 22 H60 L57 42 H39 Z"
                  fill="#27272f"
                  stroke="#71717a"
                  strokeWidth="1.6"
                />
                <line x1="37" y1="26" x2="59" y2="26" stroke="#38bdf8" strokeWidth="1.6" />
                {/* Cooling Steam Wisps */}
                <path d="M44 18 Q46 13 43 9 M52 18 Q54 12 51 8" stroke="#a1a1aa" strokeWidth="1.2" strokeLinecap="round" />
                {/* Tiny Wrought-Iron Rubber Duck */}
                <path
                  d="M5 33 C5 28 10 27 14 28 L17 24 C16.5 20 19.5 17 23.5 17 C27.5 17 30 19.5 29.5 23 L34 24.5 L29.5 26.5 C29.5 33 24.5 38 16.5 38 C9.5 38 5 36 5 33 Z"
                  fill="#3f3f46"
                  stroke="#d4d4d8"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                {/* Faint Cooling Ember Belly Glow */}
                <path d="M11 33 C15 35 22 35 25 32" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round" />
                <circle cx="25" cy="21.5" r="1.2" fill="#fde047" />
              </svg>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-200">{copy.duckTitle}</p>
                <p className="text-[11px] font-mono text-stone-400">{copy.duckSubtitle}</p>
              </div>
            </button>

            {duckNote && (
              <div className="rounded-xl bg-[#1d1812] border border-amber-700/70 p-3 flex items-start justify-between gap-2 text-xs text-amber-100 leading-relaxed">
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

          {/* Right Primary Foundry Workspace: Beat 1 (Rivet Pitch) -> Beat 2 (Thermodynamic Buttress) */}
          <main className="lg:col-span-8 space-y-5">
            {!beat1Done ? (
              /* BEAT 1: QUENCH-BUCKET RIVET PITCH */
              <section className="rounded-2xl bg-[#141318]/95 border border-amber-800/75 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.62)]">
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
                    onClick={handleReheatRivets}
                    className="px-3 py-1.5 text-xs font-medium text-stone-200 hover:text-white bg-[#1e1c24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{copy.beat1ReheatBtn}</span>
                  </button>
                </div>

                {/* 3 Brass Latch Indicators */}
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0e0e13] border border-stone-800">
                  <span className="text-xs font-mono text-stone-300">{copy.beat1LatchesLabel}</span>
                  <div className="flex items-center gap-2.5">
                    {[0, 1, 2].map((idx) => {
                      const lit = rivetsSunk > idx;
                      return (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-1 text-xs font-mono font-bold ${
                            lit ? 'text-[#fde047]' : 'text-stone-600'
                          }`}
                        >
                          <Hammer className="w-3.5 h-3.5" />
                          <span>#{idx + 1}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Forge Arena SVG (Click directly or use single-tap pitch button below) */}
                <div className="rounded-xl bg-[#0c0c10] border border-stone-800 p-2">
                  <svg
                    viewBox="0 0 480 200"
                    onClick={handleArenaClick}
                    className="w-full h-auto block cursor-crosshair select-none"
                    role="img"
                    aria-label="Blacksmith tongs and iron quench bucket forge arena"
                  >
                    {/* Stone Floor & Forge Columns */}
                    <rect x="0" y="176" width="480" height="24" fill="#18181d" />
                    <rect x="434" y="12" width="38" height="166" fill="#1c1c22" stroke="#44403c" strokeWidth="1.5" />

                    {/* Left Glowing Hearth + Blacksmith Tongs */}
                    <path d="M18 176 L34 140 H94 L108 176 Z" fill="#29160a" stroke="#b45309" strokeWidth="1.8" />
                    <line x1="36" y1="154" x2="72" y2="146" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="38" y1="162" x2="72" y2="146" stroke="#71717a" strokeWidth="3" strokeLinecap="round" />
                    {!isThrowing && (
                      <circle cx="72" cy="146" r="7" fill="#fbbf24" stroke="#fef08a" strokeWidth="2" />
                    )}

                    {/* Dotted Trajectory Preview Arc */}
                    {!isThrowing && (
                      <path
                        d={`M 72 146 Q ${(72 + previewEndX) / 2} 30 ${previewEndX} 146`}
                        fill="none"
                        stroke={arcPower >= 52 && arcPower <= 86 ? '#fde047' : '#78716c'}
                        strokeOpacity="0.55"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />
                    )}

                    {/* Wide Forgiving Iron Quench Bucket bolted to Right Column (x=326..442) */}
                    <path
                      d="M326 144 H442 L430 176 H338 Z"
                      fill="#1e2430"
                      stroke="#94a3b8"
                      strokeWidth="2.4"
                    />
                    <line x1="330" y1="150" x2="438" y2="150" stroke="#38bdf8" strokeWidth="3" strokeOpacity="0.8" />
                    <text
                      x="384"
                      y="168"
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      QUENCH BUCKET
                    </text>

                    {/* Rising White Steam Burst When Rivet Sinks */}
                    {steamBurst && (
                      <g fill="#e2e8f0" fillOpacity="0.55">
                        <circle cx="364" cy="126" r="12" />
                        <circle cx="386" cy="112" r="16" />
                        <circle cx="408" cy="124" r="11" />
                      </g>
                    )}

                    {/* In-Flight Glowing Amber Rivet */}
                    {flightPos && (
                      <g>
                        <circle cx={flightPos.x} cy={flightPos.y} r="12" fill="#f59e0b" fillOpacity="0.32" />
                        <circle cx={flightPos.x} cy={flightPos.y} r="6.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
                      </g>
                    )}
                  </svg>
                </div>

                {/* Accessible Single-Tap Arc Power Meter (Manual Slider when Calm Lights active) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="text-stone-300">{copy.beat1PowerLabel}</span>
                    <span className={arcPower >= 52 && arcPower <= 86 ? 'text-[#fde047] font-bold' : 'text-stone-400'}>
                      {arcPower}% · {copy.beat1SweetZoneLabel}: 52–86%
                    </span>
                  </div>

                  <div className="relative h-4 rounded-full bg-[#0d0d12] border border-stone-700 overflow-hidden">
                    {/* Wide Forgiving Quench Sweet Zone (52%..86%) */}
                    <div
                      className="absolute top-0 bottom-0 bg-amber-500/35 border-x border-[#fde047]"
                      style={{ left: '52%', width: '34%' }}
                    />
                    {/* Live Indicator Marker */}
                    <div
                      className="absolute top-0 bottom-0 w-2 bg-[#fde047] rounded-full shadow-[0_0_10px_#fde047]"
                      style={{ left: `calc(${arcPower}% - 4px)` }}
                    />
                  </div>

                  {questState.calmLights && (
                    <input
                      type="range"
                      min={20}
                      max={96}
                      value={arcPower}
                      onChange={(e) => setArcPower(Number(e.target.value))}
                      aria-label={copy.beat1PowerLabel}
                      className="w-full accent-[#e5c158] cursor-pointer"
                    />
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isThrowing}
                      onClick={() => launchRivetWithPower(arcPower)}
                      className="px-6 py-3 text-sm font-semibold text-stone-950 bg-gradient-to-b from-[#f3d16b] to-[#d9a430] hover:from-[#fde082] hover:to-[#e5b33d] disabled:opacity-60 rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Flame className="w-4 h-4" />
                      <span>{isThrowing ? copy.beat1ThrowingBtn : copy.beat1ThrowBtn}</span>
                    </button>

                    <p className="text-xs text-stone-400 leading-snug">{copy.beat1TapHint}</p>
                  </div>

                  {pitchFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        pitchFeedback.ok ? 'text-amber-200' : 'text-rose-300'
                      }`}
                    >
                      {pitchFeedback.text}
                    </p>
                  )}
                </div>
              </section>
            ) : (
              /* BEAT 2: THE THERMODYNAMIC BUTTRESS RIG */
              <section className="rounded-2xl bg-[#141318]/95 border border-[#e5c158]/55 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.62)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#e5c158]">{copy.beat2Badge}</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-50">
                      {copy.beat2Title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {questState.handShard && (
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
                      onClick={handleReheatRivets}
                      className="px-3 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-[#1e1c24] hover:bg-stone-800 border border-stone-700 rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.replayBeat1}
                    </button>
                  </div>
                </div>

                {/* Grimslam's Muttered Tip (unlocked on return via Warm Forged-Amber Arch) */}
                {grimslamTipUnlocked && (
                  <div className="p-3.5 rounded-xl bg-amber-950/45 border border-amber-500/75 space-y-1">
                    <p className="text-[11px] font-mono font-semibold text-amber-300">
                      🛠️ {copy.grimslamTipTitle}
                    </p>
                    <p className="text-xs sm:text-sm font-serif italic text-amber-100">
                      &ldquo;{copy.grimslamTipQuote}&rdquo;
                    </p>
                  </div>
                )}

                {/* Master Mason's Thermodynamic Rule */}
                <div className="p-4 rounded-xl bg-[#0f0e13] border border-stone-800 space-y-1.5">
                  <p className="text-[11px] font-mono text-[#e5c158]">{copy.beat2RuleHeading}</p>
                  <p className="text-xs sm:text-sm text-stone-200 font-serif italic leading-relaxed">
                    &ldquo;{copy.beat2RuleQuote}&rdquo;
                  </p>
                </div>

                {/* Live Load-Bearing Stone Arch Stress Simulator + Telemetry */}
                <div className="p-4 rounded-xl bg-[#0d0d12] border border-stone-800 space-y-4">
                  <ThermodynamicButtressSVG
                    west={westTons}
                    crown={crownTons}
                    east={eastTons}
                    isBalanced={isZeroShear}
                  />

                  <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono tabular-nums pt-2 border-t border-stone-800/90">
                    <span className={totalTons === 12 ? 'text-emerald-300 font-semibold' : 'text-stone-300'}>
                      {copy.totalLoadLabel}: <strong>{totalTons}</strong>/12 {copy.tonsUnit}
                    </span>
                    <span aria-hidden="true" className="text-stone-700">·</span>
                    <span className={westTons === eastTons && crownTons * 5 === westTons * 2 ? 'text-emerald-300 font-semibold' : 'text-stone-300'}>
                      {copy.crownRatioLabel}: <strong>{crownTons}/{westTons}</strong>
                    </span>
                    <span aria-hidden="true" className="text-stone-700">·</span>
                    <span className={isZeroShear ? 'text-[#fde047] font-bold' : 'text-amber-300'}>
                      {copy.lateralShearLabel}: <strong>{lateralShearKn.toFixed(1)} kN</strong>
                    </span>
                  </div>

                  {isZeroShear && (
                    <p className="text-center text-xs font-mono font-bold text-[#fde047]">
                      ✓ {copy.zeroShearBadge}
                    </p>
                  )}
                </div>

                {/* Three Adjustable Iron Chain Counterweights (1–8 Tons) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'west' as const, label: copy.westPillarLabel, value: westTons },
                      { key: 'crown' as const, label: copy.crownPinLabel, value: crownTons },
                      { key: 'east' as const, label: copy.eastPillarLabel, value: eastTons },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="rounded-xl bg-[#111117] border border-stone-700/90 p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-200">{item.label}</span>
                        <span className="font-mono text-sm font-bold text-[#fde047] tabular-nums">
                          {item.value} {copy.tonsUnit}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => adjustWeight(item.key, item.value - 1)}
                          disabled={item.value <= 1}
                          aria-label={`Decrease ${item.label}`}
                          className="w-10 h-10 rounded-lg bg-[#1d1e26] hover:bg-stone-700 disabled:opacity-40 border border-stone-700 flex items-center justify-center text-stone-100 cursor-pointer shrink-0"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <input
                          type="range"
                          min={1}
                          max={8}
                          value={item.value}
                          onChange={(e) => adjustWeight(item.key, Number(e.target.value))}
                          aria-label={item.label}
                          className="flex-1 accent-[#e5c158] cursor-pointer"
                        />

                        <button
                          type="button"
                          onClick={() => adjustWeight(item.key, item.value + 1)}
                          disabled={item.value >= 8}
                          aria-label={`Increase ${item.label}`}
                          className="w-10 h-10 rounded-lg bg-[#1d1e26] hover:bg-stone-700 disabled:opacity-40 border border-stone-700 flex items-center justify-center text-stone-100 cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Monumental Foundry Archways */}
                <div className="space-y-2.5 pt-2 border-t border-stone-800">
                  <p className="text-xs font-semibold text-stone-300">{copy.archwaysHeading}</p>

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
                    ).map((arch) => (
                      <button
                        key={arch.choice}
                        type="button"
                        disabled={minting}
                        onClick={() => handleEnterFoundryArch(arch.choice)}
                        className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-3 transition-all duration-150 cursor-pointer hover:-translate-y-0.5 ${
                          arch.isCenter
                            ? isZeroShear
                              ? 'bg-gradient-to-b from-amber-950/80 via-[#2a1f10] to-[#15120e] border-[#fde047] shadow-[0_0_26px_rgba(253,224,71,0.28)]'
                              : 'bg-gradient-to-b from-amber-950/35 via-[#1c1814] to-[#131216] border-amber-700/80 hover:border-amber-400'
                            : 'bg-[#14151b] border-stone-700 hover:border-stone-500'
                        }`}
                      >
                        <div className="space-y-1">
                          <p
                            className={`font-display text-sm font-bold ${
                              arch.isCenter ? 'text-amber-200' : 'text-stone-200'
                            }`}
                          >
                            {arch.isCenter ? '🛠️ ' : ''}
                            {arch.title}
                          </p>
                          <p className="text-[11px] text-stone-400">{arch.sub}</p>
                        </div>
                        <span className="text-[11px] font-mono text-amber-300/90">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW 2: PART B — THE GLASS-SPINE WATCH SHUTTER (TWO-DOOR LABYRINTH) */}
      {/* =================================================================== */}
      {subView === 'WATCH_SHUTTER' && (
        <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 space-y-4">
            <PendulumGearsCathodeScreen
              calmLights={questState.calmLights}
              label={copy.shutterMonitorLabel}
              caption={copy.shutterMonitorCaption}
              calmCaption={copy.shutterMonitorCalmCaption}
            />
          </aside>

          <main className="lg:col-span-8 rounded-2xl bg-[#11131a]/92 border border-stone-700/90 p-5 sm:p-7 space-y-6 shadow-[0_24px_56px_rgba(0,0,0,0.72)]">
            <div className="space-y-2">
              <p className="text-xs font-mono text-amber-300">{copy.shutterSubtitle}</p>
              <h3 className="font-display text-2xl font-bold text-slate-100">
                {copy.shutterTitle}
              </h3>
              <p className="text-sm text-stone-300 leading-relaxed">{copy.shutterNotice}</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-stone-800">
              <p className="text-xs font-semibold text-stone-300">{copy.shutterChooseHeading}</p>

              {/* EXACTLY TWO ONWARD DOORS (Universal Color + Iconology Grammar) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {/* Door 1: Warm Harmonic Forged-Amber Arch (Anvil-Hand & Gear Crest) */}
                <button
                  type="button"
                  onClick={() => {
                    handChamberSoundscape.playChainAdjust(true);
                    setGrimslamTipUnlocked(true);
                    setSubView('FORGE');
                  }}
                  className="group text-left rounded-xl bg-gradient-to-b from-amber-950/65 via-[#221910] to-[#141214] border-2 border-amber-500/80 hover:border-[#fde047] p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="space-y-3">
                    <svg viewBox="0 0 64 64" className="w-14 h-14 mx-auto" fill="none" aria-hidden="true">
                      <circle cx="32" cy="32" r="28" fill="#1c160e" stroke="#f59e0b" strokeWidth="2.2" />
                      <circle cx="32" cy="32" r="21" stroke="#d97706" strokeWidth="2.4" strokeDasharray="4 4" />
                      <path d="M16 46 H48 L43 40 H21 Z" fill="#27272f" stroke="#fde047" strokeWidth="1.6" />
                      <path
                        d="M23 38 V25 C23 23.5 24.5 22 26 22 H38 C39.5 22 41 23.5 41 25 V34 C41 36.5 39 38 36.5 38 H23 Z"
                        fill="#451a03"
                        stroke="#fde68a"
                        strokeWidth="1.8"
                      />
                    </svg>
                    <div className="text-center space-y-1">
                      <h4 className="font-display text-base font-bold text-amber-200">
                        {copy.doorAmberTitle}
                      </h4>
                      <p className="text-xs font-mono text-amber-300/90">{copy.doorAmberSub}</p>
                    </div>
                  </div>
                  <p className="text-xs text-stone-300 text-center pt-2 border-t border-amber-900/60">
                    {copy.doorAmberCrest}
                  </p>
                </button>

                {/* Door 2: Cold Discordant Slate Arch (Inverted Hybrid Crest) */}
                <button
                  type="button"
                  onClick={() => {
                    handChamberSoundscape.playRivetClangMiss();
                    setSubView('SLAG_SIDING');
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
      {/* VIEW 3: SLAG-CART SIDING (BRIEF LABYRINTH LOOP)                     */}
      {/* =================================================================== */}
      {subView === 'SLAG_SIDING' && (
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
          <section className="w-full max-w-xl rounded-2xl bg-[#11151f]/94 border border-slate-700 p-6 sm:p-8 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <p className="text-xs font-mono text-slate-400">{copy.sidingSubtitle}</p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-100">
              {copy.sidingTitle}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-serif italic">
              &ldquo;{copy.sidingBody}&rdquo;
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubView('WATCH_SHUTTER')}
                className="px-6 py-3 text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                {copy.sidingReturnBtn}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW 4: PART C — HAND SHARD III RELIQUARY & SANCTUM CONVERGENCE     */}
      {/* =================================================================== */}
      {subView === 'RELIQUARY' && (
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
          <section className="w-full max-w-2xl rounded-2xl bg-[#161418]/95 border-2 border-[#e5c158]/80 p-6 sm:p-8 space-y-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.78)]">
            <div className="space-y-3">
              <div className="flex justify-center">
                <SanctumShardBadge
                  engine="hand"
                  label={copy.reliquaryClearedBadge}
                  active
                />
              </div>
              <div className="flex justify-center">
                <SanctumEngineIcon engine="hand" className="w-16 h-16" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FBBF24]">
                {copy.reliquaryTitle}
              </h3>
              <p className="text-sm text-stone-300">{copy.reliquarySubtitle}</p>
            </div>

            {/* Minted SHA-256 Hand Shard III Display + One-Click Copy */}
            <div className="p-5 rounded-xl bg-[#0e0d11] border border-amber-700/75 space-y-3">
              <p className="text-xs font-mono text-stone-400">{copy.reliquaryShardLabel}</p>
              <p className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-[#fde047] tabular-nums select-all">
                {questState.handShard ?? 'HND3-MINTING'}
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

            {/* Glowing Three-World Hand Convergence Banner */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-amber-950/65 via-[#221a12] to-[#191510] border border-amber-500/75 space-y-3">
              <div className="flex items-center justify-center gap-2 text-amber-200">
                <CheckCircle2 className="w-5 h-5 text-[#fde047] shrink-0" />
                <span className="font-mono text-xs font-semibold text-amber-200">
                  HND1 + HND2 + HND3 → SUB-VAULT II: FORGE OF THE HAND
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
                onClick={() => setSubView('FORGE')}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1c24] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.revisitForgeBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  handChamberSoundscape.stop();
                  onBackToBoiler();
                }}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1c24] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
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
