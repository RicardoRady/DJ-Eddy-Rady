export type TrackGenre =
  | 'Progressive House'
  | 'Big Room'
  | 'Melodic Progressive'
  | 'Festival Anthems'
  | 'Club Edits';

export type TrackMood =
  | 'Euphoric'
  | 'Peak Hour'
  | 'Anthem'
  | 'Late Night'
  | 'Atmospheric';

export interface SynthRecipe {
  bpm: number;
  chords: number[][]; // MIDI note arrays for 4-bar loop
  bass: number[]; // Root MIDI notes per bar
  arp: number[]; // Lead melody MIDI notes (16 steps)
  style: 'progressive' | 'bigroom' | 'melodic';
  filterCutoff: number;
}

export interface TrackItem {
  id: string;
  catalogNumber: string;
  title: string;
  subtitle: string;
  year: string;
  genre: TrackGenre;
  mood: TrackMood;
  bpm: number;
  musicalKey: string;
  durationLabel: string;
  previewSeconds: number;
  featured?: boolean;
  artworkVariant: 'horizon-photo' | 'monolith-grid' | 'radial-wave' | 'obsidian-slash' | 'prism-lines';
  synth: SynthRecipe;
}

export const TRACK_GENRES: Array<'All' | TrackGenre> = [
  'All',
  'Progressive House',
  'Big Room',
  'Melodic Progressive',
  'Festival Anthems',
  'Club Edits',
];

export const TRACK_MOODS: Array<'All' | TrackMood> = [
  'All',
  'Euphoric',
  'Peak Hour',
  'Anthem',
  'Late Night',
  'Atmospheric',
];

