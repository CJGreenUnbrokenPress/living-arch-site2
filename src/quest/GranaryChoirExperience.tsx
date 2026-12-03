/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Layer 2 Chamber ("The Brass Weathervane Barnyard Choir — Clockwork Granary Parlour")
 * Sits behind Layer 1 Heart Chamber III, Hand Chamber III, and Brain Chamber III
 * BEFORE opening the final Shard Reliquary (HRT3 / HND3 / BRN3).
 *
 * Features:
 * - Retina-sharp 1920s Kintsugi-brass & carved-oak subterranean granary theater
 * - Smooth breathing Kintsugi seams (<0.65 Hz, WCAG 2.3.1 safe, zero strobes, honors Calm Lights & Mute)
 * - Chromebook-safe rAF canvas loop & Web Audio cleanup on room switch / unmount
 * - Full EN | ES bilingual UI, inscriptions, animal calls, song-board, and detour hints
 * - Four Mechanical Farm Automaton Stalls (Bull 1-bar, Goat 2-bar, Piglet 3-bar, Rooster 4-bar)
 *   + Decoy Rusty Tin Crow Perch (must be toggled to SILENCED)
 * - Brand Easter Eggs: Engraved "Cold Iron Road" granary beam + clickable brass Rubber Duck on hay scale
 * - Braided Granary Bell-Rope + Overhead Brass Song-Board (100% playable with or without sound)
 * - Win: 4-part barnyard harmony, Kintsugi Granary Portcullis lift, SHA-256 Shard minting (preserving existing shards)
 * - Recovery: Two-Door Granary Shutter Detour (Warm Engine-Colored Archway with Song-Board hint vs. Cold Slate Archway)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Moon,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  SANCTUM_ENGINE_TOKENS,
  SanctumDecoyIcon,
  SanctumEngineIcon,
  SanctumShardBadge,
} from '../components/SanctumEmblems';
import { BarnyardAnimalId, granaryChoirSoundscape } from './granaryChoirSoundscape';
import {
  QuestLang,
  SANCTUM_BRIDGE_URL,
  SubArchQuestState,
  WorldEngineId,
  mintBrainShardIII,
  mintHandShardIII,
  mintHeartShardIII,
} from './questConfig';

type GranarySubView = 'PARLOUR' | 'SHUTTER_DETOUR' | 'HAY_CHUTE' | 'PORTCULLIS_OPEN';
type DetourReason = 'crow_unmuted' | 'wrong_order' | 'incomplete';

export interface GranaryChoirExperienceProps {
  activeEngine: WorldEngineId;
  questState: SubArchQuestState;
  onSetLang: (lang: QuestLang) => void;
  onToggleCalmLights: () => void;
  onPersistState: (updater: (prev: SubArchQuestState) => SubArchQuestState) => void;
  onMintComplete: (engine: WorldEngineId) => void;
  onBackToLayer1: () => void;
  onBackToBoiler: () => void;
  onReturnToGame: () => void;
}

const TARGET_PATTERNS: Record<WorldEngineId, readonly BarnyardAnimalId[]> = {
  heart: ['bull', 'goat', 'piglet', 'rooster'],
  hand: ['goat', 'bull', 'rooster', 'piglet'],
  brain: ['rooster', 'piglet', 'bull', 'goat'],
};

const ANIMAL_BAR_COUNT: Record<BarnyardAnimalId, number> = {
  bull: 1,
  goat: 2,
  piglet: 3,
  rooster: 4,
};

const ANIMAL_ORDER: readonly BarnyardAnimalId[] = ['bull', 'goat', 'piglet', 'rooster'];

interface AnimalCopy {
  name: string;
  voiceRange: string;
  callTag: string;
  barsLabel: string;
}

interface GranaryCopy {
  title: string;
  subtitle: string;
  layerTag: string;
  backToLayer1: string;
  backToBoiler: string;
  returnToGame: string;
  calmLightsOn: string;
  calmLightsOff: string;
  muteOn: string;
  muteOff: string;
  beamInscription: string;
  beamCaption: string;
  duckTitle: string;
  duckSubtitle: string;
  duckQuips: readonly string[];
  songBoardTitle: string;
  songBoardEmptyHint: string;
  songBoardReadyHint: string;
  bellRopeBtn: string;
  bellRopePlaying: string;
  relistenBtn: string;
  bellRopeCaption: string;
  crowTitle: string;
  crowSubtitle: string;
  crowSquawkTag: string;
  crowSilencedTag: string;
  crowMuteBtn: string;
  crowUnmuteBtn: string;
  crowRuleHint: string;
  sequenceHeading: string;
  clearSequenceBtn: string;
  ringChordBtn: string;
  ringingChordBtn: string;
  slotEmpty: string;
  portcullisBadge: string;
  portcullisTitle: string;
  portcullisSubtitle: string;
  shardCodeLabel: string;
  copyShardBtn: string;
  copiedShardBtn: string;
  openReliquaryBtn: string;
  sanctumBridgeBtn: string;
  replayGranaryBtn: string;
  detourBadge: string;
  detourTitle: string;
  detourSubtitle: string;
  detourReasonCrow: string;
  detourReasonOrder: string;
  detourReasonIncomplete: string;
  detourChooseHeading: string;
  detourWarmTitle: string;
  detourWarmSub: string;
  detourWarmHintPrefix: string;
  detourColdTitle: string;
  detourColdSub: string;
  detourColdDesc: string;
  hayChuteTitle: string;
  hayChuteSub: string;
  hayChuteBody: string;
  hayChuteReturnBtn: string;
  pinnedHintTitle: string;
  enginePathNames: Record<WorldEngineId, string>;
  shardTitles: Record<WorldEngineId, string>;
  animals: Record<BarnyardAnimalId, AnimalCopy>;
}

