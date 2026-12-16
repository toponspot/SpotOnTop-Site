/**
 * DEMO DATA · GET /api/home and GET /api/banners/live (final build spec v2, Home blocks 2–4)
 * Only the extra splits the new Home shows. Every figure is derived from the existing demo engine (stats.js +
 * statsEngine.js), so the hero, the banner board and the graphs always agree. All carry "Sample data · demo".
 */

/** Source split for "How the traffic works" (spec: Google, Meta, Instagram, Direct). */
export const HOME_SOURCE_SPLIT = [
  { name: 'google', label: 'Google', pct: 24 },
  { name: 'meta', label: 'Meta Ads', pct: 31 },
  { name: 'instagram', label: 'Instagram', pct: 27 },
  { name: 'direct', label: 'Direct', pct: 18 },
];

/** Traffic by interest (catalog slug → share), as in the Home design. */
export const HOME_INTEREST_SPLIT = [
  { slug: 'food-and-beverages', pct: 34 },
  { slug: 'jewellery-and-watches', pct: 27 },
  { slug: 'electronics-and-gadgets', pct: 22 },
  { slug: 'fashion-and-apparel', pct: 17 },
];

/** Banner clicks ÷ banner views for the demo (spec example 46 ÷ 1,203 = 3.8%). */
export const DEMO_BANNER_CLICK_RATE = 0.038;

/** Demo Founding Partner banners for the live board (the existing featured demo brands). Share = their part of today's banner views. */
export const DEMO_BOARD = [
  { id: 'demo-1', ref: 'SOT-B-DEMO1', brandName: 'Harlow & Pine', pitch: 'Small-batch pantry staples from Oregon, now shipping to India.', placement: 'home-top', image: 'harlow', accent: '#B4561F', catalog: 'C01', endInDays: 30, share: 0.4 },
  { id: 'demo-2', ref: 'SOT-B-DEMO2', brandName: 'Kaveri Silk House', pitch: 'Fourth-generation handloom silks, shipping to the USA this season.', placement: 'home-middle', accent: '#1E5F92', catalog: 'C13', endInDays: 38, share: 0.33 },
  { id: 'demo-3', ref: 'SOT-B-DEMO3', brandName: 'Veda Estates', pitch: 'Sea-facing residences in South Mumbai. RERA No. DEMO-REG-0000.', placement: 'article-inline', accent: '#5B2E91', catalog: 'C18', endInDays: 54, share: 0.27 },
];