export const DISCOGRAPHY: TrackItem[] = [
  {
    id: 'horizon-pulse',
    catalogNumber: 'ER-042',
    title: 'Horizon Pulse',
    subtitle: 'Original Festival Mix',
    year: '2026',
    genre: 'Progressive House',
    mood: 'Euphoric',
    bpm: 128,
    musicalKey: 'F#m',
    durationLabel: '03:42',
    previewSeconds: 45,
    featured: true,
    artworkVariant: 'horizon-photo',
    synth: {
      bpm: 128,
      chords: [
        [54, 57, 61, 66], // F#m
        [50, 54, 57, 62], // D
        [57, 61, 64, 69], // A
        [52, 56, 59, 64], // E
      ],
      bass: [42, 38, 45, 40],
      arp: [66, 69, 73, 76, 73, 69, 71, 73, 66, 69, 73, 78, 76, 73, 71, 68],
      style: 'progressive',
      filterCutoff: 2600,
    },
  },
  {
    id: 'obsidian-drop',
    catalogNumber: 'ER-041',
    title: 'Obsidian Drop',
    subtitle: 'Mainstage Extended Edit',
    year: '2026',
    genre: 'Big Room',
    mood: 'Peak Hour',
    bpm: 130,
    musicalKey: 'Gm',
    durationLabel: '03:18',
    previewSeconds: 45,
    artworkVariant: 'obsidian-slash',
    synth: {
      bpm: 130,
      chords: [
        [55, 58, 62, 67], // Gm
        [55, 58, 62, 67],
        [51, 55, 58, 63], // Eb
        [53, 57, 60, 65], // F
      ],
      bass: [43, 43, 39, 41],
      arp: [67, 67, 70, 67, 74, 70, 67, 65, 63, 63, 67, 63, 70, 69, 67, 65],
      style: 'bigroom',
      filterCutoff: 3400,
    },
  },
  {
    id: 'afterglow-amsterdam',
    catalogNumber: 'ER-039',
    title: 'Afterglow Over Amsterdam',
    subtitle: 'Sunset Progressive Mix',
    year: '2025',
    genre: 'Melodic Progressive',
    mood: 'Atmospheric',
    bpm: 126,
    musicalKey: 'Dm',
    durationLabel: '04:05',
    previewSeconds: 45,
    artworkVariant: 'radial-wave',
    synth: {
      bpm: 126,
      chords: [
        [50, 53, 57, 62], // Dm
        [58, 62, 65, 70], // Bb
        [53, 57, 60, 65], // F
        [48, 52, 55, 60], // C
      ],
      bass: [38, 46, 41, 36],
      arp: [62, 65, 69, 72, 69, 65, 67, 69, 70, 69, 65, 62, 64, 67, 72, 69],
      style: 'melodic',
      filterCutoff: 1900,
    },
  },
  {
    id: 'monolith-anthem',
    catalogNumber: 'ER-038',
    title: 'Monolith Anthem',
    subtitle: 'Arena VIP Cut',
    year: '2025',
    genre: 'Big Room',
    mood: 'Anthem',
    bpm: 132,
    musicalKey: 'Em',
    durationLabel: '03:28',
    previewSeconds: 45,
    artworkVariant: 'monolith-grid',
    synth: {
      bpm: 132,
      chords: [
        [52, 55, 59, 64], // Em
        [48, 52, 55, 60], // C
        [55, 59, 62, 67], // G
        [50, 54, 57, 62], // D
      ],
      bass: [40, 36, 43, 38],
      arp: [64, 67, 71, 76, 74, 71, 67, 71, 72, 71, 67, 64, 66, 69, 74, 71],
      style: 'bigroom',
      filterCutoff: 3200,
    },
  },
  {
    id: 'midnight-frequency',
    catalogNumber: 'ER-036',
    title: 'Midnight Frequency',
    subtitle: 'Club Progressive Rework',
    year: '2025',
    genre: 'Progressive House',
    mood: 'Late Night',
    bpm: 126,
    musicalKey: 'Am',
    durationLabel: '03:54',
    previewSeconds: 45,
    artworkVariant: 'prism-lines',
    synth: {
      bpm: 126,
      chords: [
        [57, 60, 64, 69], // Am
        [53, 57, 60, 65], // F
        [48, 52, 55, 60], // C
        [55, 59, 62, 67], // G
      ],
      bass: [45, 41, 36, 43],
      arp: [69, 72, 76, 72, 74, 72, 69, 67, 65, 69, 72, 76, 79, 76, 74, 71],
      style: 'progressive',
      filterCutoff: 2300,
    },
  },
  {
    id: 'solaris-vip',
    catalogNumber: 'ER-034',
    title: 'Solaris',
    subtitle: 'Closing Ceremony Anthem',
    year: '2024',
    genre: 'Festival Anthems',
    mood: 'Euphoric',
    bpm: 128,
    musicalKey: 'Cm',
    durationLabel: '03:36',
    previewSeconds: 45,
    artworkVariant: 'radial-wave',
    synth: {
      bpm: 128,
      chords: [
        [48, 51, 55, 60], // Cm
        [56, 60, 63, 68], // Ab
        [51, 55, 58, 63], // Eb
        [58, 62, 65, 70], // Bb
      ],
      bass: [36, 44, 39, 46],
      arp: [72, 75, 79, 75, 74, 70, 72, 75, 68, 72, 75, 79, 82, 79, 77, 74],
      style: 'progressive',
      filterCutoff: 2900,
    },
  },
  {
    id: 'kinetic-drive',
    catalogNumber: 'ER-031',
    title: 'Kinetic Drive',
    subtitle: 'Warehouse Club Tool',
    year: '2024',
    genre: 'Club Edits',
    mood: 'Peak Hour',
    bpm: 129,
    musicalKey: 'Bm',
    durationLabel: '03:12',
    previewSeconds: 45,
    artworkVariant: 'obsidian-slash',
    synth: {
      bpm: 129,
      chords: [
        [59, 62, 66, 71], // Bm
        [55, 59, 62, 67], // G
        [50, 54, 57, 62], // D
        [57, 61, 64, 69], // A
      ],
      bass: [47, 43, 38, 45],
      arp: [71, 71, 74, 71, 78, 74, 71, 69, 67, 71, 74, 78, 76, 73, 69, 73],
      style: 'bigroom',
      filterCutoff: 3100,
    },
  },
  {
    id: 'echoes-monochrome',
    catalogNumber: 'ER-029',
    title: 'Echoes in Monochrome',
    subtitle: 'Extended Studio Session',
    year: '2024',
    genre: 'Melodic Progressive',
    mood: 'Atmospheric',
    bpm: 124,
    musicalKey: 'C#m',
    durationLabel: '04:18',
    previewSeconds: 45,
    artworkVariant: 'monolith-grid',
    synth: {
      bpm: 124,
      chords: [
        [49, 52, 56, 61], // C#m
        [57, 61, 64, 69], // A
        [52, 56, 59, 64], // E
        [59, 63, 66, 71], // B
      ],
      bass: [37, 45, 40, 47],
      arp: [61, 64, 68, 73, 71, 68, 64, 68, 69, 68, 64, 61, 63, 66, 71, 68],
      style: 'melodic',
      filterCutoff: 1750,
    },
  },
];

