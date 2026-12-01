/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Bilingual (EN | ES) Brain Chamber III:
 * - Part A: "The Navigator's Astrolabe & Socratic World-Engine"
 *   (0.65 Hz cobalt-teal & Kintsugi-gold runes, rotating crystal star-prism flecks,
 *    procedural 1902/1927 B&W celestial-orrery CRT, Bach BWV 578 pipe organ + 48 Hz stone pulse,
 *    Hey Clanker Book 3 / Unbroken Mark stone tablet, cobalt porcelain compass duck,
 *    Beat 1: 3-Ring Brass Astrolabe Alignment, Beat 2: Three-Axiom World-Engine Slate + 3 Archways)
 * - Part B: "The Archivist's Louver Gallery" (Two-Door Detour Labyrinth + Scroll-Stack Alcove)
 * - Part C: "Brain Shard III Reliquary" (Dynamic SHA-256 BRN3-XXXX-XXXXXXXX + Grand Sanctum Convergence)
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SanctumEngineIcon, SanctumShardBadge } from '../components/SanctumEmblems';
import {
  AstrolabeHandsCathodeScreen,
  CelestialOrreryCathodeScreen,
} from './BrainCathodeScreens';
import { brainChamberSoundscape } from './brainChamberSoundscape';
import {
  QuestLang,
  SANCTUM_BRIDGE_URL,
  SubArchQuestState,
  mintBrainShardIII,
} from './questConfig';

type BrainSubRoom = 'astrolabe' | 'louver_gallery' | 'scroll_alcove' | 'reliquary';
type AxiomEnergyChoice = 'deficit' | 'zero_drift' | 'infinite';
type AxiomPillarChoice = 'one' | 'three' | 'hoard';
type PrismColor = 'crimson' | 'amber' | 'cobalt';

interface BrainChamberExperienceProps {
  questState: SubArchQuestState;
  onSetLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onPersistState: (updater: (prev: SubArchQuestState) => SubArchQuestState) => void;
  onBackToBoiler: () => void;
  onReturnToGame: () => void;
}

const INITIAL_ASTROLABE = { outer: 90, middle: 225, inner: 135 };

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

const BRAIN_COPY: Record<
  QuestLang,
  {
    chamberTitle: string;
    chamberSubtitle: string;
    backToBoiler: string;
    returnToGame: string;
    calmOn: string;
    calmOff: string;
    mute: string;
    soundscape: string;
    orreryLabel: string;
    orreryCaption: string;
    orreryCalmCaption: string;
    tabletButtonTitle: string;
    tabletKicker: string;
    tabletHeading: string;
    tabletQuote: string;
    tabletFooter: string;
    tabletClose: string;
    duckTitle: string;
    duckLabel: string;
    duckQuips: string[];
    whisperBannerLabel: string;
    whisperTip: string;
    beat1Badge: string;
    beat1Title: string;
    beat1Instructions: string;
    ringOuter: string;
    ringMiddle: string;
    ringInner: string;
    zenithAligned: string;
    resetAstrolabe: string;
    astrolabeSolvedBanner: string;
    reopenAstrolabe: string;
    returnToConsole: string;
    beat2Badge: string;
    beat2Title: string;
    beat2Subtitle: string;
    axiom1Label: string;
    axiom1Question: string;
    axiom1OptDeficit: string;
    axiom1OptZero: string;
    axiom1OptInfinite: string;
    axiom2Label: string;
    axiom2Question: string;
    axiom2OptOne: string;
    axiom2OptThree: string;
    axiom2OptHoard: string;
    axiom3Label: string;
    axiom3Question: string;
    slotHeart: string;
    slotHand: string;
    slotBrain: string;
    colorCrimson: string;
    colorAmber: string;
    colorCobalt: string;
    synthesisAttuned: string;
    synthesisUnaligned: string;
    archwaysHeading: string;
    archWestTitle: string;
    archWestSub: string;
    archCenterTitle: string;
    archCenterSubAttuned: string;
    archCenterSubUnaligned: string;
    archEastTitle: string;
    archEastSub: string;
    enterArchCta: string;
    // Part B: Archivist's Louver Gallery
    galleryBadge: string;
    galleryTitle: string;
    gallerySubtitle: string;
    galleryScreenLabel: string;
    galleryScreenCaption: string;
    galleryScreenCalmCaption: string;
    galleryPrompt: string;
    doorHarmonicTitle: string;
    doorHarmonicCrest: string;
    doorHarmonicSub: string;
    doorDiscordantTitle: string;
    doorDiscordantCrest: string;
    doorDiscordantSub: string;
    alcoveBadge: string;
    alcoveTitle: string;
    alcoveBody: string;
    alcoveReturnCta: string;
    // Part C: Reliquary
    reliquaryClearedBadge: string;
    reliquaryTitle: string;
    reliquarySubtitle: string;
    shardLabel: string;
    copyShardCta: string;
    copiedShardCta: string;
    convergenceHeading: string;
    convergenceBody: string;
    bridgeButton: string;
    revisitConsoleCta: string;
  }
