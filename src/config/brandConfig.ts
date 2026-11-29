/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Created by Cameron "CJ" Green.
 * The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™
 * are trademarks of Unbroken Press LLC (Phoenix, Arizona).
 */

import { OwnerId, StanceId } from '../types/game';
export { LIVING_ARCH_GATE_CONFIG } from '../components/ThreeDoorsGate';

/**
 * Centralized Brand, Title, Store & Manifest Configuration.
 * Edit titles, outbound book/community links, logo override, or remote archive manifest URL here in one place.
 */
export const BRAND_CONFIG = {
  // Primary Game Title
  // Alternate 1-line swap options:
  // - "CHAINBREAK™: KEYSTONE & CHAIN"
  // - "HOLD THE CEILING™: AN UNBROKEN MARK STRATEGY GAME"
  // - "KEYSTONE & CHAIN™: SIEGE OF THE THREE ENGINES"
  gameTitle: 'THE LIVING ARCH™: WAR FOR THE WORLD ENGINES',

  // Top Bar Short Title
  shortTitle: 'THE LIVING ARCH™',

  // Setup Hero Subtitle
  heroSubtitle: 'An Unbroken Mark™ Strategy Game · 18 Provinces · 3 World Engines · 12 Seasons',

  // "About the World & Saga" Creed & Commercial Copy
  sagaHeadlineCreed:
    'Lords build thrones. We hold the ceiling. No living being is rubble for another.',
  sagaBodyCopy:
    "Set in the gritty dark-fantasy world of CJ Green's ten-book saga THE UNBROKEN MARK™, this fast-paced, 12-turn asymmetric strategy wargame pits iron tyranny against working-class solidarity beneath a fracturing granite sky. Rule from fortified d8 Citadels by Heavy Silver Tithe as the High Council of Veladhur, or bind the Free Crews into an unbreakable Living Arch fueled by Bread and Honest Marks. Outsmart four Rival AI Commanders with secret Doctrinal Stances and exploding d8! Conduit Surges, brace underground shafts against seasonal Granite Shears, and win campaigns to unlock free standalone prequel novellas in the Chainbreak Archive.",

  // Official Legal & Trademark Notice
  copyrightNotice:
    '© 2026 Unbroken Press LLC. Created by Cameron "CJ" Green. All Rights Reserved. The Living Arch™, The Unbroken Mark™, Chainbreak™, and the Unbroken Press Arch-and-Chain Crest™ are trademarks of Unbroken Press LLC (Phoenix, Arizona).',

  // Optional external/local crest image URL override (e.g. "/assets/aistudio/UNBROKEN_PRESS_logo_b42fccbb.png").
  // When empty (""), <UnbrokenPressLogo /> renders the dark-slate antique-gold & stone inline SVG vector crest.
  logoImageUrl: '',

  // Optional remote HTTPS JSON manifest URL to update Chainbreak Archive prequel statuses/links live without a rebuild.
  // Expected JSON shape: Array<{ id: number; status?: 'live' | 'upcoming'; title?: string; subtitle?: string; downloadUrl?: string; teaser?: string }>
  remoteVaultManifestUrl: '',

  // Player-First 3-Zone Outbound Link Architecture
  links: {
    // Zone 1: Story Gateway (Inside Chainbreak Archive Modal, Codex Credits & Victory/Defeat End Screen)
    // Omnibus live ASINs: Kindle/KU = B0HQWKXH84 · Paperback = B0HQYHKG5Q · Hardcover = B0HQY8YMBV
    omnibusUrl: 'https://www.amazon.com/dp/B0HQWKXH84',
    omnibusLabel:
      'Read the Saga Behind the War: Start with The Living Arch (Books 1–3 Omnibus — Free in Kindle Unlimited)',
    // Book 1 (Unbroken, Uncrowned — English) live ASINs: Paperback = B0HKGK33JF · Kindle = B0HKGK33L7 · Hardcover = B0HKQVGKRL
    book1EnglishUrl: 'https://www.amazon.com/dp/B0HKGK33JF',
    // Book 1 (Inquebrantable, Sin Corona — Español) live ASINs: Kindle = B0HKHH7FRB · Print = B0HKHR8ZQW / B0HKN12QVX
    book1SpanishUrl: 'https://www.amazon.com/dp/B0HKHH7FRB',
    // Book 2 (Chainbreak) live ASINs: Kindle = B0HKGN5VZX · Paperback = B0HKT2YL42 · Hardcover = B0HKRKLXQ7
    book2ChainbreakUrl: 'https://www.amazon.com/dp/B0HKGN5VZX',

    // Zone 2: Crew Community (Setup Screen Footer, Codex Credits Tab & Vault Footer)
    facebookCommunityUrl:
      'https://www.facebook.com/p/CJ-Green-The-Unbroken-Mark-61594567000446/',
    facebookCommunityLabel:
      'Join the Free Crews Community on Facebook (CJ Green – The Unbroken Mark)',

    // Zone 3: Direct Indie Contact (Setup Screen Footer & Codex Credits Tab)
    feedbackEmailUrl: 'mailto:cjgreen@unbrokenpress.com?subject=The%20Living%20Arch%20Game%20Feedback',
    feedbackEmailLabel: 'Email CJ Green (cjgreen@unbrokenpress.com)',
    publisherWebsiteUrl: 'https://unbrokenpress.com',
    publisherWebsiteLabel: 'UnbrokenPress.com',
  },
} as const;

export function formatStanceLabel(stance: StanceId): string {
  switch (stance) {
    case 'HEAVY_PRESS':
      return 'HEAVY PRESS';
    case 'LEDGER_BREAD':
      return 'LEDGER & BREAD';
    case 'CONDUIT_SURGE':
      return 'CONDUIT SURGE';
  }
}

export function formatFactionName(actor: OwnerId | 'tor_world'): string {
  switch (actor) {
    case 'torag':
      return 'Torag';
    case 'kazgar':
      return 'Kazgar';
    case 'neutral':
      return 'Neutral';
    case 'tor_world':
      return 'Tor World';
  }
}