const GRANARY_COPY: Record<QuestLang, GranaryCopy> = {
  en: {
    title: 'THE BRASS WEATHERVANE BARNYARD CHOIR',
    subtitle: 'Layer 2 · Clockwork Granary Parlour · Beneath The Living Arch',
    layerTag: 'Layer 2 Granary Threshold',
    backToLayer1: 'Layer 1 Chamber',
    backToBoiler: 'Sub-Arch Boiler',
    returnToGame: 'PLAY NOW / Game',
    calmLightsOn: 'Calm Lights: On',
    calmLightsOff: 'Calm Lights',
    muteOn: 'Muted',
    muteOff: 'Audio On',
    beamInscription: 'Cold Iron Road — Even Warhorses Eat Oats Before Kings Eat Gold',
    beamCaption: 'Carved Oak Granary Lintel · Unbroken Press',
    duckTitle: 'Brass Rubber Duck on the Hay Scale',
    duckSubtitle: 'Weighs exactly 1 Honest Mark of brass',
    duckQuips: [
      'Squeak! Flip the crooked Rusty Tin Crow to SILENCED first—that cracked gear ruins every harvest chord!',
      'Squeak! Even with sound muted, watch the overhead Brass Song-Board: 1 bar = Bull, 2 = Goat, 3 = Piglet, 4 = Rooster.',
      'Squeak! Along the Cold Iron Road, warm grain feeds the crews long before any king counts his vault.',
    ],
    songBoardTitle: 'Overhead Brass Song-Board (1–2–3–4 Call Pattern)',
    songBoardEmptyHint:
      'Pull the braided Granary Bell-Rope on the left to light up the 4-bar call pattern (works with or without sound).',
    songBoardReadyHint:
      'Pattern illuminated! Silence the Rusty Tin Crow, tap the 4 animal stalls in matching 1–2–3–4 order, then pull Ring the Harvest Chord.',
    bellRopeBtn: 'Pull Granary Bell-Rope',
    bellRopePlaying: 'Choir Calling...',
    relistenBtn: 'Re-Listen Bell Rope',
    bellRopeCaption: 'Lights up pitch bars & bilingual calls',
    crowTitle: 'Rusty Tin Crow (Decoy Perch)',
    crowSubtitle: 'Carries a cracked off-key gear',
    crowSquawkTag: 'KRAWK! Off-key!',
    crowSilencedTag: 'SILENCED · Hood Latched',
    crowMuteBtn: 'MUTE PERCH',
    crowUnmuteBtn: 'UNLATCH PERCH',
    crowRuleHint: 'Flip to SILENCED before ringing the Harvest Chord.',
    sequenceHeading: 'Your 1–2–3–4 Stall Order',
    clearSequenceBtn: 'Clear Order',
    ringChordBtn: 'RING THE HARVEST CHORD',
    ringingChordBtn: 'Raising Portcullis...',
    slotEmpty: 'Tap stall',
    portcullisBadge: 'KINTSUGI GRANARY PORTCULLIS RAISED',
    portcullisTitle: 'Four-Part Barnyard Harmony Locked!',
    portcullisSubtitle:
      'The brass weathervane spins true, the oak portcullis lifts, and your cryptographic World-Engine Shard III is sealed.',
    shardCodeLabel: 'Sealed SHA-256 Shard III (Saved Locally)',
    copyShardBtn: 'Copy Shard Code',
    copiedShardBtn: 'Shard Copied!',
    openReliquaryBtn: 'Open Full Shard Reliquary',
    sanctumBridgeBtn: 'Carry Shard to Master Sanctum (unbrokenpress.com)',
    replayGranaryBtn: 'Replay Granary Choir',
    detourBadge: 'Two-Door Granary Shutter Detour',
    detourTitle: 'Granary Shutter Recovery Passage',
    detourSubtitle:
      'An off-key chord dropped the wooden granary louvers! Choose the warm Engine-colored archway to return with your song-board clue.',
    detourReasonCrow:
      'The Rusty Tin Crow squawked flat static right over the harvest chord! Flip its perch to SILENCED before ringing.',
    detourReasonOrder:
      'The four mechanical farm stalls sang out of order! Match the exact 1–2–3–4 brass pitch-bar sequence on the Overhead Song-Board.',
    detourReasonIncomplete:
      'Only part of the 4-animal choir was latched! Select all four stalls in exact 1–2–3–4 order before pulling the Harvest Chord.',
    detourChooseHeading: 'Two Granary Exit Doors — Follow Warm Engine Color & Crest',
    detourWarmTitle: 'Warm Harmonic Engine Archway',
    detourWarmSub: 'Safe Return to the Clockwork Granary Parlour',
    detourWarmHintPrefix: 'Song-Board Hint:',
    detourColdTitle: 'Cold Discordant Slate Archway',
    detourColdSub: 'Inverted Tin-Crow Crest · Outer Hay-Chute Loop',
    detourColdDesc: 'Cold slate ironwork rattling with cracked gears. Loops toward the dusty hay chute.',
    hayChuteTitle: 'Dusty Granary Hay-Chute Alcove',
    hayChuteSub: 'Outer Mill Crossroad · Labyrinth Loop',
    hayChuteBody:
      'Chaff drifts across an unlit mill chute. The cold slate crest circles the granary perimeter—step back to the Shutter Detour and trust the warm Engine-colored archway.',
    hayChuteReturnBtn: 'Return to Granary Shutter Detour',
    pinnedHintTitle: 'Granary Song-Board Clue',
    enginePathNames: {
      heart: 'Engine I · Heart Path (Crimson)',
      hand: 'Engine II · Hand Path (Forged Amber)',
      brain: 'Engine III · Brain Path (Electric Cobalt)',
    },
    shardTitles: {
      heart: 'Heart Shard III (HRT3)',
      hand: 'Hand Shard III (HND3)',
      brain: 'Brain Shard III (BRN3)',
    },
    animals: {
      bull: {
        name: 'Bronze Pasture Bull',
        voiceRange: 'Deep Bass',
        callTag: 'MOO!',
        barsLabel: '1 Brass Pitch Bar',
      },
      goat: {
        name: 'Iron Mountain Goat',
        voiceRange: 'Warm Baritone',
        callTag: 'MAA!',
        barsLabel: '2 Brass Pitch Bars',
      },
      piglet: {
        name: 'Copper Truffle Piglet',
        voiceRange: 'Snappy Alto',
        callTag: 'OINK!',
        barsLabel: '3 Brass Pitch Bars',
      },
      rooster: {
        name: 'Gilded Weathervane Rooster',
        voiceRange: 'Bright Treble',
        callTag: 'COCK-A-DOODLE-DOO!',
        barsLabel: '4 Brass Pitch Bars',
      },
    },
  },
  es: {
    title: 'EL CORO DEL GRANERO DE BRONCE',
    subtitle: 'Capa 2 · Salón Mecánico de la Veleta · Bajo El Arco Viviente',
    layerTag: 'Umbral del Granero · Capa 2',
    backToLayer1: 'Cámara Capa 1',
    backToBoiler: 'Calderas Sub-Arco',
    returnToGame: 'JUGAR AHORA',
    calmLightsOn: 'Luces Suaves: Sí',
    calmLightsOff: 'Luces Suaves',
    muteOn: 'Silenciado',
    muteOff: 'Audio Activo',
    beamInscription:
      'Camino del Hierro Frío — Hasta los Caballos de Guerra Comen Avena Antes que los Reyes Coman Oro',
    beamCaption: 'Viga Tallada de Roble · Unbroken Press',
    duckTitle: 'Pato de Latón en la Báscula de Heno',
    duckSubtitle: 'Pesa exactamente 1 Marca Honesta de latón',
    duckQuips: [
      '¡Cuac! Silencia primero al Cuervo de Hojalata Oxidada: su engranaje roto desafina todo el acorde de cosecha.',
      '¡Cuac! Aunque silencies el audio, lee el Tablero de Latón: 1 barra = Toro, 2 = Cabra, 3 = Lechón, 4 = Gallo.',
      '¡Cuac! En el Camino del Hierro Frío, la avena tibia sostiene a la cuadrilla antes de que un rey cuente su oro.',
    ],
    songBoardTitle: 'Tablero Superior de Latón (Patrón 1–2–3–4)',
    songBoardEmptyHint:
      'Tira de la Cuerda de Campana trenzada a la izquierda para iluminar el patrón de 4 llamadas (funciona con o sin sonido).',
    songBoardReadyHint:
      '¡Patrón iluminado! Silencia el Cuervo de Hojalata, pulsa los 4 establos en orden 1–2–3–4 y tira de Tocar el Acorde.',
    bellRopeBtn: 'Tirar Cuerda de Campana',
    bellRopePlaying: 'Coro Llamando...',
    relistenBtn: 'Re-escuchar Cuerda',
    bellRopeCaption: 'Ilumina barras de tono y llamadas',
    crowTitle: 'Cuervo de Hojalata Oxidada (Percha Señuelo)',
    crowSubtitle: 'Lleva un engranaje agrietado',
    crowSquawkTag: '¡CRAC! ¡Desafinado!',
    crowSilencedTag: 'SILENCIADO · Capucha Cerrada',
    crowMuteBtn: 'SILENCIAR PERCHA',
    crowUnmuteBtn: 'ABRIR PERCHA',
    crowRuleHint: 'Cámbialo a SILENCIADO antes de tocar el Acorde.',
    sequenceHeading: 'Tu Orden de Establos 1–2–3–4',
    clearSequenceBtn: 'Limpiar Orden',
    ringChordBtn: 'TOCAR EL ACORDE',
    ringingChordBtn: 'Alzando Rastrillo...',
    slotEmpty: 'Elegir establo',
    portcullisBadge: 'RASTRILLO KINTSUGI DEL GRANERO ALZADO',
    portcullisTitle: '¡Armonía de Cuatro Voces Lograda!',
    portcullisSubtitle:
      'La veleta de latón gira en equilibrio, el rastrillo de roble se alza y tu Fragmento III SHA-256 queda sellado.',
    shardCodeLabel: 'Fragmento III SHA-256 Sellado (Guardado Localmente)',
    copyShardBtn: 'Copiar Código del Fragmento',
    copiedShardBtn: '¡Fragmento Copiado!',
    openReliquaryBtn: 'Abrir Relicario Completo',
    sanctumBridgeBtn: 'Llevar Fragmento al Sanctum Maestro (unbrokenpress.com)',
    replayGranaryBtn: 'Repetir Granero',
    detourBadge: 'Desvío de Dos Puertas del Granero',
    detourTitle: 'Pasaje de Persianas del Granero',
    detourSubtitle:
      '¡Un acorde desafinado cerró las persianas de madera! Elige el arco cálido del color del Motor para volver con tu pista del tablero.',
    detourReasonCrow:
      '¡El Cuervo de Hojalata Oxidada graznó estática desafinada sobre el acorde! Silencia su percha antes de tocar.',
    detourReasonOrder:
      '¡Los cuatro establos mecánicos cantaron fuera de orden! Iguala la secuencia exacta 1–2–3–4 de barras de latón del Tablero Superior.',
    detourReasonIncomplete:
      '¡Solo se enganchó parte del coro! Selecciona los cuatro establos en orden exacto 1–2–3–4 antes de tocar el Acorde.',
    detourChooseHeading: 'Dos Puertas del Granero — Lee Color y Emblema',
    detourWarmTitle: 'Arco Cálido Armónico del Motor',
    detourWarmSub: 'Regreso Seguro al Salón del Granero de Bronce',
    detourWarmHintPrefix: 'Pista del Tablero:',
    detourColdTitle: 'Arco Frío de Pizarra Discordante',
    detourColdSub: 'Emblema Invertido · Bucle del Conducto de Heno',
    detourColdDesc: 'Herraje frío de pizarra con engranajes rotos. Conduce al conducto polvoriento de heno.',
    hayChuteTitle: 'Nicho del Conducto de Heno',
    hayChuteSub: 'Cruce Exterior del Molino · Bucle del Laberinto',
    hayChuteBody:
      'La paja flota en un conducto sin luz. El emblema frío de pizarra rodea el granero: regresa al Desvío de Persianas y confía en el arco cálido del Motor.',
    hayChuteReturnBtn: 'Volver al Desvío de Persianas',
    pinnedHintTitle: 'Pista del Tablero del Granero',
    enginePathNames: {
      heart: 'Motor I · Senda del Corazón (Carmesí)',
      hand: 'Motor II · Senda de la Mano (Ámbar Forjado)',
      brain: 'Motor III · Senda del Cerebro (Cobalto Eléctrico)',
    },
    shardTitles: {
      heart: 'Fragmento del Corazón III (HRT3)',
      hand: 'Fragmento de la Mano III (HND3)',
      brain: 'Fragmento del Cerebro III (BRN3)',
    },
    animals: {
      bull: {
        name: 'Toro de Pastura de Bronce',
        voiceRange: 'Bajo Profundo',
        callTag: '¡MUU!',
        barsLabel: '1 Barra de Latón',
      },
      goat: {
        name: 'Cabra Montés de Hierro',
        voiceRange: 'Barítono Cálido',
        callTag: '¡MEE!',
        barsLabel: '2 Barras de Latón',
      },
      piglet: {
        name: 'Lechón Trufero de Cobre',
        voiceRange: 'Alto Vivo',
        callTag: '¡OINK!',
        barsLabel: '3 Barras de Latón',
      },
      rooster: {
        name: 'Gallo Dorado de Veleta',
        voiceRange: 'Agudo Brillante',
        callTag: '¡QUIQUIRIQUÍ!',
        barsLabel: '4 Barras de Latón',
      },
    },
  },
};