export type TourRegion = 'All' | 'Europe' | 'North America' | 'Asia' | 'Middle East';

export interface TourDateItem {
  id: string;
  dateISO: string;
  day: string;
  month: string;
  year: string;
  city: string;
  country: string;
  venue: string;
  eventType: string;
  region: Exclude<TourRegion, 'All'>;
  status: 'On Sale' | 'Low Tickets' | 'VIP Only' | 'Sold Out';
  capacity: string;
}

export const TOUR_DATES: TourDateItem[] = [
  {
    id: 'amsterdam-rai-2026',
    dateISO: '2026-12-19',
    day: '19',
    month: 'DEC',
    year: '2026',
    city: 'Amsterdam',
    country: 'Netherlands',
    venue: 'RAI Main Hall — Horizon Live',
    eventType: 'Headline Arena',
    region: 'Europe',
    status: 'Low Tickets',
    capacity: '14,000',
  },
  {
    id: 'dubai-coca-cola-2026',
    dateISO: '2026-12-31',
    day: '31',
    month: 'DEC',
    year: '2026',
    city: 'Dubai',
    country: 'UAE',
    venue: 'Meydan Grandstand NYE',
    eventType: 'Festival Mainstage',
    region: 'Middle East',
    status: 'VIP Only',
    capacity: '22,000',
  },
  {
    id: 'london-drumsheds-2027',
    dateISO: '2027-01-23',
    day: '23',
    month: 'JAN',
    year: '2027',
    city: 'London',
    country: 'United Kingdom',
    venue: 'Drumsheds — Room X',
    eventType: 'Warehouse Headline',
    region: 'Europe',
    status: 'On Sale',
    capacity: '15,000',
  },
  {
    id: 'tokyo-makuhari-2027',
    dateISO: '2027-02-13',
    day: '13',
    month: 'FEB',
    year: '2027',
    city: 'Tokyo',
    country: 'Japan',
    venue: 'Makuhari Messe Hall 9',
    eventType: 'Festival Mainstage',
    region: 'Asia',
    status: 'On Sale',
    capacity: '18,000',
  },
  {
    id: 'miami-bayfront-2027',
    dateISO: '2027-03-27',
    day: '27',
    month: 'MAR',
    year: '2027',
    city: 'Miami',
    country: 'United States',
    venue: 'Bayfront Amphitheater — MMW',
    eventType: 'Music Week Showcase',
    region: 'North America',
    status: 'Low Tickets',
    capacity: '12,000',
  },
  {
    id: 'las-vegas-omnia-2027',
    dateISO: '2027-04-10',
    day: '10',
    month: 'APR',
    year: '2027',
    city: 'Las Vegas',
    country: 'United States',
    venue: 'OMNIA Main Room',
    eventType: 'Club Residency',
    region: 'North America',
    status: 'On Sale',
    capacity: '3,500',
  },
  {
    id: 'seoul-jamsil-2027',
    dateISO: '2027-05-08',
    day: '08',
    month: 'MAY',
    year: '2027',
    city: 'Seoul',
    country: 'South Korea',
    venue: 'Jamsil Olympic Complex',
    eventType: 'Festival Mainstage',
    region: 'Asia',
    status: 'On Sale',
    capacity: '25,000',
  },
  {
    id: 'ibiza-ushuaia-2027',
    dateISO: '2027-06-18',
    day: '18',
    month: 'JUN',
    year: '2027',
    city: 'Ibiza',
    country: 'Spain',
    venue: 'Playa d’en Bossa Open-Air',
    eventType: 'Summer Residency',
    region: 'Europe',
    status: 'Sold Out',
    capacity: '7,000',
  },
];

