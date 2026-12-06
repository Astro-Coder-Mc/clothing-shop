import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  CustomerProfile,
  DiscountCode,
  Order,
  Product,
  SiteSettings,
} from '../src/types.ts';

export interface CustomerRecord extends CustomerProfile {
  passwordHash: string;
  recoveryCodeHash?: string | null;
  recoveryExpiresAt?: number | null;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface StoreDatabase {
  adminPasswordHash: string | null;
  products: Product[];
  orders: Order[];
  customers: CustomerRecord[];
  discountCodes: DiscountCode[];
  newsletter: NewsletterSubscriber[];
  settings: SiteSettings;
}

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY
  );
}

const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const BUNDLED_DB_FILE = path.resolve(BUNDLED_DATA_DIR, 'store.json');

function getWritableDataDir(): string {
  if (isServerlessRuntime()) {
    return path.join(os.tmpdir(), 'naqsh-data');
  }
  return BUNDLED_DATA_DIR;
}

const IMG_HERO_MODELS = '/assets/naqsh/hero-models.jpg';
const IMG_MODELS_TRIO_LEFT = '/assets/naqsh/models-trio-left.jpg';
const IMG_MODELS_TRIO_RIGHT = '/assets/naqsh/models-trio-right.jpg';

const IMG_CAT_TSHIRTS = '/assets/naqsh/cat-tshirts.jpg';
const IMG_CAT_HOODIES = '/assets/naqsh/cat-hoodies.jpg';
const IMG_CAT_JACKETS = '/assets/naqsh/cat-jackets.jpg';
const IMG_CAT_CARGO = '/assets/naqsh/cat-cargo.jpg';
const IMG_CAT_JEANS = '/assets/naqsh/cat-jeans.jpg';

const IMG_MODEL_1 = '/assets/naqsh/model-1-burgundy.jpg';
const IMG_MODEL_2 = '/assets/naqsh/model-2-hoodie.jpg';
const IMG_MODEL_3 = '/assets/naqsh/model-3-jacket-back.jpg';
const IMG_MODEL_4 = '/assets/naqsh/model-4-cream-set.jpg';
const IMG_MODEL_5 = '/assets/naqsh/model-5-navy-shirt.jpg';
const IMG_MODEL_6 = '/assets/naqsh/model-6-indigo-jeans.jpg';

const IMG_TEE_BURGUNDY = '/assets/naqsh/tee-burgundy.jpg';
const IMG_TEE_GREEN = '/assets/naqsh/tee-green.jpg';
const IMG_TEE_NAVY_DIAMOND = '/assets/naqsh/tee-navy-diamond.jpg';
const IMG_TEE_CREAM = '/assets/naqsh/tee-cream.jpg';

const IMG_HOODIE_BURGUNDY = '/assets/naqsh/hoodie-burgundy.jpg';
const IMG_HOODIE_GREEN = '/assets/naqsh/hoodie-green.jpg';
const IMG_HOODIE_NAVY = '/assets/naqsh/hoodie-navy.jpg';

const IMG_JACKET_NAVY = '/assets/naqsh/jacket-navy.jpg';
const IMG_JACKET_CREAM = '/assets/naqsh/jacket-cream.jpg';
const IMG_JACKET_BLACK = '/assets/naqsh/jacket-black.jpg';

const IMG_CARGO_BLACK = '/assets/naqsh/cargo-black.jpg';
const IMG_CARGO_CREAM = '/assets/naqsh/cargo-cream.jpg';
const IMG_CARGO_BURGUNDY = '/assets/naqsh/cargo-burgundy.jpg';
const IMG_JEANS_INDIGO = '/assets/naqsh/jeans-indigo.jpg';

const IMG_DETAIL_IKAT = '/assets/naqsh/detail-ikat.jpg';
const IMG_DETAIL_EMBLEM = '/assets/naqsh/detail-emblem.jpg';
const IMG_DETAIL_TRIM = '/assets/naqsh/detail-trim.jpg';

