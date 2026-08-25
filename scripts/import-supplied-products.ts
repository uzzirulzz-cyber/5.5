import 'dotenv/config';
import { db, Product } from '../server/db.ts';

type Currency = 'USD' | 'EUR' | 'GBP' | 'AED' | 'PKR' | 'TRY' | 'JPY' | 'AUD' | 'BRL' | 'COP' | 'MXN';
type Row = { name: string; currency: Currency; final: number | null; sourceRow: string };

const rows: Row[] = [
  { name: 'Adobe Creative Cloud Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 9.28, sourceRow: '51' },
  { name: 'Adobe Creative Cloud Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 11.05, sourceRow: '52' },
  { name: 'Adobe Creative Cloud Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 75.76, sourceRow: '53' },
  { name: 'Adobe subscription 1 month Account', currency: 'USD', final: 62.30, sourceRow: '54' },
  { name: 'Adobe Creative Cloud Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: 88.96, sourceRow: '55' },
  { name: 'Adobe Creative Cloud Subscription 1 Month — Key (Global)', currency: 'USD', final: 12.86, sourceRow: '56' },
  { name: 'Adobe Express Premium 1 Month Subscription — Private Account (Global)', currency: 'USD', final: 22.28, sourceRow: '57' },
  { name: '5Glive IPTV Premium Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 1.95, sourceRow: '1' },
  { name: '5Glive IPTV Premium Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 2.59, sourceRow: '2' },
  { name: '5Glive IPTV Premium Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 2.60, sourceRow: '3' },
  { name: '5Glive IPTV Premium Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 2.99, sourceRow: '4' },
  { name: '5Glive IPTV Premium Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 3.19, sourceRow: '5' },
  { name: '5Glive IPTV Premium Subscription 6 Months — Private Account (Global)', currency: 'USD', final: 12.99, sourceRow: '6' },
  { name: '5Glive IPTV Premium Subscription 6 Months — Private Account (Global)', currency: 'USD', final: 14.39, sourceRow: '7' },
  { name: '5Glive IPTV Premium Subscription 12 Months — Private Account (Global)', currency: 'USD', final: 24.57, sourceRow: '8' },
  { name: 'NFLX 4K UHD Premium Shared 1 Month Account', currency: 'USD', final: 0.98, sourceRow: '1' },
  { name: 'NFLX 4K UHD Premium Shared 1 Month Account', currency: 'USD', final: 1.30, sourceRow: '2' },
  { name: 'NFLX 4K UHD Premium Shared 1 Month Account', currency: 'USD', final: 1.95, sourceRow: '3' },
  { name: 'NFLX 4K UHD Premium Personal 1 Month Account', currency: 'USD', final: 3.90, sourceRow: '4' },
  { name: 'NFLX Gift Card USD 15 (US)', currency: 'USD', final: 19.50, sourceRow: '15' },
  { name: 'NFLX Gift Card USD 20 (US)', currency: 'USD', final: 26.00, sourceRow: '16' },
  { name: 'NFLX Gift Card USD 25 (US)', currency: 'USD', final: 32.50, sourceRow: '17' },
  { name: 'NFLX Gift Card USD 30 (US)', currency: 'USD', final: 39.00, sourceRow: '18' },
  { name: 'NFLX Gift Card USD 50 (US)', currency: 'USD', final: 65.00, sourceRow: '19' },
  { name: 'NFLX Gift Card USD 60 (US)', currency: 'USD', final: 78.00, sourceRow: '20' },
  { name: 'NFLX Gift Card USD 100 (US)', currency: 'USD', final: 130.00, sourceRow: '21' },
  { name: 'NFLX Gift Card EUR 25 (EU)', currency: 'EUR', final: 32.50, sourceRow: '22' },
  { name: 'NFLX Gift Card EUR 30 (EU)', currency: 'EUR', final: 39.00, sourceRow: '23' },
  { name: 'NFLX Gift Card EUR 35 (EU)', currency: 'EUR', final: 45.50, sourceRow: '24' },
  { name: 'NFLX Gift Card EUR 40 (EU)', currency: 'EUR', final: 52.00, sourceRow: '25' },
  { name: 'NFLX Gift Card EUR 45 (EU)', currency: 'EUR', final: 58.50, sourceRow: '26' },
  { name: 'NFLX Gift Card EUR 50 (EU)', currency: 'EUR', final: 65.00, sourceRow: '27' },
  { name: 'NFLX Gift Card EUR 75 (EU)', currency: 'EUR', final: 97.50, sourceRow: '28' },
  { name: 'NFLX Gift Card EUR 100 (EU)', currency: 'EUR', final: 130.00, sourceRow: '29' },
  { name: 'NFLX Gift Card EUR 25 (FR)', currency: 'EUR', final: 32.50, sourceRow: '30' },
  { name: 'NFLX Gift Card EUR 25 (PT)', currency: 'EUR', final: 32.50, sourceRow: '31' },
  { name: 'NFLX Gift Card EUR 50 (DE)', currency: 'EUR', final: 65.00, sourceRow: '32' },
  { name: 'NFLX Gift Card GBP 25 (UK)', currency: 'GBP', final: 32.50, sourceRow: '33' },
  { name: 'NFLX Gift Card TRY 750 (TR)', currency: 'TRY', final: 975.00, sourceRow: '34' },
  { name: 'NFLX Gift Card JPY 5,000 (JP)', currency: 'JPY', final: 6500.00, sourceRow: '35' },
  { name: 'NFLX Gift Card AUD 30 (AU)', currency: 'AUD', final: 39.00, sourceRow: '36' },
  { name: 'NFLX Gift Card AUD 50 (AU)', currency: 'AUD', final: 65.00, sourceRow: '37' },
  { name: 'NFLX Gift Card BRL 35 (BR)', currency: 'BRL', final: 45.50, sourceRow: '38' },
  { name: 'NFLX Gift Card BRL 50 (BR)', currency: 'BRL', final: 65.00, sourceRow: '39' },
  { name: 'NFLX Gift Card BRL 60 (BR)', currency: 'BRL', final: 78.00, sourceRow: '40' },
  { name: 'NFLX Gift Card BRL 70 (BR)', currency: 'BRL', final: 91.00, sourceRow: '41' },
  { name: 'NFLX Gift Card BRL 75 (BR)', currency: 'BRL', final: 97.50, sourceRow: '42' },
  { name: 'NFLX Gift Card BRL 100 (BR)', currency: 'BRL', final: 130.00, sourceRow: '43' },
  { name: 'NFLX Gift Card BRL 200 (BR)', currency: 'BRL', final: 260.00, sourceRow: '44' },
  { name: 'NFLX Gift Card COP 20,000 (CO)', currency: 'COP', final: 26000.00, sourceRow: '45' },
  { name: 'NFLX Gift Card COP 30,000 (CO)', currency: 'COP', final: 39000.00, sourceRow: '46' },
  { name: 'NFLX Gift Card COP 35,000 (CO)', currency: 'COP', final: 45500.00, sourceRow: '47' },
  { name: 'NFLX Gift Card COP 40,000 (CO)', currency: 'COP', final: 52000.00, sourceRow: '48' },
  { name: 'NFLX Gift Card COP 50,000 (CO)', currency: 'COP', final: 65000.00, sourceRow: '49' },
  { name: 'NFLX Gift Card MXN 500 (MX)', currency: 'MXN', final: 650.00, sourceRow: '50' },
  { name: 'NFLX Gift Card MXN 750 (MX)', currency: 'MXN', final: 975.00, sourceRow: '51' },
  { name: 'Sptfy Gift Card USD 60 (US)', currency: 'USD', final: 78.00, sourceRow: '52' },
  { name: 'Sptfy Gift Card EUR 60 (NL)', currency: 'EUR', final: 78.00, sourceRow: '53' },
  { name: 'Hulu Gift Card USD 30 (US)', currency: 'USD', final: 39.00, sourceRow: '54' },
  { name: 'Hulu Gift Card USD 50 (US)', currency: 'USD', final: 65.00, sourceRow: '55' },
  { name: 'Hulu Gift Card USD 100 (US)', currency: 'USD', final: 130.00, sourceRow: '56' },
  { name: 'CapCut Pro Subscription (iOS, Android, PC) 1 Month — Private Account (Global)', currency: 'USD', final: 1.43, sourceRow: '1' },
  { name: 'CapCut Pro Subscription (iOS, Android, PC) 1 Month — Private Account (Global)', currency: 'USD', final: 3.00, sourceRow: '2' },
  { name: 'CapCut Pro Subscription (Browser, PC) 1 Month — Private Account (Global)', currency: 'USD', final: 8.92, sourceRow: '3' },
  { name: 'CapCut Team Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 11.06, sourceRow: '4' },
  { name: 'CapCut Pro Subscription 1 Month (US)', currency: 'USD', final: 11.70, sourceRow: '5' },
  { name: 'CapCut Pro Subscription 1 Month (US)', currency: 'USD', final: 80.22, sourceRow: '6' },
  { name: 'CapCut Pro Subscription 1 Month (EU)', currency: 'USD', final: 20.79, sourceRow: '7' },
  { name: 'CapCut Pro Subscription 1 Month (EU)', currency: 'USD', final: 133.61, sourceRow: '8' },
  { name: 'CapCut Standard Subscription 1 Month (US)', currency: 'USD', final: 44.47, sourceRow: '9' },
  { name: 'CapCut Standard Subscription 1 Month (EU)', currency: 'USD', final: 71.21, sourceRow: '10' },
  { name: 'CapCut Standard Subscription 1 Month (UK)', currency: 'USD', final: 89.05, sourceRow: '11' },
  { name: 'CapCut Pro Subscription 1 Month (UK)', currency: 'USD', final: 133.61, sourceRow: '12' },
  { name: 'Gmail Phone Verified Account', currency: 'USD', final: 0.25, sourceRow: '13' },
  { name: 'Outlook Phone Verified Account', currency: 'USD', final: 0.17, sourceRow: '14' },
  { name: 'Hotmail Phone Verified Account', currency: 'USD', final: 0.18, sourceRow: '15' },
  { name: 'Hotmail New Account', currency: 'USD', final: 0.18, sourceRow: '16' },
  { name: 'Mail New Account', currency: 'USD', final: 0.35, sourceRow: '17' },
  { name: 'Firstmail New Account', currency: 'USD', final: 0.09, sourceRow: '18' },
  { name: 'GMX Email New Account', currency: 'USD', final: 0.81, sourceRow: '19' },
  { name: 'GMX Email 1 Month+ Account', currency: 'USD', final: 1.60, sourceRow: '20' },
  { name: 'Rambler Mail New Account', currency: 'USD', final: 0.18, sourceRow: '21' },
  { name: 'Offlive New Account', currency: 'USD', final: null, sourceRow: '22' },
  { name: 'Google AI Pro 5TB + Gemini Advanced Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 8.92, sourceRow: '23' },
  { name: 'Google AI Pro Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: 9.31, sourceRow: '24' },
  { name: 'Google AI Ultra Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: null, sourceRow: '25' },
  { name: 'Google AI Ultra Subscription 1 Month — Private Account (Global)', currency: 'USD', final: null, sourceRow: '26' },
  { name: 'Google AI Ultra Subscription 30TB 1 Month — Private Account (Global)', currency: 'USD', final: null, sourceRow: '27' },
  { name: 'Google Storage 5 TB Subscription 1 Month — Activation Link (Global)', currency: 'USD', final: 4.46, sourceRow: '28' },
  { name: 'Cursor AI Pro Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 31.20, sourceRow: '34' },
  { name: 'Cursor AI Pro Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 30.98, sourceRow: '35' },
  { name: 'Cursor AI Pro+ Plan Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 436.77, sourceRow: '36' },
  { name: 'Cursor AI Ultra Plan Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 1069.64, sourceRow: '37' },
  { name: 'Claude Pro Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: 7.61, sourceRow: '38' },
  { name: 'Claude Pro Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: 12.99, sourceRow: '39' },
  { name: 'Claude Pro Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 157.17, sourceRow: '40' },
  { name: 'Claude Pro Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 204.92, sourceRow: '41' },
  { name: 'Grok SuperGrok Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 9.75, sourceRow: '42' },
  { name: 'Grok SuperGrok Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 23.39, sourceRow: '43' },
  { name: 'Grok SuperGrok Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 27.30, sourceRow: '44' },
  { name: 'Grok SuperGrok Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 36.39, sourceRow: '45' },
  { name: 'Lovable AI Pro Subscription 1 Month — Private Account (Global)', currency: 'USD', final: 8.92, sourceRow: '46' },
  { name: 'Leonardo AI 1 Month Account', currency: 'USD', final: null, sourceRow: '47' },
  { name: 'HeyGen Team Plan Subscription 1 Month — Shared Account (Global)', currency: 'USD', final: null, sourceRow: '48' },
  { name: 'OpenArt AI Wonder Subscription 1 Month — Private Account (Global)', currency: 'USD', final: null, sourceRow: '49' },
  { name: 'Replit Core Subscription 1 Month — Private Account (Global)', currency: 'USD', final: null, sourceRow: '50' },
];

const rates: Record<Currency, number> = {
  USD: 1,
  EUR: Number(process.env.PLAYBEAT_USD_PER_EUR || 1.09),
  GBP: Number(process.env.PLAYBEAT_USD_PER_GBP || 1.27),
  AED: Number(process.env.PLAYBEAT_USD_PER_AED || 0.2723),
  PKR: Number(process.env.PLAYBEAT_USD_PER_PKR || 0.00357),
  TRY: Number(process.env.PLAYBEAT_USD_PER_TRY || 0.0305),
  JPY: Number(process.env.PLAYBEAT_USD_PER_JPY || 0.0068),
  AUD: Number(process.env.PLAYBEAT_USD_PER_AUD || 0.65),
  BRL: Number(process.env.PLAYBEAT_USD_PER_BRL || 0.18),
  COP: Number(process.env.PLAYBEAT_USD_PER_COP || 0.00025),
  MXN: Number(process.env.PLAYBEAT_USD_PER_MXN || 0.058),
};

const imageByBrand: Record<string, string> = {
  Adobe: 'https://commons.wikimedia.org/wiki/Special:FilePath/Adobe_Corporate_logo.svg',
  '5Glive': 'https://commons.wikimedia.org/wiki/Special:FilePath/Television_icon.svg',
  NFLX: 'https://commons.wikimedia.org/wiki/Special:FilePath/Netflix_2015_logo.svg',
  Sptfy: 'https://commons.wikimedia.org/wiki/Special:FilePath/Spotify_logo_without_text.svg',
  Hulu: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hulu_Logo.svg',
  CapCut: 'https://commons.wikimedia.org/wiki/Special:FilePath/CapCut_logo.svg',
  Gmail: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gmail_icon_(2020).svg',
  Outlook: 'https://commons.wikimedia.org/wiki/Special:FilePath/Microsoft_Outlook_2013-2019_logo.svg',
  Hotmail: 'https://commons.wikimedia.org/wiki/Special:FilePath/Outlook.com_icon.svg',
  Google: 'https://commons.wikimedia.org/wiki/Special:FilePath/Google_%22G%22_Logo.svg',
  Cursor: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cursor_Logo.svg',
  Claude: 'https://commons.wikimedia.org/wiki/Special:FilePath/Claude_AI_logo.svg',
  Grok: 'https://commons.wikimedia.org/wiki/Special:FilePath/Grok-logo.svg',
};

function imageFor(name: string): string[] {
  const brand = Object.keys(imageByBrand).find(key => name.startsWith(key));
  return brand ? [imageByBrand[brand]] : [];
}

function categoryFor(name: string): string {
  if (name.includes('IPTV')) return 'IPTV Streams';
  if (name.includes('Gift Card')) return 'Gift Cards';
  if (name.includes('Adobe') || name.includes('CapCut')) return 'Creative Tools';
  if (name.includes('Mail') || name.includes('Gmail') || name.includes('Outlook') || name.includes('Hotmail') || name.includes('Account')) return 'Accounts';
  if (name.includes('AI') || name.includes('Claude') || name.includes('Grok') || name.includes('Cursor') || name.includes('HeyGen') || name.includes('OpenArt') || name.includes('Replit')) return 'AI Tools';
  if (name.includes('Hulu') || name.includes('NFLX') || name.includes('Sptfy')) return 'Streaming';
  return 'Digital Products';
}

const seen = new Set<string>();
const now = new Date().toISOString();
const products: Product[] = [];
for (const row of rows) {
  const key = `${row.name}|${row.currency}|${row.final ?? 'unpriced'}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const usd = row.final === null ? undefined : Math.round(row.final * rates[row.currency] * 100) / 100;
  const price = usd ?? 0;
  products.push({
    id: `prod_import_${products.length + 1}`,
    title: row.name,
    slug: `${row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${row.sourceRow}`,
    description: `Product listing supplied by PlayBeat catalog import. Source row ${row.sourceRow}.`,
    category: categoryFor(row.name),
    brand: row.name.split(' ')[0],
    sku: `PB-IMP-${String(products.length + 1).padStart(4, '0')}`,
    price,
    costPrice: usd ?? 0,
    stock: 0,
    availability: 'out_of_stock',
    status: 'draft',
    tags: ['Imported', row.currency],
    seoTitle: row.name,
    seoDescription: row.name,
    images: imageFor(row.name),
    variants: [],
    customFields: [{ key: 'Source currency', value: row.currency }, { key: 'Source row', value: row.sourceRow }],
    isDigital: true,
    createdAt: now,
    updatedAt: now,
    currency: 'USD',
    prices: usd === undefined ? {} : {
      USD: usd,
      PKR: Math.round(usd / rates.PKR * 100) / 100,
      AED: Math.round(usd / rates.AED * 100) / 100,
      GBP: Math.round(usd / rates.GBP * 100) / 100,
    },
    source: 'supplied-csv-attachments',
  });
}

db.getDb().products = [...products, ...db.getDb().products.filter(product => product.source !== 'supplied-csv-attachments')];
db.provisionAdminFromEnvironment();
db.save();
console.log(`Imported ${products.length} supplied catalog products; ${products.filter(product => product.price > 0).length} priced and ${products.filter(product => product.price === 0).length} awaiting price configuration.`);
