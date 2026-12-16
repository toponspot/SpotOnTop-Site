/**
 * DEMO DATA · GET /api/vote/brands  ·  GET /api/vote/winner
 * The weekly "Vote for the banner you want to see more" competition: 12 brands.
 * Brands that exist in the directory read their name, city and pitch from it (brands.js).
 * Votes here exclude the visitor's own vote; the demo API adds it.
 */
import { BRANDS } from './brands.js';

// Name and city come from the directory record (so they never disagree); the vote card uses a short hook line and category.
const fromDirectory = (id, votes, hook, category) => {
  const brand = BRANDS.find((item) => item.id === id);
  return { id, name: brand.name, hook, category, city: brand.city, votes };
};

export const VOTE_BRANDS = [
  fromDirectory('kaveri-silk-house', 482, 'Chosen by editors, not bought', 'Handloom'),
  fromDirectory('harlow-pine', 431, 'Small-batch pantry staples, big flavour', 'Pantry'),
  fromDirectory('mango-radio', 377, 'Your daily dose of desi', 'Audio'),
  { id: 'beeru-kitchen', name: 'Beeru Kitchen', hook: 'Home chef thalis, Ulwe', category: 'Food', city: 'Navi Mumbai', votes: 212 },
  { id: 'nuvo-fit', name: 'Nuvo Fit', hook: 'Gym gear that lasts', category: 'Fitness', city: 'Delhi', votes: 190 },
  { id: 'tara-studio', name: 'Tara Studio', hook: 'Wedding films, told slowly', category: 'Media', city: 'Bengaluru', votes: 166 },
  { id: 'oak-and-ink', name: 'Oak & Ink', hook: 'Custom stationery', category: 'Gifts', city: 'Jaipur', votes: 141 },
  { id: 'zari-lane', name: 'Zari Lane', hook: 'Bridal zari borders', category: 'Fashion', city: 'Surat', votes: 128 },
  { id: 'pixel-pawa', name: 'Pixel Pawa', hook: 'Indie game studio', category: 'Tech', city: 'Hyderabad', votes: 96 },
  { id: 'chai-circuit', name: 'Chai Circuit', hook: 'Cafe chain, 6 cities', category: 'Food', city: 'Kolkata', votes: 80 },
  { id: 'lotus-leaf', name: 'Lotus Leaf', hook: 'Organic skincare', category: 'Beauty', city: 'Pune', votes: 64 },
  { id: 'mehta-tools', name: 'Mehta Tools', hook: 'Industrial fasteners', category: 'B2B', city: 'Mumbai', votes: 41 },
];

/** Last finished week's winner (it holds the front-banner portion this week). */
export const VOTE_LAST_WINNER = { id: 'kaveri-silk-house', votes: 1206 };