> = {
  en: {
    chamberTitle: "The Navigator's Astrolabe & Socratic World-Engine",
    chamberSubtitle: 'Brain Chamber III · Subterranean Star-Vault beneath The Living Arch',
    backToBoiler: 'Boiler Vestibule',
    returnToGame: 'Return to Game',
    calmOn: 'Calm Lights: On',
    calmOff: 'Calm Lights',
    mute: 'Mute',
    soundscape: 'Bach Organ',
    orreryLabel: 'Bronze Lectern CRT · Clockwork Planetarium',
    orreryCaption: 'Celestial orrery & meridian reticle · 48 Hz stone pulse steady',
    orreryCalmCaption: 'Calm Lights active · Static silver-nitrate observatory plate',
    tabletButtonTitle: 'Inspect Socratic Stone Tablet',
    tabletKicker: 'Hey Clanker Book 3 × The Unbroken Mark',
    tabletHeading: 'Carved Stone Tablet · The Squirrel & The Crown',
    tabletQuote:
      'A squirrel buries enough acorns for winter and stops. Kings demand infinite towers on finite stone—and wonder why the ceiling falls.',
    tabletFooter: 'Recorded by the Sunken Coast Archivist · Zero Perpetual Illusions',
    tabletClose: 'Close Tablet',
    duckTitle: 'Cobalt Porcelain Compass Duck',
    duckLabel: 'Porcelain Duck',
    duckQuips: [
      'Squeak! My brass compass always points to 0° Zenith—and never flatters a king.',
      'Squeak! Even a glazed porcelain duck knows perpetual extraction breaks the arch.',
      'Squeak! Crimson Heart, Forged-Amber Hand, Electric-Cobalt Brain—three pillars of Enough.',
    ],
    whisperBannerLabel: "Archivist's Whisper",
    whisperTip:
      'Zero net drift, three pillars of Enough, and Crimson–Amber–Cobalt in true order...',
    beat1Badge: 'Beat 1 · Tactile Barrier',
    beat1Title: '3-Ring Brass Astrolabe Alignment',
    beat1Instructions:
      'Rotate the three concentric brass rings in 45° clicks until every golden zenith notch locks at 12 o’clock (0°). Notice how outer rings drive inner gears gently.',
    ringOuter: 'Outer Star Ring',
    ringMiddle: 'Middle Gear Ring',
    ringInner: 'Inner Keystone Ring',
    zenithAligned: 'ZENITH LOCKED · 0°',
    resetAstrolabe: 'Reset Astrolabe',
    astrolabeSolvedBanner: 'Astrolabe Zenith Aligned · Socratic World-Engine Console Unlocked',
    reopenAstrolabe: 'Inspect Astrolabe',
    returnToConsole: 'Return to Socratic Slate',
    beat2Badge: 'Beat 2 · Socratic & Thermodynamic Synthesis',
    beat2Title: 'Three-Axiom World-Engine Slate',
    beat2Subtitle:
      'Verify all three axioms to illuminate the true Electric-Cobalt Synapse-Crown Archway below.',
    axiom1Label: 'Axiom I — First Law of Arch Thermodynamics (Net Energy Drift)',
    axiom1Question:
      "Can any king's decree conjure work from nothing, or must every stone's energy balance to exact conservation?",
    axiom1OptDeficit: '-99 Deficit',
    axiom1OptZero: '0 Net Drift (Conservation)',
    axiom1OptInfinite: '+∞ Perpetual Extraction',
    axiom2Label: "Axiom II — The Squirrel's Sufficiency Horizon",
    axiom2Question:
      'Between hoarding infinite bunkers out of fear and starving in frost, how many balanced Engine pillars sustain an unbroken house?',
    axiom2OptOne: '1 (Crown Alone)',
    axiom2OptThree: '3 (Enough — Heart, Hand & Brain)',
    axiom2OptHoard: '999 (Infinite Hoard)',
    axiom3Label: 'Axiom III — Harmonic Triad Lock',
    axiom3Question:
      'Align the three World-Engine prisms in canonical order: Heart, Hand, then Brain.',
    slotHeart: 'I · Heart',
    slotHand: 'II · Hand',
    slotBrain: 'III · Brain',
    colorCrimson: 'Crimson',
    colorAmber: 'Forged Amber',
    colorCobalt: 'Electric Cobalt',
    synthesisAttuned:
      'Harmonic Synthesis Verified · Central Electric-Cobalt Synapse-Crown Archway Illuminated',
    synthesisUnaligned:
      'World-Engine axioms unsettled · Align conservation, sufficiency, and the canonical prism triad',
    archwaysHeading: 'Three Vaulted Exit Archways',
    archWestTitle: 'West Archive Arch',
    archWestSub: 'Cold ledger corridor',
    archCenterTitle: 'Electric-Cobalt Synapse-Crown Archway',
    archCenterSubAttuned: 'Resonant cobalt-gold seal · True Passage',
    archCenterSubUnaligned: 'Dormant obsidian seal · Axioms misaligned',
    archEastTitle: 'East Meridian Arch',
    archEastSub: 'Silent shuttered passage',
    enterArchCta: 'Step Through',
    galleryBadge: 'Detour Chamber · Two-Door Recovery',
    galleryTitle: "The Archivist's Louver Gallery",
    gallerySubtitle:
      'Slatted bronze shutters sweep crimson and cobalt watch-beams across the corridor. Read the Color + Iconology grammar to recover your bearing.',
    galleryScreenLabel: 'Watch-Gallery CRT · Sighting Alidade',
    galleryScreenCaption: 'Snowy silver-halide feed · Silent-film astrolabe hands sweeping',
    galleryScreenCalmCaption: 'Calm Lights active · Static monochrome alidade frame',
    galleryPrompt: 'Choose your onward door from the bronze louver gallery:',
    doorHarmonicTitle: 'Electric-Cobalt Synapse-Crown Door',
    doorHarmonicCrest: 'Harmonic Electric-Cobalt · Synapse-Crown & Compass-Eye Crest',
    doorHarmonicSub: 'Warm cobalt-gold harmonic resonance leads back to the Socratic Astrolabe.',
    doorDiscordantTitle: 'Cold Slate Archive Door',
    doorDiscordantCrest: 'Cold Discordant Slate · Inverted Hybrid Crest',
    doorDiscordantSub: 'A shadowed slate passage marked with a fractured, inverted seal.',
    alcoveBadge: 'Detour Loop · Scroll-Stack Alcove',
    alcoveTitle: 'Scroll-Stack Alcove',
    alcoveBody:
      'Floor-to-ceiling parchment cylinders rustle in the draft. Every margin note repeats the same warning: follow the upright Synapse-Crown & Compass-Eye bathed in warm electric cobalt.',
    alcoveReturnCta: "Return to The Archivist's Louver Gallery",
    reliquaryClearedBadge: 'PORTAL OF THE BRAIN · CLEARED',
    reliquaryTitle: 'Brain Shard III Reliquary',
    reliquarySubtitle:
      'The Navigator’s Astrolabe settles into serene harmonic balance. Your third Living Arch keystone shard has been forged.',
    shardLabel: 'Minted Brain Shard III (SHA-256 Verified)',
    copyShardCta: '📋 Copy Brain Shard III',
    copiedShardCta: '✓ Brain Shard III Copied',
    convergenceHeading: '🧠 THE THIRD ENGINE AWAKENS',
    convergenceBody:
      'Carry BRN1 (Brain Blaster) + BRN2 (Evo Crush) + BRN3 (The Living Arch) to Sub-Vault III: The Forge of the Brain at unbrokenpress.com/#sanctum to unlock ALL THREE MASTER KEYS and open the 41-Treasure Candy Shop!',
    bridgeButton: 'Cross to Sub-Vault III: The Forge of the Brain',
    revisitConsoleCta: 'Inspect Socratic Console',
  },
  es: {
    chamberTitle: 'El Astrolabio del Navegante y el Motor Socrático del Mundo',
    chamberSubtitle: 'Cámara del Cerebro III · Bóveda Estelar bajo El Arco Viviente',
    backToBoiler: 'Vestíbulo Caldera',
    returnToGame: 'Volver al Juego',
    calmOn: 'Luces Suaves: Sí',
    calmOff: 'Luces Suaves',
    mute: 'Silenciar',
    soundscape: 'Órgano Bach',
    orreryLabel: 'Monitor CRT de Bronce · Planetario Mecánico',
    orreryCaption: 'Orrery celeste y retícula meridiana · Pulso de piedra 48 Hz estable',
    orreryCalmCaption: 'Luces Suaves activas · Placa estática de observatorio',
    tabletButtonTitle: 'Inspeccionar Tablilla Socrática de Piedra',
    tabletKicker: 'Hey Clanker Libro 3 × La Marca Inquebrantable',
    tabletHeading: 'Tablilla Grabada · La Ardilla y la Corona',
    tabletQuote:
      'Una ardilla entierra suficientes bellotas para el invierno y se detiene. Los reyes exigen torres infinitas sobre piedra finita—y luego se preguntan por qué se desploma el techo.',
    tabletFooter: 'Registrado por el Archivista de la Costa Hundida · Cero Ilusiones Perpetuas',
    tabletClose: 'Cerrar Tablilla',
    duckTitle: 'Pato de Porcelana Cobalto con Brújula',
    duckLabel: 'Pato de Porcelana',
    duckQuips: [
      '¡Cuac! Mi brújula de latón siempre señala el Cenit 0°—y jamás adula a un rey.',
      '¡Cuac! Hasta un pato de porcelana sabe que la extracción perpetua quiebra el arco.',
      '¡Cuac! Corazón Carmesí, Mano Ámbar Forjado, Cerebro Cobalto Eléctrico—tres pilares de lo Suficiente.',
    ],
    whisperBannerLabel: 'Susurro del Archivista',
    whisperTip:
      'Cero deriva neta, tres pilares de lo Suficiente, y Carmesí–Ámbar–Cobalto en orden verdadero...',
    beat1Badge: 'Fase 1 · Barrera Táctil',
    beat1Title: 'Alineación del Astrolabio de 3 Anillos de Latón',
    beat1Instructions:
      'Gira los tres anillos concéntricos de latón en pasos de 45° hasta alinear todas las muescas doradas a las 12 en punto (0°). Los anillos exteriores mueven suavemente los engranajes internos.',
    ringOuter: 'Anillo Estelar Exterior',
    ringMiddle: 'Anillo de Engranaje Medio',
    ringInner: 'Anillo Angular Interior',
    zenithAligned: 'CENIT ALINEADO · 0°',
    resetAstrolabe: 'Reiniciar Astrolabio',
    astrolabeSolvedBanner: 'Cenit del Astrolabio Alineado · Consola Socrática Desbloqueada',
    reopenAstrolabe: 'Ver Astrolabio',
    returnToConsole: 'Volver a la Pizarra Socrática',
    beat2Badge: 'Fase 2 · Síntesis Socrática y Termodinámica',
    beat2Title: 'Pizarra de Tres Axiomas del Motor del Mundo',
    beat2Subtitle:
      'Verifica los tres axiomas para iluminar el verdadero Arco Corona-Sinapsis Cobalto Eléctrico.',
    axiom1Label: 'Axioma I — Primera Ley de Termodinámica del Arco (Deriva Neta de Energía)',
    axiom1Question:
      '¿Puede el decreto de algún rey conjurar trabajo de la nada, o debe cada piedra equilibrar su energía en conservación exacta?',
    axiom1OptDeficit: '-99 Déficit',
    axiom1OptZero: '0 Deriva Neta (Conservación)',
    axiom1OptInfinite: '+∞ Extracción Perpetua',
    axiom2Label: 'Axioma II — El Horizonte de Suficiencia de la Ardilla',
    axiom2Question:
      'Entre acumular búnkeres infinitos por miedo y pasar hambre en la helada, ¿cuántos pilares equilibrados sostienen una casa inquebrantable?',
    axiom2OptOne: '1 (Solo la Corona)',
    axiom2OptThree: '3 (Suficiente — Corazón, Mano y Cerebro)',
    axiom2OptHoard: '999 (Acaparamiento Infinito)',
    axiom3Label: 'Axioma III — Cerrojo de la Tríada Armónica',
    axiom3Question:
      'Alinea los tres prismas del Motor del Mundo en orden canónico: Corazón, Mano y Cerebro.',
    slotHeart: 'I · Corazón',
    slotHand: 'II · Mano',
    slotBrain: 'III · Cerebro',
    colorCrimson: 'Carmesí',
    colorAmber: 'Ámbar Forjado',
    colorCobalt: 'Cobalto Eléctrico',
    synthesisAttuned:
      'Síntesis Armónica Verificada · Arco Central Corona-Sinapsis Cobalto Iluminado',
    synthesisUnaligned:
      'Axiomas desajustados · Alinea conservación, suficiencia y la tríada canónica de prismas',
    archwaysHeading: 'Tres Arcos Abovedados de Salida',
    archWestTitle: 'Arco del Archivo Oeste',
    archWestSub: 'Pasadizo frío de registros',
    archCenterTitle: 'Arco Corona-Sinapsis Cobalto Eléctrico',
    archCenterSubAttuned: 'Sello cobalto-oro resonante · Paso Verdadero',
    archCenterSubUnaligned: 'Sello de obsidiana dormido · Axiomas sin alinear',
    archEastTitle: 'Arco del Meridiano Este',
    archEastSub: 'Corredor silencioso de celosías',
    enterArchCta: 'Cruzar Arco',
    galleryBadge: 'Cámara de Desvío · Recuperación de Dos Puertas',
    galleryTitle: 'La Galería de Celosías del Archivista',
    gallerySubtitle:
      'Celosías de bronce barren haces carmesí y cobalto sobre la galería. Lee la gramática de Color + Iconología para retomar el rumbo.',
    galleryScreenLabel: 'CRT de Guardia · Alidada Óptica',
    galleryScreenCaption: 'Señal nevada de plata · Manecillas de astrolabio de cine mudo',
    galleryScreenCalmCaption: 'Luces Suaves activas · Fotograma fijo monocromo',
    galleryPrompt: 'Elige tu puerta de salida en la galería de celosías:',
    doorHarmonicTitle: 'Puerta Corona-Sinapsis Cobalto Eléctrico',
    doorHarmonicCrest: 'Cobalto Eléctrico Armónico · Emblema Corona-Sinapsis y Ojo-Brújula',
    doorHarmonicSub: 'La resonancia cobalto-oro devuelve con claridad al Astrolabio Socrático.',
    doorDiscordantTitle: 'Puerta Pizarra Fría del Archivo',
    doorDiscordantCrest: 'Pizarra Fría Discordante · Emblema Híbrido Invertido',
    doorDiscordantSub: 'Un pasaje sombrío de pizarra marcado con un sello fracturado e invertido.',
    alcoveBadge: 'Bucle de Desvío · Alcoba de Pergaminos',
    alcoveTitle: 'Alcoba de Pergaminos',
    alcoveBody:
      'Cilindros de pergamino susurran con la corriente subterránea. Cada nota al margen repite la misma guía: sigue la Corona-Sinapsis erguida y el Ojo-Brújula en cálido cobalto eléctrico.',
    alcoveReturnCta: 'Volver a la Galería de Celosías del Archivista',
    reliquaryClearedBadge: 'PORTAL DEL CEREBRO · COMPLETADO',
    reliquaryTitle: 'Relicario del Fragmento del Cerebro III',
    reliquarySubtitle:
      'El Astrolabio del Navegante alcanza un equilibrio armónico sereno. Tu tercer fragmento angular de El Arco Viviente ha sido forjado.',
    shardLabel: 'Fragmento del Cerebro III Acuñado (SHA-256 Verificado)',
    copyShardCta: '📋 Copiar Fragmento III',
    copiedShardCta: '✓ Fragmento III Copiado',
    convergenceHeading: '🧠 DESPIERTA EL TERCER MOTOR',
    convergenceBody:
      'Lleva BRN1 (Brain Blaster) + BRN2 (Evo Crush) + BRN3 (El Arco Viviente) a la Sub-Bóveda III: La Forja del Cerebro en unbrokenpress.com/#sanctum para desbloquear LAS TRES LLAVES MAESTRAS y abrir la Tienda de 41 Tesoros.',
    bridgeButton: 'Cruzar a Sub-Bóveda III: La Forja del Cerebro',
    revisitConsoleCta: 'Ver Consola Socrática',
  },
};