function createSeedDatabase(): StoreDatabase {
  const now = new Date().toISOString();
  const products: Product[] = [
    {
      id: 'prod-heritage-tee-burgundy',
      slug: 'heritage-oversized-tee-burgundy',
      name: 'Heritage Oversized Tee — Burgundy',
      category: 'T-SHIRTS',
      priceUZS: 420000,
      description:
        'Boxy architectural tee cut from 290gsm combed Uzbek cotton featuring a vertical woven ikat statement panel and embroidered diamond girih chest crest.',
      fabricDetails: '100% Organic Uzbek Cotton · 290gsm · Woven ikat panel & embroidered crest',
      images: [
        { url: IMG_TEE_BURGUNDY, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CAT_TSHIRTS, label: 'On Model', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_MODEL_1, label: 'Full Look', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_DETAIL_EMBLEM, label: 'Chest Crest', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Burgundy', hex: '#641F2C' },
        { name: 'Forest Green', hex: '#172B24' },
        { name: 'Cream', hex: '#E9E2D5' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 6, S: 12, M: 18, L: 14, XL: 9, XXL: 4 },
      isNew: true,
      isBestSeller: true,
      popularityScore: 98,
      createdAt: '2026-11-28T10:00:00.000Z',
    },
    {
      id: 'prod-ikat-hoodie-green',
      slug: 'ikat-signature-hoodie-forest-green',
      name: 'Ikat Signature Hoodie — Forest Green',
      category: 'HOODIES',
      priceUZS: 790000,
      description:
        'Heavyweight 480gsm brushed French terry hoodie distinguished by woven ikat sleeve panels, double-lined hood, and tonal geometric girih chest embroidery.',
      fabricDetails: '100% Heavyweight Cotton Terry · 480gsm · Woven ikat sleeve jacquard',
      images: [
        { url: IMG_HOODIE_GREEN, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CAT_HOODIES, label: 'On Model', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_MODEL_2, label: 'Full Look', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_HOODIE_BURGUNDY, label: 'Burgundy Edition', objectPosition: 'center center', fit: 'contain' },
      ],
      colors: [
        { name: 'Forest Green', hex: '#172B24' },
        { name: 'Burgundy', hex: '#641F2C' },
        { name: 'Midnight Navy', hex: '#1A2438' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 4, S: 10, M: 14, L: 11, XL: 7, XXL: 3 },
      isNew: true,
      isBestSeller: true,
      popularityScore: 96,
      createdAt: '2026-11-26T10:00:00.000Z',
    },
    {
      id: 'prod-heritage-cargo-black',
      slug: 'heritage-cargo-pants-black',
      name: 'Heritage Cargo Pants — Black',
      category: 'CARGO PANTS',
      priceUZS: 680000,
      description:
        'Wide-leg utility cargo trousers tailored from dense cotton ripstop twill. Sculpted bellow pockets carry full-length woven Uzbek ikat side panels.',
      fabricDetails: '98% Cotton Twill, 2% Elastane · 340gsm · Woven ikat side seams',
      images: [
        { url: IMG_CARGO_BLACK, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CAT_CARGO, label: 'On Model', objectPosition: 'center center', fit: 'cover' },
        { url: IMG_CARGO_CREAM, label: 'Cream Edition', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CARGO_BURGUNDY, label: 'Burgundy Edition', objectPosition: 'center center', fit: 'contain' },
      ],
      colors: [
        { name: 'Deep Black', hex: '#151515' },
        { name: 'Cream', hex: '#E9E2D5' },
        { name: 'Burgundy', hex: '#641F2C' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 5, S: 9, M: 15, L: 13, XL: 6, XXL: 2 },
      isNew: false,
      isBestSeller: true,
      popularityScore: 94,
      createdAt: '2026-11-22T10:00:00.000Z',
    },
    {
      id: 'prod-signature-tee-cream',
      slug: 'signature-oversized-tee-cream',
      name: 'Signature Oversized Tee — Cream',
      category: 'T-SHIRTS',
      priceUZS: 390000,
      description:
        'Warm unbleached limestone cream oversized tee with an asymmetric black-and-cream ikat woven flank and embroidered girih medallion.',
      fabricDetails: '100% Organic Uzbek Cotton · 290gsm · Woven side ikat splice',
      images: [
        { url: IMG_TEE_CREAM, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_MODEL_4, label: 'On Model', objectPosition: 'center 25%', fit: 'cover' },
        { url: IMG_TEE_GREEN, label: 'Forest Green Edition', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_DETAIL_IKAT, label: 'Ikat Weave Detail', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Cream', hex: '#E9E2D5' },
        { name: 'Forest Green', hex: '#172B24' },
        { name: 'Burgundy', hex: '#641F2C' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 8, S: 14, M: 20, L: 15, XL: 10, XXL: 5 },
      isNew: true,
      isBestSeller: false,
      popularityScore: 89,
      createdAt: '2026-11-25T10:00:00.000Z',
    },
    {
      id: 'prod-heritage-zip-jacket-navy',
      slug: 'heritage-zip-jacket-navy',
      name: 'Heritage Zip Jacket — Navy',
      category: 'JACKETS',
      priceUZS: 940000,
      description:
        'Boxy cropped workwear jacket in deep midnight navy canvas with woven ikat sleeves, geometric hem trim, and statement back diamond motif.',
      fabricDetails: '100% Heavy Cotton Canvas · 420gsm · Woven geometric waistband & ikat sleeves',
      images: [
        { url: IMG_JACKET_NAVY, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CAT_JACKETS, label: 'Back Motif On Model', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_MODEL_3, label: 'Full Look', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_DETAIL_TRIM, label: 'Hem Trim Detail', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Midnight Navy', hex: '#1A2438' },
        { name: 'Deep Black', hex: '#151515' },
        { name: 'Cream', hex: '#E9E2D5' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 3, S: 7, M: 10, L: 9, XL: 4, XXL: 2 },
      isNew: true,
      isBestSeller: true,
      popularityScore: 92,
      createdAt: '2026-11-27T10:00:00.000Z',
    },
    {
      id: 'prod-patterned-baggy-jeans',
      slug: 'patterned-baggy-jeans-dark-blue',
      name: 'Patterned Baggy Jeans — Dark Blue',
      category: 'JEANS',
      priceUZS: 760000,
      description:
        'Relaxed wide-cut 14oz selvedge denim finished with full-length Uzbek ikat woven side stripes and contrast heritage bartack stitching.',
      fabricDetails: '100% 14oz Selvedge Cotton Denim · Woven ikat side stripe',
      images: [
        { url: IMG_JEANS_INDIGO, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CAT_JEANS, label: 'On Model', objectPosition: 'center center', fit: 'cover' },
        { url: IMG_MODEL_6, label: 'Full Look', objectPosition: 'center 65%', fit: 'cover' },
        { url: IMG_DETAIL_IKAT, label: 'Side Weave Detail', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Dark Blue Indigo', hex: '#1D283A' },
        { name: 'Deep Black', hex: '#151515' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 4, S: 8, M: 12, L: 11, XL: 5, XXL: 3 },
      isNew: false,
      isBestSeller: true,
      popularityScore: 91,
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'prod-ikat-diamond-tee-navy',
      slug: 'ikat-diamond-oversized-tee-navy',
      name: 'Ikat Diamond Oversized Tee — Navy',
      category: 'T-SHIRTS',
      priceUZS: 440000,
      description:
        'Architectural midnight navy oversized tee centered with a bold Margilan diamond ikat motif and geometric girih cuff bands.',
      fabricDetails: '100% Organic Uzbek Cotton · 290gsm · Jacquard diamond weave & sleeve bands',
      images: [
        { url: IMG_TEE_NAVY_DIAMOND, label: 'Front Studio', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_MODEL_6, label: 'On Model', objectPosition: 'center 25%', fit: 'cover' },
        { url: IMG_HOODIE_NAVY, label: 'Companion Hoodie', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_DETAIL_TRIM, label: 'Sleeve Band Detail', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Midnight Navy', hex: '#1A2438' },
        { name: 'Deep Black', hex: '#151515' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 5, S: 11, M: 14, L: 12, XL: 7, XXL: 4 },
      isNew: true,
      isBestSeller: true,
      popularityScore: 90,
      createdAt: '2026-11-29T08:00:00.000Z',
    },
    {
      id: 'prod-heritage-zip-jacket-cream',
      slug: 'heritage-zip-jacket-cream',
      name: 'Heritage Zip Jacket — Cream & Black',
      category: 'JACKETS',
      priceUZS: 960000,
      description:
        'Structured heavyweight canvas zip blouson pairing unbleached cream cotton with contrasting black-and-bone ikat panel work and girih chest emblem.',
      fabricDetails: '100% Heavy Cotton Canvas · 420gsm · Two-way antique metal zip',
      images: [
        { url: IMG_JACKET_CREAM, label: 'Cream Edition', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_JACKET_BLACK, label: 'Black Edition', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_MODEL_5, label: 'Styled Look', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_DETAIL_EMBLEM, label: 'Crest Detail', objectPosition: 'center center', fit: 'cover' },
      ],
      colors: [
        { name: 'Cream', hex: '#E9E2D5' },
        { name: 'Deep Black', hex: '#151515' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 4, S: 6, M: 9, L: 8, XL: 5, XXL: 2 },
      isNew: true,
      isBestSeller: false,
      popularityScore: 88,
      createdAt: '2026-11-30T10:00:00.000Z',
    },
    {
      id: 'prod-samarkand-atelier-set',
      slug: 'samarkand-atelier-matching-set',
      name: 'Samarkand Atelier Matching Set',
      category: 'FULL COLLECTION',
      priceUZS: 1390000,
      description:
        'Complete architectural pairing uniting our heavyweight ikat statement top with full-length ikat-striped utility cargo trousers.',
      fabricDetails: 'Two-piece curated set · Heavyweight cotton knit + 340gsm twill cargo',
      images: [
        { url: IMG_MODELS_TRIO_LEFT, label: 'Campaign Look', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_HERO_MODELS, label: 'Full Lineup', objectPosition: 'center top', fit: 'cover' },
        { url: IMG_HOODIE_GREEN, label: 'Hoodie Piece', objectPosition: 'center center', fit: 'contain' },
        { url: IMG_CARGO_BLACK, label: 'Cargo Piece', objectPosition: 'center center', fit: 'contain' },
      ],
      colors: [
        { name: 'Forest Green / Black', hex: '#172B24' },
        { name: 'Burgundy / Black', hex: '#641F2C' },
        { name: 'Cream / Navy', hex: '#E9E2D5' },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: { XS: 2, S: 5, M: 8, L: 6, XL: 3, XXL: 1 },
      isNew: true,
      isBestSeller: false,
      popularityScore: 87,
      createdAt: '2026-11-29T10:00:00.000Z',
    },
  ];

  const settings: SiteSettings = {
    brandName: 'NAQSH',
    tagline: 'Uzbek Heritage. Modern Style.',
    heroHeadline: 'UZBEK HERITAGE.\nMODERN STYLE.',
    heroSubtitle:
      'Tradition reimagined for a new generation. Discover contemporary streetwear inspired by the beauty of Uzbek culture.',
    heroCaption: 'UNISEX · OVERSIZED · STREETWEAR',
    heroBannerImage: IMG_HERO_MODELS,
    promoHeadline: 'NOT JUST CLOTHING.\nA STATEMENT OF IDENTITY.',
    promoImage: IMG_HERO_MODELS,
    storyHeadline: 'ROOTED IN HERITAGE. BUILT FOR THE FUTURE.',
    storyParagraph1:
      'Our identity begins with the rich patterns, craftsmanship, and visual traditions of Uzbekistan. We reinterpret these elements through modern silhouettes, oversized fits, and everyday streetwear.',
    storyParagraph2:
      'Every piece represents a connection between our roots and the next generation.',
    storyImage: IMG_MODELS_TRIO_RIGHT,
    storeAddress: '',
    storeCity: 'Tashkent',
    storeLat: null,
    storeLng: null,
    locationConfigured: false,
    openingHours: 'Daily · 10:00 – 21:00',
    contactPhone: '+998 71 200 00 00',
    telegramHandle: '@naqsh_atelier',
    instagramHandle: '@naqsh.atelier',
    instagramUrl: 'https://instagram.com/naqsh.atelier',
    supportEmail: 'atelier@naqsh.uz',
    deliveryMethods: [
      {
        id: 'home',
        label: 'Home Delivery',
        description: 'Door-to-door standard delivery across Uzbekistan',
        feeUZS: 35000,
        eta: '1–3 business days',
      },
      {
        id: 'courier',
        label: 'Express Courier',
        description: 'Same-day dedicated courier dispatch in city limits',
        feeUZS: 60000,
        eta: '3–6 hours',
      },
      {
        id: 'pickup',
        label: 'Store Pickup',
        description: 'Collect your packed order directly from our showroom',
        feeUZS: 0,
        eta: 'Ready within 2 hours',
      },
    ],
    deliveryRegions: [
      { id: 'tashkent', name: 'Tashkent', extraFeeUZS: 0, eta: 'Same / Next Day' },
      { id: 'samarkand', name: 'Samarkand', extraFeeUZS: 25000, eta: '1–2 Days' },
      { id: 'bukhara', name: 'Bukhara', extraFeeUZS: 30000, eta: '2–3 Days' },
      { id: 'andijan', name: 'Andijan', extraFeeUZS: 30000, eta: '2–3 Days' },
      { id: 'namangan', name: 'Namangan', extraFeeUZS: 30000, eta: '2–3 Days' },
      { id: 'fergana', name: 'Fergana', extraFeeUZS: 30000, eta: '2–3 Days' },
      { id: 'other', name: 'Other Uzbekistan regions', extraFeeUZS: 40000, eta: '3–4 Days' },
    ],
    updatedAt: now,
  };

  const discountCodes: DiscountCode[] = [
    { code: 'NAQSH10', type: 'percent', value: 10, minOrderUZS: 300000, active: true },
    { code: 'HERITAGE50', type: 'fixed', value: 50000, minOrderUZS: 500000, active: true },
  ];

  return {
    adminPasswordHash: null,
    products,
    orders: [],
    customers: [],
    discountCodes,
    newsletter: [],
    settings,
  };
}

let cachedDb: StoreDatabase | null = null;

function writeJsonAtomic(dir: string, data: StoreDatabase): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = path.resolve(dir, 'store.json');
  const tmpFile = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, filePath);
}

export function readDb(): StoreDatabase {
  if (cachedDb) return cachedDb;

  const writableFile = path.resolve(getWritableDataDir(), 'store.json');
  if (fs.existsSync(writableFile)) {
    try {
      const raw = fs.readFileSync(writableFile, 'utf8');
      cachedDb = JSON.parse(raw) as StoreDatabase;
      return cachedDb;
    } catch {
      // Fall through to bundled or fresh seed
    }
  }

  if (writableFile !== BUNDLED_DB_FILE && fs.existsSync(BUNDLED_DB_FILE)) {
    try {
      const raw = fs.readFileSync(BUNDLED_DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreDatabase;
      writeDb(parsed);
      return parsed;
    } catch {
      // Fall through to fresh seed
    }
  }

  const seeded = createSeedDatabase();
  writeDb(seeded);
  return seeded;
}

export function writeDb(next: StoreDatabase): StoreDatabase {
  cachedDb = next;
  const targetDir = getWritableDataDir();
  try {
    writeJsonAtomic(targetDir, next);
  } catch {
    const fallbackDir = path.join(os.tmpdir(), 'naqsh-data');
    if (fallbackDir !== targetDir) {
      try {
        writeJsonAtomic(fallbackDir, next);
      } catch {
        // Keep in-memory cache if filesystem is strictly unavailable
      }
    }
  }
  return next;
}