export type MerchCategory = 'All' | 'Apparel' | 'Vinyl & Music' | 'Accessories';

export interface MerchProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<MerchCategory, 'All'>;
  priceCents: number;
  material: string;
  description: string;
  sizes: string[];
  tag: string;
  visualType: 'hoodie-photo' | 'vinyl-artwork' | 'tee-monogram' | 'cap-monolith' | 'jacket-shell' | 'tote-studio';
}

export const MERCH_CATALOG: MerchProduct[] = [
  {
    id: 'er-hoodie-obsidian',
    sku: 'ER-AW26-01',
    name: 'Obsidian Heavyweight Tour Hoodie',
    category: 'Apparel',
    priceCents: 11500,
    material: '480gsm Organic French Terry',
    description: 'Boxy dropped-shoulder silhouette in pigment-dyed obsidian black with tonal embossed ER back monogram.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    tag: 'Signature Piece',
    visualType: 'hoodie-photo',
  },
  {
    id: 'er-vinyl-horizon',
    sku: 'ER-VIN-042',
    name: 'Horizon Pulse — 180g Monolith Vinyl',
    category: 'Vinyl & Music',
    priceCents: 4200,
    material: 'Heavyweight Audiophile Double LP',
    description: 'Mastered at 45 RPM for maximum club headroom. Housed in a matte debossed monochrome gatefold jacket.',
    sizes: ['12" Vinyl'],
    tag: 'Limited Run',
    visualType: 'vinyl-artwork',
  },
  {
    id: 'er-tee-monogram',
    sku: 'ER-AW26-02',
    name: 'ER Monogram Architectural Tee',
    category: 'Apparel',
    priceCents: 5500,
    material: '280gsm Combed Ring-Spun Cotton',
    description: 'Structured heavyweight jersey with crisp chest DEE JAY ER mark and 2026–2027 world tour routing back print.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    tag: 'In Stock',
    visualType: 'tee-monogram',
  },
  {
    id: 'er-cap-structured',
    sku: 'ER-ACC-04',
    name: 'Monolith 6-Panel Tour Cap',
    category: 'Accessories',
    priceCents: 4500,
    material: 'Brushed Matte Cotton Twill',
    description: 'Low-profile structured crown with high-density matte tonal embroidery and brushed gunmetal clasp.',
    sizes: ['One Size'],
    tag: 'In Stock',
    visualType: 'cap-monolith',
  },
  {
    id: 'er-bomber-stage',
    sku: 'ER-AW26-05',
    name: 'Technical Mainstage Shell Jacket',
    category: 'Apparel',
    priceCents: 18500,
    material: '3-Layer Water-Repellent Ripstop',
    description: 'Backstage utility outer shell with matte waterproof zippers, articulated sleeves, and internal audio pocket.',
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'Limited Run',
    visualType: 'jacket-shell',
  },
  {
    id: 'er-tote-studio',
    sku: 'ER-ACC-06',
    name: 'Studio 12" Record Carrier Tote',
    category: 'Accessories',
    priceCents: 3800,
    material: '16oz Ballistic Black Canvas',
    description: 'Reinforced double-stitched carryall engineered to fit up to fifteen 12-inch vinyl sleeves and studio headphones.',
    sizes: ['One Size'],
    tag: 'In Stock',
    visualType: 'tote-studio',
  },
];

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getMerchById(id: string): MerchProduct | undefined {
  return MERCH_CATALOG.find((item) => item.id === id);
}