/**
 * Full-bleed Star-Vault Backdrop:
 * Obsidian carved walls inlaid with breathing electric cobalt-teal & Kintsugi-gold runes (0.65 Hz)
 * + overhead rotating crystal star-prism flecks drifting gently across the stone floor.
 */
const BrainStarVaultBackdrop: React.FC<{ isLouverMode: boolean }> = ({ isLouverMode }) => (
  <svg
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none fixed inset-0 w-full h-full opacity-95"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="brainObsidianDome" cx="50%" cy="32%" r="68%">
        <stop offset="0%" stopColor={isLouverMode ? '#141928' : '#0b2538'} stopOpacity="0.62" />
        <stop offset="58%" stopColor="#0b1018" stopOpacity="0.94" />
        <stop offset="100%" stopColor="#06080d" stopOpacity="1" />
      </radialGradient>
      <linearGradient id="cobaltRuneLine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="50%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id="kintsugiStarGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="50%" stopColor="#e5c158" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>

    <rect width="1440" height="900" fill="url(#brainObsidianDome)" />

    {/* Vaulted obsidian masonry ribs */}
    <path
      d="M110 900 V420 A610 610 0 0 1 1330 420 V900"
      fill="none"
      stroke="#1e293b"
      strokeWidth="2.5"
      strokeOpacity="0.65"
    />
    <path
      d="M270 900 V450 A450 450 0 0 1 1170 450 V900"
      fill="none"
      stroke="#1e293b"
      strokeWidth="1.6"
      strokeOpacity="0.48"
    />

    {isLouverMode ? (
      <>
        {/* Slatted Bronze Louver Shutters washed by smooth alternating 0.55 Hz crimson & cobalt beams */}
        <g className="animate-patrol-crimson-055hz">
          <polygon points="0,0 760,0 520,900 0,900" fill="#dc2626" fillOpacity="0.22" />
        </g>
        <g className="animate-patrol-cobalt-055hz">
          <polygon points="680,0 1440,0 1440,900 920,900" fill="#0284c7" fillOpacity="0.26" />
        </g>
        {/* Horizontal bronze louver slats */}
        <g stroke="#090b10" strokeWidth="10" strokeOpacity="0.52">
          {Array.from({ length: 18 }).map((_, idx) => (
            <line key={idx} x1="0" y1={idx * 52 + 18} x2="1440" y2={idx * 52 + 18} />
          ))}
        </g>
      </>
    ) : (
      <>
        {/* Primary 0.65 Hz Breathing Electric Cobalt-Teal Runes */}
        <g
          className="animate-kintsugi-heart-065hz"
          fill="none"
          stroke="url(#cobaltRuneLine)"
          strokeLinecap="round"
        >
          <path d="M-10 200 L155 245 L240 205 L360 305 L445 280 L535 355" strokeWidth="2.2" />
          <path d="M1450 185 L1285 245 L1185 208 L1070 300 L970 282 L890 348" strokeWidth="2.2" />
          <path d="M210 900 L275 745 L245 640 L345 555 L410 582" strokeWidth="1.9" />
          <path d="M1235 900 L1165 740 L1200 638 L1105 552 L1035 580" strokeWidth="1.9" />
          {/* Overhead celestial meridian halo */}
          <circle cx="720" cy="180" r="145" strokeWidth="1.2" strokeDasharray="6 10" strokeOpacity="0.55" />
        </g>

        {/* Counter-phased 0.65 Hz Kintsugi-Gold Runes */}
        <g
          className="animate-kintsugi-heart-065hz-offset"
          fill="none"
          stroke="url(#kintsugiStarGold)"
          strokeLinecap="round"
        >
          <path d="M535 355 L585 422 L555 496" strokeWidth="1.5" strokeOpacity="0.7" />
          <path d="M890 348 L838 418 L865 492" strokeWidth="1.5" strokeOpacity="0.7" />
          <path d="M0 632 L120 605 L205 665" strokeWidth="1.5" strokeOpacity="0.6" />
          <path d="M1440 612 L1312 588 L1228 652" strokeWidth="1.5" strokeOpacity="0.6" />
        </g>

        {/* Rotating Crystal Star-Prism Flecks drifting gently across the stone floor */}
        <g className="animate-star-prism-drift">
          {[
            { x: 185, y: 150, s: 4, c: '#7dd3fc' },
            { x: 340, y: 420, s: 3.5, c: '#fde68a' },
            { x: 520, y: 120, s: 4.5, c: '#5eead4' },
            { x: 720, y: 95, s: 5, c: '#e0f2fe' },
            { x: 920, y: 140, s: 4, c: '#5eead4' },
            { x: 1120, y: 390, s: 3.5, c: '#fde68a' },
            { x: 1265, y: 175, s: 4.2, c: '#7dd3fc' },
            { x: 265, y: 790, s: 3.8, c: '#38bdf8' },
            { x: 640, y: 820, s: 4.2, c: '#fde68a' },
            { x: 1090, y: 780, s: 3.8, c: '#5eead4' },
          ].map((f, i) => (
            <polygon
              key={i}
              points={`${f.x},${f.y - f.s} ${f.x + f.s * 0.7},${f.y} ${f.x},${f.y + f.s} ${f.x - f.s * 0.7},${f.y}`}
              fill={f.c}
              fillOpacity="0.75"
            />
          ))}
        </g>
      </>
    )}
  </svg>
);