/**
 * Retina-sharp 1920s Clockwork Brass Weathervane & Granary Dust Motes Canvas
 * Cleanly cancels requestAnimationFrame when inactive, Calm Lights is on, or unmounted.
 */
const GranaryWeathervaneCanvas: React.FC<{
  active: boolean;
  calmLights: boolean;
  engineColor: string;
  playingStep: number | null;
}> = ({ active, calmLights, engineColor, playingStep }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingStepRef = useRef<number | null>(playingStep);
  playingStepRef.current = playingStep;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 460;
    const height = 104;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const motes = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 73) % width),
      y: ((i * 37) % height),
      r: 0.9 + (i % 3) * 0.55,
      vx: 0.12 + (i % 4) * 0.05,
      vy: -0.06 - (i % 3) * 0.03,
      phase: i * 0.9,
    }));

    let rafId = 0;

    const drawFrame = (ts: number) => {
      const t = calmLights ? 0 : ts / 1000;
      ctx.clearRect(0, 0, width, height);

      // Warm subterranean oak & obsidian vignette
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#14100d');
      bg.addColorStop(0.55, '#1d1610');
      bg.addColorStop(1, '#110d0a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Carved stone arches & gentle Kintsugi hairline seam (<0.6 Hz breathing)
      const seamAlpha = calmLights ? 0.42 : 0.28 + Math.sin(t * Math.PI * 1.1) * 0.16;
      ctx.strokeStyle = `rgba(229, 193, 88, ${seamAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.lineTo(86, 62);
      ctx.lineTo(148, 70);
      ctx.lineTo(230, 56);
      ctx.lineTo(318, 68);
      ctx.lineTo(385, 58);
      ctx.lineTo(width, 69);
      ctx.stroke();

      // Rotating 1920s Clockwork Brass Gears flanking the central Weathervane
      const drawGear = (cx: number, cy: number, radius: number, teeth: number, speed: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * speed);
        ctx.strokeStyle = 'rgba(217, 164, 48, 0.52)';
        ctx.fillStyle = 'rgba(180, 120, 32, 0.16)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const ang = (i * Math.PI) / teeth;
          const r = i % 2 === 0 ? radius : radius - 4.5;
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
        ctx.strokeStyle = engineColor;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      };

      drawGear(72, 52, 24, 10, 0.35);
      drawGear(388, 52, 24, 10, -0.35);
      drawGear(114, 68, 13, 8, -0.58);
      drawGear(346, 68, 13, 8, 0.58);

      // Central Gilded Weathervane Arrow oscillating smoothly (~0.45 Hz)
      const sway = calmLights
        ? 0
        : Math.sin(t * 2.4) * 0.08 + (playingStepRef.current !== null ? 0.14 : 0);
      ctx.save();
      ctx.translate(width / 2, 52);

      // Vertical brass post & compass arms (N / S / E / W)
      ctx.strokeStyle = '#d9a430';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 38);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(229, 193, 88, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-42, 16);
      ctx.lineTo(42, 16);
      ctx.stroke();

      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText('W', -49, 19);
      ctx.fillText('E', 49, 19);

      // Tilting weathervane pointer
      ctx.rotate(sway);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-66, -10);
      ctx.lineTo(66, -10);
      ctx.stroke();

      // Arrowhead (right)
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(76, -10);
      ctx.lineTo(60, -17);
      ctx.lineTo(63, -10);
      ctx.lineTo(60, -3);
      ctx.closePath();
      ctx.fill();

      // Ornate feather tail (left)
      ctx.fillStyle = engineColor;
      ctx.beginPath();
      ctx.moveTo(-66, -10);
      ctx.lineTo(-82, -19);
      ctx.lineTo(-76, -10);
      ctx.lineTo(-82, -1);
      ctx.closePath();
      ctx.fill();

      // Tiny gilded rooster silhouette atop the weathervane bar
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -21, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7, -28, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11, -29);
      ctx.lineTo(15, -27.5);
      ctx.lineTo(11, -26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Soft golden grain dust motes drifting across the loft
      for (const m of motes) {
        if (!calmLights) {
          m.x = (m.x + m.vx + width) % width;
          m.y = (m.y + m.vy + height) % height;
        }
        const alpha = calmLights ? 0.25 : 0.18 + Math.sin(t * 1.4 + m.phase) * 0.14;
        ctx.fillStyle = `rgba(253, 224, 71, ${Math.max(0.08, alpha).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (active && !calmLights) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (active && !calmLights) {
      rafId = window.requestAnimationFrame(drawFrame);
    } else {
      drawFrame(0);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, calmLights, engineColor]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[104px] rounded-xl border border-amber-800/60 block"
      aria-hidden="true"
    />
  );
};

/**
 * Custom Retina-crisp SVG Clockwork Mechanical Farm Automaton Sculptures
 */
const FarmAutomatonSvg: React.FC<{
  animal: BarnyardAnimalId;
  active: boolean;
}> = ({ animal, active }) => {
  const glow = active ? 'drop-shadow(0 0 8px rgba(251,191,36,0.7))' : undefined;

  if (animal === 'bull') {
    return (
      <svg viewBox="0 0 88 76" className="w-20 h-[68px]" style={{ filter: glow }} aria-hidden="true">
        {/* Bronze Pasture Bull with riveted brass horns & shoulder gear */}
        <path
          d="M16 18 C12 9, 22 6, 30 16 M72 18 C76 9, 66 6, 58 16"
          stroke="#fde047"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="20" y="20" width="48" height="36" rx="12" fill="#7c4a21" stroke="#d97706" strokeWidth="2.2" />
        <path d="M26 24 L62 24 L56 49 L32 49 Z" fill="#9a5c28" stroke="#f59e0b" strokeWidth="1.4" />
        {/* Brass nose ring */}
        <ellipse cx="44" cy="48" rx="13" ry="8" fill="#5c3314" stroke="#d97706" strokeWidth="1.6" />
        <circle cx="44" cy="54" r="5" fill="none" stroke="#fde047" strokeWidth="2.2" />
        {/* Eyes & rivets */}
        <circle cx="34" cy="34" r="3" fill="#fef08a" />
        <circle cx="54" cy="34" r="3" fill="#fef08a" />
        <circle cx="34" cy="34" r="1.2" fill="#1c1917" />
        <circle cx="54" cy="34" r="1.2" fill="#1c1917" />
        {/* Kintsugi seam */}
        <path d="M44 20 L42 29 L46 37" stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.85" />
      </svg>
    );
  }

  if (animal === 'goat') {
    return (
      <svg viewBox="0 0 88 76" className="w-20 h-[68px]" style={{ filter: glow }} aria-hidden="true">
        {/* Iron Mountain Goat with swept ridged iron horns & brass beard */}
        <path
          d="M32 20 C24 6, 15 10, 14 22 M56 20 C64 6, 73 10, 74 22"
          stroke="#cbd5e1"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M27 22 L61 22 L54 53 L44 61 L34 53 Z"
          fill="#475569"
          stroke="#e5c158"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Brass bell & goatee */}
        <path d="M40 58 L44 69 L48 58 Z" fill="#e5c158" />
        <circle cx="36" cy="35" r="3.2" fill="#fde68a" />
        <circle cx="52" cy="35" r="3.2" fill="#fde68a" />
        <rect x="34.5" y="34.2" width="3" height="1.5" fill="#0f172a" />
        <rect x="50.5" y="34.2" width="3" height="1.5" fill="#0f172a" />
        <path d="M27 27 L17 31 L25 36 Z M61 27 L71 31 L63 36 Z" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.2" />
      </svg>
    );
  }

  if (animal === 'piglet') {
    return (
      <svg viewBox="0 0 88 76" className="w-20 h-[68px]" style={{ filter: glow }} aria-hidden="true">
        {/* Copper Truffle Piglet with springy brass ears & riveted snout */}
        <path d="M24 26 L18 12 L34 19 Z M64 26 L70 12 L54 19 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="44" cy="40" r="22" fill="#c25e32" stroke="#f59e0b" strokeWidth="2.2" />
        {/* Riveted Copper Snout */}
        <ellipse cx="44" cy="45" rx="11.5" ry="7.8" fill="#ea8c63" stroke="#fde047" strokeWidth="1.8" />
        <circle cx="40" cy="45" r="2.2" fill="#3f1d0b" />
        <circle cx="48" cy="45" r="2.2" fill="#3f1d0b" />
        {/* Bright brass eyes */}
        <circle cx="35" cy="33" r="2.8" fill="#fef3c7" />
        <circle cx="53" cy="33" r="2.8" fill="#fef3c7" />
        <circle cx="35" cy="33" r="1.2" fill="#1c1917" />
        <circle cx="53" cy="33" r="1.2" fill="#1c1917" />
        {/* Tiny clockwork windup key on crown */}
        <path d="M44 18 V10 M39 10 H49" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // Gilded Weathervane Rooster
  return (
    <svg viewBox="0 0 88 76" className="w-20 h-[68px]" style={{ filter: glow }} aria-hidden="true">
      {/* Crimson-enamel comb */}
      <path
        d="M32 22 C31 12, 39 11, 41 18 C43 10, 52 10, 52 19 C56 14, 62 17, 58 25 Z"
        fill="#e11d48"
        stroke="#fda4af"
        strokeWidth="1.4"
      />
      {/* Gilded Rooster Head & Plumed Collar */}
      <circle cx="44" cy="38" r="18" fill="#d97706" stroke="#fde047" strokeWidth="2.2" />
      <path d="M27 49 L35 61 L44 54 L53 61 L61 49" fill="#b45309" stroke="#fde047" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Sharp brass beak */}
      <polygon points="60,36 74,40 60,44" fill="#fde047" stroke="#92400e" strokeWidth="1.3" />
      {/* Wattle */}
      <ellipse cx="56" cy="48" rx="4" ry="5.5" fill="#e11d48" />
      {/* Eye */}
      <circle cx="49" cy="35" r="3" fill="#fffbeb" />
      <circle cx="50" cy="35" r="1.4" fill="#1c1917" />
      {/* Clockwork wing rivet */}
      <circle cx="35" cy="40" r="4.5" fill="none" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
};

/**
 * Vertical Brass Pitch Bars (1, 2, 3, or 4 bars) for Audio-Free Visual Accessibility
 */
const BrassPitchBars: React.FC<{
  count: number;
  lit?: boolean;
  compact?: boolean;
}> = ({ count, lit = false, compact = false }) => (
  <div
    className={`inline-flex items-end ${compact ? 'gap-1 h-5' : 'gap-1.5 h-7'}`}
    aria-hidden="true"
  >
    {[1, 2, 3, 4].map((idx) => {
      const filled = idx <= count;
      const heights = compact
        ? ['h-2', 'h-3', 'h-4', 'h-5']
        : ['h-2.5', 'h-4', 'h-5', 'h-7'];
      return (
        <span
          key={idx}
          className={`w-2 rounded-t-sm transition-colors ${heights[idx - 1]} ${
            filled
              ? lit
                ? 'bg-[#fde047] shadow-[0_0_8px_rgba(253,224,71,0.85)]'
                : 'bg-[#d9a430]'
              : 'bg-stone-800/80'
          }`}
        />
      );
    })}
  </div>
);

export const GranaryChoirExperience: React.FC<GranaryChoirExperienceProps> = ({
  activeEngine,
  questState,
  onSetLang,
  onToggleCalmLights,
  onPersistState,
  onMintComplete,
  onBackToLayer1,
  onBackToBoiler,
  onReturnToGame,
}) => {
  const copy = GRANARY_COPY[questState.lang];
  const engineToken = SANCTUM_ENGINE_TOKENS[activeEngine];
  const targetPattern = TARGET_PATTERNS[activeEngine];

  const [subView, setSubView] = useState<GranarySubView>('PARLOUR');
  const [muted, setMuted] = useState<boolean>(false);
  const [crowSilenced, setCrowSilenced] = useState<boolean>(false);
  const [crowSquawking, setCrowSquawking] = useState<boolean>(false);
  const [patternRevealed, setPatternRevealed] = useState<boolean>(false);
  const [demoStepIdx, setDemoStepIdx] = useState<number | null>(null);
  const [activeCallAnimal, setActiveCallAnimal] = useState<BarnyardAnimalId | null>(null);
  const [playerSequence, setPlayerSequence] = useState<BarnyardAnimalId[]>([]);
  const [bellPullAnim, setBellPullAnim] = useState<boolean>(false);
  const [duckBob, setDuckBob] = useState<boolean>(false);
  const [duckNote, setDuckNote] = useState<string | null>(null);
  const [duckIdx, setDuckIdx] = useState<number>(0);
  const [detourReason, setDetourReason] = useState<DetourReason>('wrong_order');
  const [pinnedHint, setPinnedHint] = useState<string | null>(null);
  const [minting, setMinting] = useState<boolean>(false);
  const [portcullisRaised, setPortcullisRaised] = useState<boolean>(false);
  const [copiedShard, setCopiedShard] = useState<boolean>(false);

  const callHighlightTimerRef = useRef<number | null>(null);
  const crowSquawkTimerRef = useRef<number | null>(null);

  const existingShard =
    activeEngine === 'heart'
      ? questState.heartShard
      : activeEngine === 'hand'
        ? questState.handShard
        : questState.brainShard;

  const [sealedShardCode, setSealedShardCode] = useState<string | null>(existingShard);

  useEffect(() => {
    if (existingShard) {
      setSealedShardCode(existingShard);
    }
  }, [existingShard]);

  // Cleanly tear down Web Audio & timers on unmount
  useEffect(() => {
    return () => {
      granaryChoirSoundscape.stopAll();
      if (callHighlightTimerRef.current !== null) {
        window.clearTimeout(callHighlightTimerRef.current);
      }
      if (crowSquawkTimerRef.current !== null) {
        window.clearTimeout(crowSquawkTimerRef.current);
      }
    };
  }, []);

  // Cancel any scheduled demo playback cleanly whenever switching sub-views
  useEffect(() => {
    if (subView !== 'PARLOUR') {
      granaryChoirSoundscape.clearScheduledCalls();
      granaryChoirSoundscape.stopAmbient();
      setDemoStepIdx(null);
      setActiveCallAnimal(null);
    }
  }, [subView]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    granaryChoirSoundscape.setMuted(nextMuted);
  };

  const handlePullBellRope = useCallback(() => {
    if (demoStepIdx !== null) return;
    setBellPullAnim(true);
    window.setTimeout(() => setBellPullAnim(false), 260);
    setPatternRevealed(true);

    if (!muted && !granaryChoirSoundscape.isAmbientRunning()) {
      granaryChoirSoundscape.startAmbient();
    }

    granaryChoirSoundscape.schedulePatternDemo(
      targetPattern,
      (stepIdx, animal) => {
        setDemoStepIdx(stepIdx);
        setActiveCallAnimal(animal);
      },
      () => {
        setDemoStepIdx(null);
        setActiveCallAnimal(null);
      }
    );
  }, [demoStepIdx, muted, targetPattern]);

  const handleToggleCrow = () => {
    const nextSilenced = !crowSilenced;
    setCrowSilenced(nextSilenced);
    granaryChoirSoundscape.playCrowLatchToggle(nextSilenced);
    if (!nextSilenced) {
      setCrowSquawking(true);
      granaryChoirSoundscape.playTinCrowSquawk();
      if (crowSquawkTimerRef.current !== null) {
        window.clearTimeout(crowSquawkTimerRef.current);
      }
      crowSquawkTimerRef.current = window.setTimeout(() => setCrowSquawking(false), 650);
    } else {
      setCrowSquawking(false);
    }
  };

  const handleClickCrowPerch = () => {
    if (crowSilenced) {
      handleToggleCrow();
      return;
    }
    setCrowSquawking(true);
    granaryChoirSoundscape.playTinCrowSquawk();
    if (crowSquawkTimerRef.current !== null) {
      window.clearTimeout(crowSquawkTimerRef.current);
    }
    crowSquawkTimerRef.current = window.setTimeout(() => setCrowSquawking(false), 650);
  };

  const handleSelectAnimalStall = (animal: BarnyardAnimalId) => {
    if (minting) return;

    setActiveCallAnimal(animal);
    granaryChoirSoundscape.playAnimalCall(animal);
    if (callHighlightTimerRef.current !== null) {
      window.clearTimeout(callHighlightTimerRef.current);
    }
    callHighlightTimerRef.current = window.setTimeout(() => {
      setActiveCallAnimal((cur) => (cur === animal ? null : cur));
    }, 520);

    setPlayerSequence((prev) => {
      const existingIdx = prev.indexOf(animal);
      if (existingIdx !== -1) {
        // Clicking an already-selected stall removes it so player can reorder cleanly
        return prev.filter((item) => item !== animal);
      }
      if (prev.length >= 4) return prev;
      return [...prev, animal];
    });
  };

  const handleClickDuck = () => {
    granaryChoirSoundscape.playDuckSqueak();
    setDuckBob(true);
    window.setTimeout(() => setDuckBob(false), 260);
    setDuckNote(copy.duckQuips[duckIdx % copy.duckQuips.length]);
    setDuckIdx((i) => i + 1);
  };

  const handleRingHarvestChord = async () => {
    if (minting) return;

    if (!crowSilenced) {
      setCrowSquawking(true);
      granaryChoirSoundscape.playDiscordantShutter();
      setDetourReason('crow_unmuted');
      setSubView('SHUTTER_DETOUR');
      return;
    }

    if (playerSequence.length < 4) {
      granaryChoirSoundscape.playDiscordantShutter();
      setDetourReason('incomplete');
      setSubView('SHUTTER_DETOUR');
      return;
    }

    const matches = targetPattern.every((animal, idx) => playerSequence[idx] === animal);
    if (!matches) {
      granaryChoirSoundscape.playDiscordantShutter();
      setDetourReason('wrong_order');
      setSubView('SHUTTER_DETOUR');
      return;
    }

    // VICTORY! Play 4-part barnyard harmony, lift Kintsugi Portcullis, preserve or mint SHA-256 Shard
    setMinting(true);
    granaryChoirSoundscape.clearScheduledCalls();
    granaryChoirSoundscape.playHarvestChordVictory();

    try {
      let shardCode: string;
      if (activeEngine === 'heart') {
        shardCode = questState.heartShard ?? (await mintHeartShardIII());
        onPersistState((prev) => ({
          ...prev,
          hearthTended: true,
          heartShard: shardCode,
          unlockedEngines: { ...prev.unlockedEngines, heart: true },
        }));
      } else if (activeEngine === 'hand') {
        shardCode = questState.handShard ?? (await mintHandShardIII());
        onPersistState((prev) => ({
          ...prev,
          rivetsQuenched: true,
          handShard: shardCode,
          unlockedEngines: { ...prev.unlockedEngines, hand: true },
        }));
      } else {
        shardCode = questState.brainShard ?? (await mintBrainShardIII());
        onPersistState((prev) => ({
          ...prev,
          astrolabeAligned: true,
          brainShard: shardCode,
          unlockedEngines: { ...prev.unlockedEngines, brain: true },
        }));
      }

      setSealedShardCode(shardCode);
      setPortcullisRaised(true);
      setSubView('PORTCULLIS_OPEN');
    } finally {
      setMinting(false);
    }
  };

  const handleCopyShard = async () => {
    if (!sealedShardCode) return;
    try {
      await navigator.clipboard.writeText(sealedShardCode);
      setCopiedShard(true);
      window.setTimeout(() => setCopiedShard(false), 2200);
    } catch {
      setCopiedShard(false);
    }
  };

  const handleReplayGranary = () => {
    setPlayerSequence([]);
    setCrowSilenced(false);
    setPortcullisRaised(false);
    setPinnedHint(null);
    setSubView('PARLOUR');
  };

  const buildSongBoardHint = (): string => {
    const seqText = targetPattern
      .map((a, idx) => `${idx + 1}. ${copy.animals[a].callTag} (${ANIMAL_BAR_COUNT[a]})`)
      .join(' → ');
    if (detourReason === 'crow_unmuted') {
      return `${copy.detourReasonCrow} · ${seqText}`;
    }
    return `${seqText}`;
  };

  const handleWarmDetourReturn = () => {
    setPinnedHint(buildSongBoardHint());
    setPatternRevealed(true);
    setPlayerSequence([]);
    setSubView('PARLOUR');
  };

  const handleExitToLayer1 = () => {
    granaryChoirSoundscape.stopAll();
    onBackToLayer1();
  };

  const handleExitToBoiler = () => {
    granaryChoirSoundscape.stopAll();
    onBackToBoiler();
  };

  const handleFastPlayNow = () => {
    granaryChoirSoundscape.stopAll();
    onReturnToGame();
  };

  const accentHex =
    activeEngine === 'heart' ? '#FB7185' : activeEngine === 'hand' ? '#FBBF24' : '#22D3EE';

  const langSwitcher = (
    <div
      className="inline-flex items-center p-0.5 bg-[#12100e] border border-amber-900/70 rounded-lg shrink-0"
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
  );

  return (
    <div
      className={`fixed inset-0 z-[78] bg-[#0d0b09] text-slate-100 overflow-y-auto flex flex-col ${
        questState.calmLights ? 'quest-calm-lights' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      {/* Smooth Breathing Subterranean Granary Kintsugi Backdrop (<0.65 Hz, WCAG 2.3.1 safe) */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full z-0"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="granaryWarmth" cx="50%" cy="22%" r="68%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.2" />
            <stop offset="52%" stopColor="#1b140d" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#090807" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#granaryWarmth)" />
        {/* Timber & Stone Granary Archway Framing */}
        <path
          d="M110 900 V380 A610 610 0 0 1 1330 380 V900"
          fill="none"
          stroke="#2d241b"
          strokeWidth="3"
          strokeOpacity="0.7"
        />
        <g
          className="animate-kintsugi-breathe"
          fill="none"
          stroke="#e5c158"
          strokeLinecap="round"
        >
          <path d="M0 210 L170 250 L295 218 L430 284" strokeWidth="1.8" strokeOpacity="0.52" />
          <path d="M1440 205 L1265 248 L1135 215 L1005 280" strokeWidth="1.8" strokeOpacity="0.52" />
          <path d="M160 900 L240 740 L215 620 L310 530" strokeWidth="1.5" strokeOpacity="0.44" />
          <path d="M1280 900 L1200 740 L1225 620 L1130 530" strokeWidth="1.5" strokeOpacity="0.44" />
        </g>
      </svg>

      {/* Top Navigation Utility Header */}
      <header className="relative z-20 px-4 sm:px-6 py-3.5 bg-[#120f0c]/92 border-b border-amber-900/50 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleExitToLayer1}
            className="px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:text-white bg-[#1e1812] hover:bg-[#2a2118] border border-amber-900/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.backToLayer1}</span>
          </button>
          <SanctumEngineIcon engine={activeEngine} className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold text-amber-100 truncate">
              {copy.title}
            </h2>
            <p className="text-[11px] text-stone-400 truncate">
              {copy.enginePathNames[activeEngine]} · {copy.layerTag}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleCalmLights}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              questState.calmLights
                ? 'bg-amber-950/70 border-[#e5c158]/80 text-amber-200'
                : 'bg-[#1c1712] border-stone-700 text-stone-300 hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{questState.calmLights ? copy.calmLightsOn : copy.calmLightsOff}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
              muted
                ? 'bg-stone-900 border-stone-700 text-stone-400 hover:text-white'
                : 'bg-amber-950/55 border-amber-700/80 text-amber-200'
            }`}
            aria-pressed={muted}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 shrink-0" /> : <Volume2 className="w-3.5 h-3.5 shrink-0" />}
            <span>{muted ? copy.muteOn : copy.muteOff}</span>
          </button>

          {langSwitcher}

          <button
            type="button"
            onClick={handleFastPlayNow}
            className="px-3 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.returnToGame}
          </button>
        </div>
      </header>

      {/* =================================================================== */}
      {/* VIEW 1: CLOCKWORK GRANARY PARLOUR — BARNYARD CHOIR STAGE            */}
      {/* =================================================================== */}
      {subView === 'PARLOUR' && (
        <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5">
          {/* Engraved Oak Granary Lintel Easter Egg */}
          <div className="rounded-xl bg-gradient-to-r from-[#1d150e] via-[#271b11] to-[#1d150e] border border-[#e5c158]/45 px-5 py-3 text-center shadow-[inset_0_1px_0_rgba(253,224,71,0.18)]">
            <p className="font-serif italic text-sm sm:text-base text-amber-100">
              &ldquo;{copy.beamInscription}&rdquo;
            </p>
            <p className="text-[11px] font-mono text-amber-400/80 mt-0.5">{copy.beamCaption}</p>
          </div>

          {/* Optional Pinned Hint Banner after Returning from Two-Door Shutter Detour */}
          {pinnedHint && (
            <div className="rounded-xl bg-[#22190e] border border-[#e5c158]/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-mono font-bold text-[#fde047]">{copy.pinnedHintTitle}</p>
                <p className="text-xs sm:text-sm text-amber-100">{pinnedHint}</p>
              </div>
              <button
                type="button"
                onClick={handlePullBellRope}
                className="px-3 py-1.5 text-xs font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{copy.relistenBtn}</span>
              </button>
            </div>
          )}

          {/* Top Theater Grid: Braided Bell-Rope + Overhead Brass Song-Board & Weathervane Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Column: Braided Granary Bell-Rope + Brass Rubber Duck on Hay Scale */}
            <aside className="lg:col-span-4 flex flex-col gap-4">
              <div className="rounded-2xl bg-[#17120e]/95 border border-amber-800/60 p-4 space-y-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-amber-100">
                      {copy.bellRopeBtn}
                    </h3>
                    <p className="text-xs text-stone-400">{copy.bellRopeCaption}</p>
                  </div>
                  {/* Tactile Braided Hemp Bell-Rope SVG Handle */}
                  <button
                    type="button"
                    onClick={handlePullBellRope}
                    disabled={demoStepIdx !== null}
                    aria-label={copy.bellRopeBtn}
                    className={`p-2 rounded-xl border border-[#e5c158]/70 bg-[#251b11] hover:bg-[#312316] transition-transform cursor-pointer shrink-0 ${
                      bellPullAnim ? 'translate-y-1.5' : ''
                    } disabled:opacity-60`}
                  >
                    <svg viewBox="0 0 36 52" className="w-8 h-11" aria-hidden="true">
                      <path
                        d="M18 2 C15 10, 21 16, 18 24 C15 30, 21 36, 18 40"
                        stroke="#d9a430"
                        strokeWidth="5"
                        strokeLinecap="round"
                        fill="none"
                      />
                      <circle cx="18" cy="43" r="6" fill="#e5c158" stroke="#78350f" strokeWidth="1.5" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePullBellRope}
                  disabled={demoStepIdx !== null}
                  className="btn-forged-gold w-full min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-display font-bold rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>
                    {demoStepIdx !== null
                      ? copy.bellRopePlaying
                      : patternRevealed
                        ? copy.relistenBtn
                        : copy.bellRopeBtn}
                  </span>
                </button>
              </div>

              {/* Easter Egg: Tiny Brass Rubber Duck Perched on the Hay Scale */}
              <div className="rounded-2xl bg-[#15110d]/95 border border-stone-800 p-4 space-y-2.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleClickDuck}
                    title={copy.duckTitle}
                    aria-label={copy.duckTitle}
                    className={`p-2 rounded-xl bg-[#211a12] hover:bg-[#2c2216] border border-amber-700/60 transition-transform cursor-pointer shrink-0 ${
                      duckBob ? '-translate-y-1' : ''
                    }`}
                  >
                    <svg viewBox="0 0 54 48" className="w-12 h-10" aria-hidden="true">
                      {/* Iron Hay Scale Pan */}
                      <path d="M6 39 H48 L43 44 H11 Z" fill="#57534e" stroke="#a8a29e" strokeWidth="1.2" />
                      <path d="M27 39 V46 M17 46 H37" stroke="#d97706" strokeWidth="2" />
                      {/* Tiny Brass Rubber Duck */}
                      <ellipse cx="26" cy="29" rx="11" ry="7.5" fill="#eab308" stroke="#fef08a" strokeWidth="1.2" />
                      <circle cx="34" cy="19" r="6" fill="#facc15" stroke="#fef08a" strokeWidth="1.2" />
                      <polygon points="39,18 46,20 39,22" fill="#ea580c" />
                      <circle cx="35.5" cy="18" r="1.2" fill="#1c1917" />
                    </svg>
                  </button>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-200 truncate">{copy.duckTitle}</p>
                    <p className="text-[11px] text-stone-400">{copy.duckSubtitle}</p>
                  </div>
                </div>

                {duckNote && (
                  <div className="rounded-lg bg-[#221a10] border border-amber-700/60 p-2.5 flex items-start justify-between gap-2 text-xs text-amber-100 leading-relaxed">
                    <span>{duckNote}</span>
                    <button
                      type="button"
                      onClick={() => setDuckNote(null)}
                      className="text-stone-400 hover:text-white cursor-pointer shrink-0"
                      aria-label="Close note"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Column: Retina Weathervane Canvas + Overhead Brass Song-Board */}
            <section className="lg:col-span-8 rounded-2xl bg-[#16120e]/95 border border-[#e5c158]/45 p-4 sm:p-5 space-y-4 shadow-[0_18px_42px_rgba(0,0,0,0.62)]">
              <GranaryWeathervaneCanvas
                active={subView === 'PARLOUR'}
                calmLights={questState.calmLights}
                engineColor={accentHex}
                playingStep={demoStepIdx}
              />

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-amber-100 inline-flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#e5c158] shrink-0" />
                    <span>{copy.songBoardTitle}</span>
                  </h3>
                  <span className="text-[11px] font-mono" style={{ color: accentHex }}>
                    {copy.shardTitles[activeEngine]}
                  </span>
                </div>

                <p className="text-xs text-stone-300 leading-relaxed">
                  {patternRevealed ? copy.songBoardReadyHint : copy.songBoardEmptyHint}
                </p>

                {/* 4 Overhead Brass Song-Board Slots (Readable Audio-Free!) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {targetPattern.map((animal, idx) => {
                    const isLitNow = demoStepIdx === idx;
                    const barCount = ANIMAL_BAR_COUNT[animal];
                    const aCopy = copy.animals[animal];
                    return (
                      <div
                        key={`${animal}-${idx}`}
                        className={`rounded-xl border px-3 py-2.5 transition-all flex flex-col items-center justify-between gap-1.5 text-center ${
                          isLitNow
                            ? 'bg-[#2e220f] border-[#fde047] shadow-[0_0_18px_rgba(253,224,71,0.35)]'
                            : patternRevealed
                              ? 'bg-[#1c1610] border-amber-800/70'
                              : 'bg-[#120f0c] border-stone-800/90'
                        }`}
                      >
                        <span className="text-[11px] font-mono font-bold text-amber-300">
                          #{idx + 1}
                        </span>
                        {patternRevealed ? (
                          <>
                            <BrassPitchBars count={barCount} lit={isLitNow} compact />
                            <span className="text-xs font-bold text-amber-50 leading-tight">
                              {aCopy.callTag}
                            </span>
                            <span className="text-[10px] font-mono text-stone-400">
                              {aCopy.barsLabel}
                            </span>
                          </>
                        ) : (
                          <>
                            <BrassPitchBars count={0} compact />
                            <span className="text-[11px] font-mono text-stone-500">— ? —</span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Four Mechanical Farm Automaton Stalls + Decoy Rusty Tin Crow Perch */}
          <section className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
              {ANIMAL_ORDER.map((animal) => {
                const aCopy = copy.animals[animal];
                const barCount = ANIMAL_BAR_COUNT[animal];
                const orderIdx = playerSequence.indexOf(animal);
                const isSelected = orderIdx !== -1;
                const isCalling = activeCallAnimal === animal;

                return (
                  <button
                    key={animal}
                    type="button"
                    onClick={() => handleSelectAnimalStall(animal)}
                    className={`rounded-2xl border p-4 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      isCalling
                        ? 'bg-[#2d2111] border-[#fde047] -translate-y-0.5 shadow-[0_0_24px_rgba(253,224,71,0.3)]'
                        : isSelected
                          ? 'bg-gradient-to-b from-[#251c12] to-[#17120d] border-[#e5c158] shadow-[0_10px_24px_rgba(217,119,6,0.2)]'
                          : 'bg-gradient-to-b from-[#1a140f] to-[#120e0b] border-amber-900/55 hover:border-[#e5c158]/80'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-1 text-[11px] font-mono">
                      <span className="text-stone-400">{aCopy.voiceRange}</span>
                      <span
                        className={`font-bold tabular-nums ${
                          isSelected ? 'text-[#fde047]' : 'text-stone-500'
                        }`}
                      >
                        {isSelected ? `#${orderIdx + 1}` : `${barCount} bar${barCount > 1 ? 's' : ''}`}
                      </span>
                    </div>

                    <div className={`transition-transform duration-150 ${isCalling ? 'scale-105' : ''}`}>
                      <FarmAutomatonSvg animal={animal} active={isCalling || isSelected} />
                    </div>

                    <BrassPitchBars count={barCount} lit={isCalling || isSelected} />

                    <div className="space-y-1">
                      <h4 className="font-display text-sm font-bold text-amber-50 leading-snug">
                        {aCopy.name}
                      </h4>
                      <p className="text-xs font-mono font-bold text-[#fde047]">{aCopy.callTag}</p>
                    </div>
                  </button>
                );
              })}

              {/* 5th Column: Decoy Perch — Crooked Rusty Tin Crow */}
              <div
                className={`rounded-2xl border p-4 text-center flex flex-col items-center justify-between gap-3 transition-all ${
                  crowSilenced
                    ? 'bg-[#121417] border-emerald-700/60'
                    : crowSquawking
                      ? 'bg-[#2a1414] border-rose-500 animate-impact-shake'
                      : 'bg-[#1a1314] border-rose-800/70'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1 text-[11px] font-mono">
                  <span className={crowSilenced ? 'text-emerald-300' : 'text-rose-300'}>
                    {crowSilenced ? 'SILENCED' : 'DECOY'}
                  </span>
                  <span className="text-stone-400">0 bars</span>
                </div>

                <button
                  type="button"
                  onClick={handleClickCrowPerch}
                  className="cursor-pointer p-1 rounded-xl hover:bg-white/5 transition-colors"
                  aria-label={copy.crowTitle}
                >
                  <svg viewBox="0 0 88 76" className="w-20 h-[68px]" aria-hidden="true">
                    {/* Crooked iron perch */}
                    <path d="M12 64 L76 58" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                    {/* Rusty Tin Crow body */}
                    <ellipse
                      cx="42"
                      cy="42"
                      rx="17"
                      ry="13"
                      fill={crowSilenced ? '#334155' : '#44403c'}
                      stroke={crowSilenced ? '#10b981' : '#f43f5e'}
                      strokeWidth="1.8"
                    />
                    {/* Head & sharp crooked tin beak */}
                    <circle cx="53" cy="27" r="9" fill="#3f3f46" stroke="#94a3b8" strokeWidth="1.5" />
                    <polygon points="61,25 75,28 61,31" fill="#a8a29e" />
                    {/* Cracked Gear held in claw */}
                    <circle
                      cx="24"
                      cy="48"
                      r="8"
                      fill="none"
                      stroke="#b45309"
                      strokeWidth="2.4"
                      strokeDasharray="3 2"
                    />
                    <path d="M20 44 L28 52" stroke="#f43f5e" strokeWidth="1.6" />
                    {/* Velvet Mute Hood when Silenced */}
                    {crowSilenced ? (
                      <path
                        d="M43 18 H63 V35 H43 Z"
                        rx="4"
                        fill="#065f46"
                        fillOpacity="0.88"
                        stroke="#34d399"
                        strokeWidth="1.5"
                      />
                    ) : (
                      <circle cx="55" cy="26" r="2.2" fill="#fda4af" />
                    )}
                  </svg>
                </button>

                <div className="space-y-0.5">
                  <h4 className="font-display text-sm font-bold text-stone-100 leading-snug">
                    {copy.crowTitle}
                  </h4>
                  <p
                    className={`text-xs font-mono font-semibold ${
                      crowSilenced ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {crowSilenced ? copy.crowSilencedTag : copy.crowSquawkTag}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleToggleCrow}
                  className={`w-full min-h-[40px] px-3 py-2 text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    crowSilenced
                      ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-200 hover:bg-emerald-900/70'
                      : 'bg-rose-950/75 border-rose-500/80 text-rose-100 hover:bg-rose-900/80'
                  }`}
                >
                  {crowSilenced ? copy.crowUnmuteBtn : copy.crowMuteBtn}
                </button>
              </div>
            </div>

            {/* Bottom Console Bar: Selected 1-2-3-4 Order + Re-Listen + RING THE HARVEST CHORD */}
            <div className="rounded-2xl bg-[#15110d]/95 border border-[#e5c158]/45 p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-amber-200">
                    {copy.sequenceHeading}
                  </span>
                  {playerSequence.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setPlayerSequence([])}
                      className="text-xs text-stone-400 hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{copy.clearSequenceBtn}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const chosen = playerSequence[slotIdx];
                    return (
                      <div
                        key={slotIdx}
                        className={`rounded-lg border px-3 py-2 text-xs font-mono flex items-center justify-between gap-2 ${
                          chosen
                            ? 'bg-[#241b11] border-[#e5c158]/80 text-amber-100'
                            : 'bg-[#100d0a] border-stone-800 text-stone-500'
                        }`}
                      >
                        <span>
                          {slotIdx + 1}. {chosen ? copy.animals[chosen].callTag : copy.slotEmpty}
                        </span>
                        {chosen && <BrassPitchBars count={ANIMAL_BAR_COUNT[chosen]} lit compact />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePullBellRope}
                  disabled={demoStepIdx !== null}
                  className="btn-forged-slate min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-100 rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <Bell className="w-4 h-4 text-[#e5c158]" />
                  <span>{copy.relistenBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRingHarvestChord}
                  disabled={minting}
                  className="btn-forged-gold min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-display font-bold tracking-wide rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <Music className="w-4 h-4 shrink-0" />
                  <span>{minting ? copy.ringingChordBtn : copy.ringChordBtn}</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* VIEW 2: TWO-DOOR GRANARY SHUTTER DETOUR (WARM ENGINE vs COLD SLATE) */}
      {/* =================================================================== */}
      {subView === 'SHUTTER_DETOUR' && (
        <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
          <section className="rounded-2xl bg-[#141215]/95 border border-stone-700/90 p-6 sm:p-8 space-y-6 shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
            <div className="space-y-2 text-center">
              <p className="text-xs font-mono text-amber-300">{copy.detourBadge}</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-amber-50">
                {copy.detourTitle}
              </h3>
              <p className="text-sm text-stone-300 max-w-2xl mx-auto leading-relaxed">
                {copy.detourSubtitle}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#1d1510] border border-amber-800/70 text-xs sm:text-sm text-amber-100 leading-relaxed text-center">
              {detourReason === 'crow_unmuted'
                ? copy.detourReasonCrow
                : detourReason === 'incomplete'
                  ? copy.detourReasonIncomplete
                  : copy.detourReasonOrder}
            </div>

            <p className="text-xs font-mono text-stone-400 text-center">
              {copy.detourChooseHeading}
            </p>

            {/* STRICTLY TWO DOORS: Warm Engine-Colored Archway vs Cold Discordant Slate Archway */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              <button
                type="button"
                onClick={handleWarmDetourReturn}
                className={`sanctum-engine-door ${engineToken.doorClass} group text-center gap-3.5 focus-visible:outline-2 focus-visible:outline-amber-300`}
              >
                <div className="relative z-10 flex justify-center">
                  <SanctumEngineIcon engine={activeEngine} className="w-16 h-16" />
                </div>
                <div className="relative z-10 space-y-1.5">
                  <h4 className="font-display text-lg font-bold" style={{ color: accentHex }}>
                    {copy.detourWarmTitle}
                  </h4>
                  <p className="text-xs text-stone-200">{copy.detourWarmSub}</p>
                  <p className="text-xs font-mono text-amber-200 pt-1">
                    {copy.detourWarmHintPrefix} {buildSongBoardHint()}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSubView('HAY_CHUTE')}
                className="sanctum-decoy-door sanctum-decoy-shaft group text-center gap-3.5 focus-visible:outline-2 focus-visible:outline-slate-400"
              >
                <div className="relative z-10 flex justify-center">
                  <SanctumDecoyIcon variant="shaft" className="w-16 h-16" />
                </div>
                <div className="relative z-10 space-y-1.5">
                  <h4 className="font-display text-lg font-bold text-slate-300">
                    {copy.detourColdTitle}
                  </h4>
                  <p className="text-xs text-slate-400">{copy.detourColdSub}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{copy.detourColdDesc}</p>
                </div>
              </button>
            </div>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* VIEW 3: HAY-CHUTE ALCOVE (COLD SLATE LOOP RECOVERY)                 */}
      {/* =================================================================== */}
      {subView === 'HAY_CHUTE' && (
        <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-10 flex flex-col justify-center">
          <section className="rounded-2xl bg-[#12141a]/95 border border-slate-700 p-6 sm:p-8 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex justify-center">
              <SanctumDecoyIcon variant="rift" className="w-16 h-16" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-slate-400">{copy.hayChuteSub}</p>
              <h3 className="font-display text-2xl font-bold text-slate-100">
                {copy.hayChuteTitle}
              </h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{copy.hayChuteBody}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubView('SHUTTER_DETOUR')}
                className="btn-forged-gold px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer"
              >
                {copy.hayChuteReturnBtn}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* VIEW 4: KINTSUGI GRANARY PORTCULLIS RAISED + SHA-256 SHARD REWARD   */}
      {/* =================================================================== */}
      {subView === 'PORTCULLIS_OPEN' && (
        <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
          <section className="rounded-2xl bg-[#16120e]/95 border-2 border-[#e5c158]/80 p-6 sm:p-8 space-y-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.8)] overflow-hidden relative">
            {/* Raised Kintsugi Portcullis Bars Visual */}
            <div
              aria-hidden="true"
              className={`h-3 w-full rounded-t-xl border-b-2 border-[#e5c158] bg-gradient-to-r from-[#2c2112] via-[#e5c158]/40 to-[#2c2112] transition-transform duration-700 ${
                portcullisRaised ? '-translate-y-1 opacity-85' : 'translate-y-0'
              }`}
            />

            <div className="space-y-3">
              <div className="flex justify-center">
                <SanctumShardBadge
                  engine={activeEngine}
                  label={copy.portcullisBadge}
                  active
                />
              </div>
              <div className="flex justify-center">
                <SanctumEngineIcon engine={activeEngine} className="w-16 h-16" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: accentHex }}>
                {copy.portcullisTitle}
              </h3>
              <p className="text-sm text-stone-300 leading-relaxed">{copy.portcullisSubtitle}</p>
            </div>

            {/* Sealed SHA-256 Shard Code Box */}
            <div className="p-5 rounded-xl bg-[#0e0c0a] border border-amber-700/75 space-y-3">
              <p className="text-xs font-mono text-stone-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#e5c158] shrink-0" />
                <span>{copy.shardCodeLabel}</span>
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-[#fde047] tabular-nums select-all">
                {sealedShardCode ?? 'MINTING...'}
              </p>
              <button
                type="button"
                onClick={handleCopyShard}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-stone-950 bg-[#e5c158] hover:bg-amber-300 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {copiedShard ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedShard ? copy.copiedShardBtn : copy.copyShardBtn}</span>
              </button>
            </div>

            {/* Primary Actions: Reliquary + Master Sanctum Bridge */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  granaryChoirSoundscape.stopAll();
                  onMintComplete(activeEngine);
                }}
                className="btn-forged-gold px-5 py-2.5 text-xs sm:text-sm font-display font-bold rounded-xl cursor-pointer"
              >
                {copy.openReliquaryBtn} →
              </button>

              <a
                href={SANCTUM_BRIDGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 bg-[#241b11] hover:bg-[#312416] border border-[#e5c158]/70 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>{copy.sanctumBridgeBtn}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-stone-800/80">
              <button
                type="button"
                onClick={handleReplayGranary}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1914] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.replayGranaryBtn}
              </button>
              <button
                type="button"
                onClick={handleExitToBoiler}
                className="px-4 py-2 text-xs font-medium text-stone-200 bg-[#1e1914] hover:bg-stone-800 border border-stone-700 rounded-lg cursor-pointer"
              >
                {copy.backToBoiler}
              </button>
            </div>
          </section>
        </main>
      )}
    </div>
  );
};