/**
 * Tiny Cobalt-Glazed Porcelain Rubber Duck holding a Brass Compass (Brand Easter Egg)
 */
const CobaltCompassDuck: React.FC<{
  title: string;
  label: string;
  bobbing: boolean;
  onClick: () => void;
}> = ({ title, label, bobbing, onClick }) => (
  <div className="rounded-xl bg-[#0c131d] border border-cyan-900/75 p-3 flex items-center gap-3.5">
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`shrink-0 p-2 rounded-lg bg-[#081018] border border-cyan-800/70 hover:border-cyan-400 transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300 ${
        bobbing ? '-translate-y-1 rotate-6' : 'hover:-translate-y-0.5'
      }`}
    >
      <svg viewBox="0 0 46 34" className="w-11 h-8" fill="none" aria-hidden="true">
        {/* Cobalt-Glazed Porcelain Duck Body */}
        <path
          d="M6 22 C6 17 11 16 15.5 17 L19 13 C18.5 9 21.5 6 25.5 6 C29.5 6 32 9 31.5 12.5 L36.5 13.8 L31.5 16 C31.5 23 26.5 27.5 17.5 27.5 C10.5 27.5 6 25.5 6 22 Z"
          fill="#0284c7"
          stroke="#7dd3fc"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Porcelain Glaze Specular Highlight */}
        <path
          d="M12 20.5 C15 19 19 19.5 21.5 21.5"
          stroke="#e0f2fe"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="27.2" cy="10.4" r="1.3" fill="#082f49" />
        {/* Tiny Brass Compass held at its wing */}
        <circle cx="37" cy="24.5" r="5.5" fill="#1c1917" stroke="#e5c158" strokeWidth="1.5" />
        <polygon points="37,20.5 38.6,24.5 37,28.5 35.4,24.5" fill="#38bdf8" />
        <circle cx="37" cy="24.5" r="1.1" fill="#fde047" />
      </svg>
    </button>
    <div className="min-w-0 flex-1 space-y-1">
      <p className="text-[11px] font-mono text-cyan-300/85 truncate">{label}</p>
      <button
        type="button"
        onClick={onClick}
        className="text-xs font-medium text-sky-100 hover:text-cyan-200 underline decoration-cyan-700/70 underline-offset-2 text-left cursor-pointer"
      >
        {title}
      </button>
    </div>
  </div>
);

/**
 * Harmonic Synapse-Crown & Compass-Eye Crest (True Door) vs Inverted Hybrid Crest (Cold Slate Door)
 */
const BrainDoorCrest: React.FC<{ harmonic: boolean; className?: string }> = ({
  harmonic,
  className = 'w-14 h-14',
}) => {
  if (harmonic) {
    return (
      <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="#081a28" stroke="#2dd4bf" strokeWidth="2.4" />
        <path
          d="M22 29 L31 20 L40 16 L49 20 L58 29"
          stroke="#5eead4"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="29" r="2.4" fill="#38bdf8" />
        <circle cx="40" cy="16" r="2.8" fill="#fde047" />
        <circle cx="58" cy="29" r="2.4" fill="#38bdf8" />
        <path
          d="M18 44 Q40 27 62 44 Q40 61 18 44 Z"
          fill="#0c344a"
          stroke="#38bdf8"
          strokeWidth="2.2"
        />
        <circle cx="40" cy="44" r="7.5" fill="#082f49" stroke="#7dd3fc" strokeWidth="1.8" />
        <polygon points="40,36 42.8,44 40,52 37.2,44" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="34" fill="#13161e" stroke="#64748b" strokeWidth="2.2" />
      {/* Inverted Discordant Hybrid Crest */}
      <g transform="rotate(180 40 40)">
        <path
          d="M24 30 L34 21 L40 25 L46 21 L56 30"
          stroke="#94a3b8"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <polygon
          points="40,32 58,46 40,60 22,46"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="2"
        />
        <line x1="25" y1="31" x2="55" y2="57" stroke="#94a3b8" strokeWidth="1.8" />
      </g>
    </svg>
  );
};

export const BrainChamberExperience: React.FC<BrainChamberExperienceProps> = ({
  questState,
  onSetLang,
  onToggleCalmLights,
  onPersistState,
  onBackToBoiler,
  onReturnToGame,
}) => {
  const copy = BRAIN_COPY[questState.lang];

  const [subRoom, setSubRoom] = useState<BrainSubRoom>(() =>
    questState.brainShard ? 'reliquary' : 'astrolabe'
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [tabletOpen, setTabletOpen] = useState<boolean>(false);
  const [duckToast, setDuckToast] = useState<string | null>(null);
  const [duckBobbing, setDuckBobbing] = useState<boolean>(false);
  const [showWhisperBanner, setShowWhisperBanner] = useState<boolean>(false);

  // Beat 1: 3-Ring Brass Astrolabe Alignment (multiples of 45°)
  const [outerDeg, setOuterDeg] = useState<number>(() =>
    questState.astrolabeAligned ? 0 : INITIAL_ASTROLABE.outer
  );
  const [middleDeg, setMiddleDeg] = useState<number>(() =>
    questState.astrolabeAligned ? 0 : INITIAL_ASTROLABE.middle
  );
  const [innerDeg, setInnerDeg] = useState<number>(() =>
    questState.astrolabeAligned ? 0 : INITIAL_ASTROLABE.inner
  );
  const [showAstrolabeOverride, setShowAstrolabeOverride] = useState<boolean>(false);

  // Beat 2: Three-Axiom World-Engine Slate
  const [energyChoice, setEnergyChoice] = useState<AxiomEnergyChoice>('deficit');
  const [pillarChoice, setPillarChoice] = useState<AxiomPillarChoice>('one');
  const [prismOrder, setPrismOrder] = useState<[PrismColor, PrismColor, PrismColor]>([
    'cobalt',
    'crimson',
    'amber',
  ]);

  // Part C: Shard Minting & Copy state
  const [copiedShard, setCopiedShard] = useState<boolean>(false);
  const [minting, setMinting] = useState<boolean>(false);

  const astrolabeAlignedNow =
    outerDeg === 0 && middleDeg === 0 && innerDeg === 0;
  const consoleUnlocked = questState.astrolabeAligned || astrolabeAlignedNow;
  const showConsole = consoleUnlocked && !showAstrolabeOverride;

  const axiomsAttuned =
    energyChoice === 'zero_drift' &&
    pillarChoice === 'three' &&
    prismOrder[0] === 'crimson' &&
    prismOrder[1] === 'amber' &&
    prismOrder[2] === 'cobalt';

  // Clean up procedural audio on unmount
  useEffect(() => {
    return () => {
      brainChamberSoundscape.stop();
    };
  }, []);

  // Update soundscape mode between Astrolabe vault & Louver Gallery
  useEffect(() => {
    if (!soundEnabled) return;
    const isDetour = subRoom === 'louver_gallery' || subRoom === 'scroll_alcove';
    brainChamberSoundscape.setMode(isDetour ? 'shutter' : 'astrolabe');
  }, [subRoom, soundEnabled]);

  const handleToggleSound = () => {
    if (soundEnabled) {
      brainChamberSoundscape.stop();
      setSoundEnabled(false);
    } else {
      const isDetour = subRoom === 'louver_gallery' || subRoom === 'scroll_alcove';
      brainChamberSoundscape.start(isDetour ? 'shutter' : 'astrolabe');
      setSoundEnabled(true);
    }
  };

  const handleClickDuck = () => {
    brainChamberSoundscape.playPorcelainDuckSqueak();
    setDuckBobbing(true);
    window.setTimeout(() => setDuckBobbing(false), 260);
    const idx = questState.duckClicks % copy.duckQuips.length;
    setDuckToast(copy.duckQuips[idx]);
    onPersistState((prev) => ({ ...prev, duckClicks: prev.duckClicks + 1 }));
  };

  // Coupled-gear astrolabe rotation (upper-triangular -> guaranteed smooth solve in 3–8 clicks)
  const rotateRing = (ring: 'outer' | 'middle' | 'inner', delta: 45 | -45) => {
    let nextOuter = outerDeg;
    let nextMiddle = middleDeg;
    let nextInner = innerDeg;

    if (ring === 'outer') {
      nextOuter = normalizeDeg(outerDeg + delta);
      nextMiddle = normalizeDeg(middleDeg + delta); // outer drives middle pinion
      brainChamberSoundscape.playAstrolabeClick(0);
    } else if (ring === 'middle') {
      nextMiddle = normalizeDeg(middleDeg + delta);
      nextInner = normalizeDeg(innerDeg - delta); // middle counter-drives inner bevel
      brainChamberSoundscape.playAstrolabeClick(1);
    } else {
      nextInner = normalizeDeg(innerDeg + delta); // fine vernier trim
      brainChamberSoundscape.playAstrolabeClick(2);
    }

    setOuterDeg(nextOuter);
    setMiddleDeg(nextMiddle);
    setInnerDeg(nextInner);

    if (nextOuter === 0 && nextMiddle === 0 && nextInner === 0) {
      brainChamberSoundscape.playAstrolabeAligned();
      if (!questState.astrolabeAligned) {
        onPersistState((prev) => ({ ...prev, astrolabeAligned: true }));
      }
      window.setTimeout(() => {
        setShowAstrolabeOverride(false);
      }, 650);
    }
  };

  const handleResetAstrolabe = () => {
    brainChamberSoundscape.playAstrolabeClick(0);
    setOuterDeg(INITIAL_ASTROLABE.outer);
    setMiddleDeg(INITIAL_ASTROLABE.middle);
    setInnerDeg(INITIAL_ASTROLABE.inner);
  };

  const handleSelectEnergy = (choice: AxiomEnergyChoice) => {
    setEnergyChoice(choice);
    const willAttune =
      choice === 'zero_drift' &&
      pillarChoice === 'three' &&
      prismOrder[0] === 'crimson' &&
      prismOrder[1] === 'amber' &&
      prismOrder[2] === 'cobalt';
    brainChamberSoundscape.playAxiomSelect(willAttune);
  };

  const handleSelectPillar = (choice: AxiomPillarChoice) => {
    setPillarChoice(choice);
    const willAttune =
      energyChoice === 'zero_drift' &&
      choice === 'three' &&
      prismOrder[0] === 'crimson' &&
      prismOrder[1] === 'amber' &&
      prismOrder[2] === 'cobalt';
    brainChamberSoundscape.playAxiomSelect(willAttune);
  };

  const handleSetPrismSlot = (slotIdx: 0 | 1 | 2, color: PrismColor) => {
    const next: [PrismColor, PrismColor, PrismColor] = [...prismOrder] as [
      PrismColor,
      PrismColor,
      PrismColor,
    ];
    next[slotIdx] = color;
    setPrismOrder(next);
    const willAttune =
      energyChoice === 'zero_drift' &&
      pillarChoice === 'three' &&
      next[0] === 'crimson' &&
      next[1] === 'amber' &&
      next[2] === 'cobalt';
    brainChamberSoundscape.playAxiomSelect(willAttune);
  };

  const handleEnterArchway = async (arch: 'west' | 'center' | 'east') => {
    if (arch === 'center' && axiomsAttuned) {
      if (minting) return;
      setMinting(true);
      try {
        const shard = questState.brainShard ?? (await mintBrainShardIII());
        onPersistState((prev) => ({
          ...prev,
          astrolabeAligned: true,
          brainShard: shard,
          unlockedEngines: {
            ...prev.unlockedEngines,
            brain: true,
          },
        }));
        brainChamberSoundscape.playReliquaryMint();
        setSubRoom('reliquary');
      } finally {
        setMinting(false);
      }
      return;
    }

    // Any wrong archway or unaligned center archway routes smoothly into Part B Detour Chamber
    brainChamberSoundscape.playAstrolabeClick(0);
    setSubRoom('louver_gallery');
  };

  const handleCopyShard = async () => {
    const shard = questState.brainShard;
    if (!shard) return;
    try {
      await navigator.clipboard.writeText(shard);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      // Fallback selection copy
      const el = document.createElement('textarea');
      el.value = shard;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    }
  };

  const isLouverMode = subRoom === 'louver_gallery' || subRoom === 'scroll_alcove';

  const prismMeta: Record<
    PrismColor,
    { label: string; dot: string; activeBtn: string }
  > = {
    crimson: {
      label: copy.colorCrimson,
      dot: 'bg-rose-500',
      activeBtn: 'bg-rose-950/80 border-rose-400 text-rose-100',
    },
    amber: {
      label: copy.colorAmber,
      dot: 'bg-amber-400',
      activeBtn: 'bg-amber-950/80 border-amber-400 text-amber-100',
    },
    cobalt: {
      label: copy.colorCobalt,
      dot: 'bg-cyan-400',
      activeBtn: 'bg-cyan-950/80 border-cyan-300 text-cyan-100',
    },
  };

  return (
    <div
      className={`fixed inset-0 z-[85] bg-[#06080d] text-slate-100 overflow-y-auto flex flex-col ${
        questState.calmLights ? 'quest-calm-lights' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={copy.chamberTitle}
    >
      <BrainStarVaultBackdrop isLouverMode={isLouverMode} />

      {/* Top Utility Header: Always-visible Calm Lights, Mute, EN | ES, Boiler Vestibule & Return to Game */}
      <header className="relative z-20 px-4 sm:px-6 py-3.5 bg-[#090d15]/92 border-b border-cyan-900/60 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              brainChamberSoundscape.stop();
              onBackToBoiler();
            }}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-[#131a26] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToBoiler}</span>
          </button>
          <div className="min-w-0 flex items-center gap-2.5">
            <SanctumEngineIcon engine="brain" className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-[#22D3EE] truncate">
                {copy.chamberTitle}
              </h2>
              <p className="text-[11px] text-slate-400 truncate hidden sm:block">
                {copy.chamberSubtitle}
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
                ? 'bg-cyan-950/70 border-cyan-400/70 text-cyan-100'
                : 'bg-[#131a26] border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            🌙 {questState.calmLights ? copy.calmOn : copy.calmOff}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-cyan-950/65 border-cyan-500/80 text-cyan-100'
                : 'bg-[#131a26] border-slate-700 text-slate-300 hover:text-white'
            }`}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{copy.mute}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>{copy.soundscape}</span>
              </>
            )}
          </button>

          {/* Bilingual EN | ES Toggle */}
          <div
            className="inline-flex items-center p-0.5 bg-[#0e1420] border border-slate-700 rounded-lg shrink-0"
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
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              brainChamberSoundscape.stop();
              onReturnToGame();
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.returnToGame}
          </button>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* PART C: BRAIN SHARD III RELIQUARY & GRAND SANCTUM CONVERGENCE         */}
      {/* ===================================================================== */}
      {subRoom === 'reliquary' && questState.brainShard && (
        <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
          <section className="rounded-2xl bg-[#0b131f]/94 border border-cyan-400/65 p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.72)] space-y-6 text-center">
            <div className="flex justify-center">
              <SanctumShardBadge
                engine="brain"
                label={copy.reliquaryClearedBadge}
                active
              />
            </div>

            <div className="flex justify-center">
              <SanctumEngineIcon engine="brain" className="w-20 h-20" />
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#22D3EE]">
                {copy.reliquaryTitle}
              </h3>
              <p className="text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                {copy.reliquarySubtitle}
              </p>
            </div>

            {/* Minted Dynamic SHA-256 Brain Shard III Box */}
            <div className="max-w-lg mx-auto rounded-xl bg-[#070d16] border border-[#e5c158]/70 p-4 space-y-3">
              <p className="text-[11px] font-mono text-[#e5c158] uppercase tracking-wider">
                {copy.shardLabel}
              </p>
              <p className="text-xl sm:text-2xl font-mono font-bold tracking-widest text-cyan-200 select-all">
                {questState.brainShard}
              </p>
              <button
                type="button"
                onClick={handleCopyShard}
                className="w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-b from-cyan-300 to-teal-400 hover:from-cyan-200 hover:to-teal-300 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {copiedShard ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedShard ? copy.copiedShardCta : copy.copyShardCta}</span>
              </button>
            </div>

            {/* Grand Sanctum Finale Convergence Banner */}
            <div className="rounded-xl bg-gradient-to-r from-[#1a1409]/95 via-[#0d2232]/95 to-[#1a1409]/95 border border-[#e5c158]/75 p-5 space-y-3 text-left sm:text-center">
              <p className="font-display text-base sm:text-lg font-bold text-[#fde047] flex items-center justify-start sm:justify-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>{copy.convergenceHeading}</span>
              </p>
              <p className="text-xs sm:text-sm text-amber-50/95 leading-relaxed max-w-2xl mx-auto">
                {copy.convergenceBody}
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={SANCTUM_BRIDGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors inline-flex items-center gap-2"
                >
                  <span>{copy.bridgeButton}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => setSubRoom('astrolabe')}
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium text-cyan-100 bg-[#121e2e] hover:bg-[#192a40] border border-cyan-800/80 rounded-lg transition-colors cursor-pointer"
                >
                  {copy.revisitConsoleCta}
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ===================================================================== */}
      {/* PART B: TWO-DOOR DETOUR LABYRINTH — "THE ARCHIVIST'S LOUVER GALLERY"  */}
      {/* ===================================================================== */}
      {subRoom === 'louver_gallery' && (
        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 space-y-4">
            <AstrolabeHandsCathodeScreen
              calmLights={questState.calmLights}
              label={copy.galleryScreenLabel}
              caption={copy.galleryScreenCaption}
              calmCaption={copy.galleryScreenCalmCaption}
            />
          </aside>

          <section className="lg:col-span-8 rounded-2xl bg-[#0c1018]/92 border border-slate-700/90 p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="space-y-1.5 border-b border-slate-800 pb-4">
              <p className="text-xs font-mono text-cyan-300/90">{copy.galleryBadge}</p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-100">
                {copy.galleryTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {copy.gallerySubtitle}
              </p>
            </div>

            <p className="text-xs font-semibold text-slate-200">{copy.galleryPrompt}</p>

            {/* EXACTLY TWO ONWARD DOORS (Universal Color + Iconology Grammar) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Door 1: Warm Harmonic Electric-Cobalt Arch (Synapse-Crown & Compass-Eye Crest) */}
              <button
                type="button"
                onClick={() => {
                  brainChamberSoundscape.playAstrolabeAligned();
                  setShowWhisperBanner(true);
                  setSubRoom('astrolabe');
                }}
                className="group text-left rounded-xl bg-gradient-to-b from-cyan-950/55 via-[#0d1c2b] to-[#09111b] border border-cyan-500/75 hover:border-teal-300 p-5 space-y-4 transition-all hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <BrainDoorCrest harmonic className="w-16 h-16 shrink-0" />
                  <span className="text-[11px] font-mono text-[#e5c158]">0° · HARMONIC</span>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-cyan-200 group-hover:text-cyan-100">
                    {copy.doorHarmonicTitle}
                  </h4>
                  <p className="text-[11px] font-mono text-teal-300/90">
                    {copy.doorHarmonicCrest}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{copy.doorHarmonicSub}</p>
                </div>
                <div className="pt-2 border-t border-cyan-900/60 text-xs font-semibold text-cyan-200">
                  {copy.enterArchCta} →
                </div>
              </button>

              {/* Door 2: Cold Discordant Slate Arch (Inverted Hybrid Crest) */}
              <button
                type="button"
                onClick={() => {
                  brainChamberSoundscape.playAstrolabeClick(0);
                  setSubRoom('scroll_alcove');
                }}
                className="group text-left rounded-xl bg-gradient-to-b from-slate-900/80 via-[#12161f] to-[#0b0e14] border border-slate-700 hover:border-slate-500 p-5 space-y-4 transition-all hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-400"
              >
                <div className="flex items-center justify-between gap-2">
                  <BrainDoorCrest harmonic={false} className="w-16 h-16 shrink-0" />
                  <span className="text-[11px] font-mono text-slate-500">180° · SLATE</span>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-display text-base font-bold text-slate-200">
                    {copy.doorDiscordantTitle}
                  </h4>
                  <p className="text-[11px] font-mono text-slate-400">
                    {copy.doorDiscordantCrest}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {copy.doorDiscordantSub}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-800 text-xs font-semibold text-slate-300">
                  {copy.enterArchCta} →
                </div>
              </button>
            </div>
          </section>
        </main>
      )}

      {/* Brief Detour Crossroad: Scroll-Stack Alcove -> loops back to Louver Gallery */}
      {subRoom === 'scroll_alcove' && (
        <main className="relative z-10 flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 py-10 flex items-center justify-center">
          <section className="w-full rounded-2xl bg-[#0d111a]/95 border border-slate-700 p-6 sm:p-7 space-y-5 text-center shadow-2xl">
            <p className="text-xs font-mono text-slate-400">{copy.alcoveBadge}</p>
            <h3 className="font-display text-2xl font-bold text-slate-100">{copy.alcoveTitle}</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-serif italic">
              &ldquo;{copy.alcoveBody}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                brainChamberSoundscape.playAstrolabeClick(1);
                setSubRoom('louver_gallery');
              }}
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-300 hover:bg-cyan-200 rounded-lg transition-colors cursor-pointer"
            >
              {copy.alcoveReturnCta}
            </button>
          </section>
        </main>
      )}

      {/* ===================================================================== */}
      {/* PART A: BRAIN CHAMBER III — ASTROLABE & SOCRATIC WORLD-ENGINE         */}
      {/* ===================================================================== */}
      {subRoom === 'astrolabe' && (
        <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Alcove Column: Celestial Orrery B&W CRT + Cobalt Compass Duck + Socratic Stone Tablet */}
          <aside className="lg:col-span-4 space-y-4">
            <CelestialOrreryCathodeScreen
              calmLights={questState.calmLights}
              label={copy.orreryLabel}
              caption={copy.orreryCaption}
              calmCaption={copy.orreryCalmCaption}
            />

            <CobaltCompassDuck
              title={copy.duckTitle}
              label={copy.duckLabel}
              bobbing={duckBobbing}
              onClick={handleClickDuck}
            />

            {duckToast && (
              <div className="rounded-xl bg-[#0c1d2c] border border-cyan-700/75 p-3 flex items-start justify-between gap-2.5 text-xs text-cyan-100 leading-relaxed">
                <span>{duckToast}</span>
                <button
                  type="button"
                  onClick={() => setDuckToast(null)}
                  className="text-slate-400 hover:text-white cursor-pointer shrink-0"
                  aria-label="Dismiss note"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Inspectable Socratic Stone Tablet (Hey Clanker Book 3 x The Unbroken Mark) */}
            <button
              type="button"
              onClick={() => setTabletOpen(true)}
              className="w-full text-left rounded-xl bg-[#0c131d] hover:bg-[#121c2a] border border-cyan-900/75 hover:border-[#e5c158]/70 p-3.5 transition-colors cursor-pointer space-y-1.5 focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <BookOpen className="w-3.5 h-3.5 text-[#e5c158] shrink-0" />
                  <span>{copy.tabletButtonTitle}</span>
                </span>
                <span className="text-[11px] font-mono text-cyan-400 shrink-0">↗</span>
              </div>
              <p className="text-[11px] font-mono text-cyan-300/80">{copy.tabletKicker}</p>
              <p className="text-xs font-serif italic text-slate-300 line-clamp-2">
                &ldquo;{copy.tabletQuote}&rdquo;
              </p>
            </button>
          </aside>

          {/* Right Main Workspace: Beat 1 (3-Ring Astrolabe) OR Beat 2 (Three-Axiom World-Engine Slate + 3 Archways) */}
          <main className="lg:col-span-8 space-y-5">
            {/* Subtle Archivist Whisper Banner when returning via the Harmonic Electric-Cobalt Door */}
            {showWhisperBanner && (
              <div className="rounded-xl bg-cyan-950/75 border border-cyan-400/65 px-4 py-3 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-mono text-cyan-300">{copy.whisperBannerLabel}</p>
                  <p className="text-xs sm:text-sm font-serif italic text-cyan-50">
                    &ldquo;{copy.whisperTip}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWhisperBanner(false)}
                  className="text-cyan-300/80 hover:text-white cursor-pointer shrink-0"
                  aria-label="Close whisper"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {!showConsole ? (
              /* BEAT 1: 3-RING BRASS ASTROLABE ALIGNMENT */
              <section className="rounded-2xl bg-[#0b121d]/94 border border-cyan-800/75 p-5 sm:p-6 space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.65)]">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#e5c158]">{copy.beat1Badge}</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-cyan-100">
                      {copy.beat1Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {copy.beat1Instructions}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleResetAstrolabe}
                      className="px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-[#152030] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{copy.resetAstrolabe}</span>
                    </button>
                    {consoleUnlocked && (
                      <button
                        type="button"
                        onClick={() => setShowAstrolabeOverride(false)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-300 hover:bg-cyan-200 rounded-lg cursor-pointer"
                      >
                        {copy.returnToConsole}
                      </button>
                    )}
                  </div>
                </div>

                {/* Interactive Concentric 3-Ring Brass Astrolabe SVG */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 flex justify-center">
                    <svg
                      viewBox="0 0 280 280"
                      className="w-64 h-64 sm:w-72 sm:h-72 select-none"
                      aria-label={copy.beat1Title}
                    >
                      {/* Zenith 12 o'clock alignment sight-beam */}
                      <line
                        x1="140"
                        y1="6"
                        x2="140"
                        y2="140"
                        stroke={astrolabeAlignedNow ? '#fde047' : '#38bdf8'}
                        strokeWidth={astrolabeAlignedNow ? '2.5' : '1.4'}
                        strokeDasharray={astrolabeAlignedNow ? undefined : '4 4'}
                        strokeOpacity="0.8"
                      />
                      <polygon
                        points="140,4 146,16 134,16"
                        fill={astrolabeAlignedNow ? '#fde047' : '#e5c158'}
                      />

                      {/* Outer Star Ring (clickable +45°) */}
                      <g
                        onClick={() => rotateRing('outer', 45)}
                        className="cursor-pointer transition-transform duration-300"
                        style={{
                          transformOrigin: '140px 140px',
                          transform: `rotate(${outerDeg}deg)`,
                        }}
                      >
                        <circle
                          cx="140"
                          cy="140"
                          r="116"
                          fill="#121a28"
                          stroke={outerDeg === 0 ? '#fde047' : '#b45309'}
                          strokeWidth="16"
                        />
                        <circle
                          cx="140"
                          cy="140"
                          r="116"
                          fill="none"
                          stroke="#38bdf8"
                          strokeOpacity="0.35"
                          strokeWidth="1.5"
                          strokeDasharray="6 8"
                        />
                        {/* Outer Golden Zenith Notch */}
                        <polygon
                          points="140,14 148,30 132,30"
                          fill={outerDeg === 0 ? '#fde047' : '#f59e0b'}
                          stroke="#0f172a"
                          strokeWidth="1.2"
                        />
                      </g>

                      {/* Middle Gear Ring (clickable +45°) */}
                      <g
                        onClick={() => rotateRing('middle', 45)}
                        className="cursor-pointer transition-transform duration-300"
                        style={{
                          transformOrigin: '140px 140px',
                          transform: `rotate(${middleDeg}deg)`,
                        }}
                      >
                        <circle
                          cx="140"
                          cy="140"
                          r="82"
                          fill="#0e1726"
                          stroke={middleDeg === 0 ? '#5eead4' : '#d97706'}
                          strokeWidth="15"
                        />
                        <circle
                          cx="140"
                          cy="140"
                          r="82"
                          fill="none"
                          stroke="#e5c158"
                          strokeOpacity="0.45"
                          strokeWidth="3"
                          strokeDasharray="4 6"
                        />
                        {/* Middle Golden Zenith Notch */}
                        <polygon
                          points="140,48 147,64 133,64"
                          fill={middleDeg === 0 ? '#fde047' : '#f59e0b'}
                          stroke="#0f172a"
                          strokeWidth="1.2"
                        />
                      </g>

                      {/* Inner Keystone Ring (clickable +45°) */}
                      <g
                        onClick={() => rotateRing('inner', 45)}
                        className="cursor-pointer transition-transform duration-300"
                        style={{
                          transformOrigin: '140px 140px',
                          transform: `rotate(${innerDeg}deg)`,
                        }}
                      >
                        <circle
                          cx="140"
                          cy="140"
                          r="48"
                          fill="#0a1320"
                          stroke={innerDeg === 0 ? '#38bdf8' : '#e5c158'}
                          strokeWidth="14"
                        />
                        {/* Inner Golden Zenith Notch */}
                        <polygon
                          points="140,84 146,98 134,98"
                          fill={innerDeg === 0 ? '#fde047' : '#f59e0b'}
                          stroke="#0f172a"
                          strokeWidth="1.2"
                        />
                      </g>

                      {/* Central Compass Pivot */}
                      <circle
                        cx="140"
                        cy="140"
                        r="22"
                        fill="#07101b"
                        stroke={astrolabeAlignedNow ? '#fde047' : '#38bdf8'}
                        strokeWidth="2.2"
                      />
                      <polygon
                        points="140,124 145,140 140,156 135,140"
                        fill={astrolabeAlignedNow ? '#fde047' : '#2dd4bf'}
                      />
                    </svg>
                  </div>

                  {/* Tactile 45° Ring Rotation Controls */}
                  <div className="md:col-span-6 space-y-3">
                    {(
                      [
                        { id: 'outer' as const, label: copy.ringOuter, deg: outerDeg },
                        { id: 'middle' as const, label: copy.ringMiddle, deg: middleDeg },
                        { id: 'inner' as const, label: copy.ringInner, deg: innerDeg },
                      ] as const
                    ).map((ring) => {
                      const locked = ring.deg === 0;
                      return (
                        <div
                          key={ring.id}
                          className={`rounded-xl p-3.5 border transition-colors ${
                            locked
                              ? 'bg-cyan-950/45 border-cyan-400/70'
                              : 'bg-[#0e1624] border-slate-700/90'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span className="text-xs font-semibold text-slate-100">
                              {ring.label}
                            </span>
                            <span
                              className={`text-[11px] font-mono font-semibold tabular-nums ${
                                locked ? 'text-[#fde047]' : 'text-cyan-300'
                              }`}
                            >
                              {locked ? copy.zenithAligned : `${ring.deg}°`}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => rotateRing(ring.id, -45)}
                              className="px-3 py-2 text-xs font-mono font-semibold text-slate-100 bg-[#172235] hover:bg-[#21324d] border border-slate-600/80 rounded-lg transition-colors cursor-pointer"
                            >
                              ↺ -45°
                            </button>
                            <button
                              type="button"
                              onClick={() => rotateRing(ring.id, 45)}
                              className="px-3 py-2 text-xs font-mono font-semibold text-slate-100 bg-[#172235] hover:bg-[#21324d] border border-slate-600/80 rounded-lg transition-colors cursor-pointer"
                            >
                              ↻ +45°
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {astrolabeAlignedNow && (
                      <div className="rounded-xl bg-cyan-950/75 border border-[#e5c158] p-3 text-xs font-semibold text-amber-100 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#fde047] shrink-0" />
                        <span>{copy.astrolabeSolvedBanner}</span>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            ) : (
              /* BEAT 2: THREE-AXIOM WORLD-ENGINE SLATE & 3 VAULTED EXIT ARCHWAYS */
              <section className="rounded-2xl bg-[#0b121d]/94 border border-cyan-700/75 p-5 sm:p-6 space-y-6 shadow-[0_20px_48px_rgba(0,0,0,0.65)]">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-cyan-300">{copy.beat2Badge}</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-cyan-100">
                      {copy.beat2Title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300">{copy.beat2Subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAstrolabeOverride(true)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-[#152030] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Compass className="w-3.5 h-3.5 text-cyan-300" />
                    <span>{copy.reopenAstrolabe}</span>
                  </button>
                </div>

                {/* Axiom I — First Law of Arch Thermodynamics */}
                <div className="rounded-xl bg-[#0d1624] border border-slate-800 p-4 space-y-3">
                  <p className="text-xs font-mono text-[#e5c158]">{copy.axiom1Label}</p>
                  <p className="text-xs sm:text-sm font-serif italic text-slate-200 leading-relaxed">
                    &ldquo;{copy.axiom1Question}&rdquo;
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'deficit' as const, label: copy.axiom1OptDeficit },
                        { id: 'zero_drift' as const, label: copy.axiom1OptZero },
                        { id: 'infinite' as const, label: copy.axiom1OptInfinite },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectEnergy(opt.id)}
                        className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-center ${
                          energyChoice === opt.id
                            ? 'bg-cyan-950/85 border-cyan-300 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : 'bg-[#121c2c] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Axiom II — The Squirrel's Sufficiency Horizon */}
                <div className="rounded-xl bg-[#0d1624] border border-slate-800 p-4 space-y-3">
                  <p className="text-xs font-mono text-[#e5c158]">{copy.axiom2Label}</p>
                  <p className="text-xs sm:text-sm font-serif italic text-slate-200 leading-relaxed">
                    &ldquo;{copy.axiom2Question}&rdquo;
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'one' as const, label: copy.axiom2OptOne },
                        { id: 'three' as const, label: copy.axiom2OptThree },
                        { id: 'hoard' as const, label: copy.axiom2OptHoard },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectPillar(opt.id)}
                        className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-center ${
                          pillarChoice === opt.id
                            ? 'bg-cyan-950/85 border-cyan-300 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : 'bg-[#121c2c] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Axiom III — Harmonic Triad Lock */}
                <div className="rounded-xl bg-[#0d1624] border border-slate-800 p-4 space-y-3">
                  <p className="text-xs font-mono text-[#e5c158]">{copy.axiom3Label}</p>
                  <p className="text-xs sm:text-sm text-slate-200">{copy.axiom3Question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { idx: 0 as const, label: copy.slotHeart },
                        { idx: 1 as const, label: copy.slotHand },
                        { idx: 2 as const, label: copy.slotBrain },
                      ] as const
                    ).map((slot) => (
                      <div
                        key={slot.idx}
                        className="rounded-lg bg-[#09111c] border border-slate-700/80 p-3 space-y-2"
                      >
                        <p className="text-[11px] font-mono font-semibold text-slate-300 text-center">
                          {slot.label}
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {(['crimson', 'amber', 'cobalt'] as PrismColor[]).map((color) => {
                            const selected = prismOrder[slot.idx] === color;
                            const meta = prismMeta[color];
                            return (
                              <button
                                key={color}
                                type="button"
                                onClick={() => handleSetPrismSlot(slot.idx, color)}
                                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                                  selected
                                    ? meta.activeBtn
                                    : 'bg-[#111927] border-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dot}`} />
                                <span className="truncate">{meta.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Synthesis Status Bar */}
                <div
                  className={`rounded-xl px-4 py-3 border text-xs font-medium flex items-center gap-2.5 ${
                    axiomsAttuned
                      ? 'bg-cyan-950/75 border-cyan-400 text-cyan-100'
                      : 'bg-[#0e1420] border-slate-800 text-slate-400'
                  }`}
                >
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      axiomsAttuned ? 'text-[#fde047]' : 'text-slate-500'
                    }`}
                  />
                  <span>
                    {axiomsAttuned ? copy.synthesisAttuned : copy.synthesisUnaligned}
                  </span>
                </div>

                {/* Three Monumental Vaulted Exit Archways */}
                <div className="space-y-3 pt-1">
                  <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    {copy.archwaysHeading}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {/* West Archway (Detour) */}
                    <button
                      type="button"
                      onClick={() => handleEnterArchway('west')}
                      className="rounded-xl bg-[#0e131d] hover:bg-[#141c2b] border border-slate-700/90 hover:border-slate-500 p-4 text-center space-y-3 transition-all cursor-pointer"
                    >
                      <div className="flex justify-center">
                        <BrainDoorCrest harmonic={false} className="w-12 h-12" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-display text-sm font-bold text-slate-200">
                          {copy.archWestTitle}
                        </p>
                        <p className="text-[11px] text-slate-400">{copy.archWestSub}</p>
                      </div>
                      <p className="text-xs font-semibold text-slate-300">{copy.enterArchCta} →</p>
                    </button>

                    {/* Central Electric-Cobalt Synapse-Crown Archway (True Exit when Attuned) */}
                    <button
                      type="button"
                      onClick={() => handleEnterArchway('center')}
                      disabled={minting}
                      className={`rounded-xl p-4 text-center space-y-3 transition-all cursor-pointer border ${
                        axiomsAttuned
                          ? 'bg-gradient-to-b from-cyan-900/60 via-[#0d2236] to-[#0a1624] border-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.28)] hover:-translate-y-0.5'
                          : 'bg-[#0e1522] hover:bg-[#131d2f] border-cyan-900/70 hover:border-cyan-700'
                      }`}
                    >
                      <div className="flex justify-center">
                        <BrainDoorCrest harmonic className="w-14 h-14" />
                      </div>
                      <div className="space-y-1">
                        <p
                          className={`font-display text-sm font-bold ${
                            axiomsAttuned ? 'text-cyan-100' : 'text-cyan-200/80'
                          }`}
                        >
                          {copy.archCenterTitle}
                        </p>
                        <p
                          className={`text-[11px] ${
                            axiomsAttuned ? 'text-[#fde047]' : 'text-slate-400'
                          }`}
                        >
                          {axiomsAttuned
                            ? copy.archCenterSubAttuned
                            : copy.archCenterSubUnaligned}
                        </p>
                      </div>
                      <p
                        className={`text-xs font-semibold ${
                          axiomsAttuned ? 'text-cyan-200' : 'text-slate-300'
                        }`}
                      >
                        {copy.enterArchCta} →
                      </p>
                    </button>

                    {/* East Archway (Detour) */}
                    <button
                      type="button"
                      onClick={() => handleEnterArchway('east')}
                      className="rounded-xl bg-[#0e131d] hover:bg-[#141c2b] border border-slate-700/90 hover:border-slate-500 p-4 text-center space-y-3 transition-all cursor-pointer"
                    >
                      <div className="flex justify-center">
                        <BrainDoorCrest harmonic={false} className="w-12 h-12" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-display text-sm font-bold text-slate-200">
                          {copy.archEastTitle}
                        </p>
                        <p className="text-[11px] text-slate-400">{copy.archEastSub}</p>
                      </div>
                      <p className="text-xs font-semibold text-slate-300">{copy.enterArchCta} →</p>
                    </button>
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      )}

      {/* Inspectable Socratic Stone Tablet Modal */}
      {tabletOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={copy.tabletHeading}
          onClick={() => setTabletOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#0d1522] border border-cyan-600/70 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#080e18] border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-[#e5c158] shrink-0" />
                <h3 className="font-display text-base font-bold text-cyan-100 truncate">
                  {copy.tabletHeading}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTabletOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                aria-label={copy.tabletClose}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs font-mono text-cyan-300">{copy.tabletKicker}</p>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-serif italic">
                &ldquo;{copy.tabletQuote}&rdquo;
              </p>
              <p className="text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
                {copy.tabletFooter}
              </p>
            </div>
            <div className="px-5 py-3 bg-[#080e18] border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setTabletOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-300 hover:bg-cyan-200 rounded-lg cursor-pointer"
              >
                {copy.tabletClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
