/**
 * Multi-source public catalog thumbnail harvester for Restricted Studio.
 *
 * Strictly uses open, non-WAF public endpoints only (never bypasses WAF / Cloudflare challenges):
 *  1. Open official FiveM creator storefronts (fiv3devs.com, quasar-store.com, wasabiscripts.com,
 *     jgscripts.com, 17movement.net, tstudio3d.com, rcore.cz, lbscripts.com)
 *  2. Official Cfx.re Discourse Releases JSON API (forum.cfx.re FiveM + RedM releases & tags)
 *  3. GTA5-Mods.com public listings (vehicles, maps, weapons, player/EUP)
 *  4. Wikipedia / Wikimedia Commons batch PageImages API for exact real-world vehicle models
 *
 * Outputs: lib/catalog-images.json (Record<catalogId, verifiedHttpsImageUrl>)
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CATALOG_PATH = path.join(ROOT, 'lib', 'catalog-data.json');
const OUTPUT_PATH = path.join(ROOT, 'lib', 'catalog-images.json');
const CACHE_PATH = path.join(ROOT, '.data', 'image-harvest-cache.json');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const WIKI_UA = 'RestrictedStudioCatalogBot/1.0 (https://www.restrictedstudio.shop; info@restrictedstudio.shop)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FEATURED_IDS = [
  'RS-CAT-0013', 'RS-CAT-0011', 'RS-CAT-0046', 'RS-CAT-0022',
  'RS-CAT-0001', 'RS-CAT-0005', 'RS-CAT-0356', 'RS-CAT-0258',
  'RS-CAT-0201', 'RS-CAT-0017', 'RS-CAT-0028', 'RS-CAT-0032',
  'RS-CAT-0009', 'RS-CAT-0015', 'RS-CAT-0043', 'RS-CAT-0128',
];

const VERIFIED_OFFICIAL_FEATURED = {
  'RS-CAT-0013': 'https://docs.lbscripts.com/images/scripts/phone.webp', // official docs.lbscripts.com/phone/ (corp=null)
  'RS-CAT-0011': 'https://i.shgcdn.com/aef4ff24-2f0c-4935-980f-52b33404d00b/-/format/auto/-/preview/3000x3000/-/quality/lighter/', // official gabzv.com
  'RS-CAT-0022': 'https://forum-cfx-re.akamaized.net/optimized/5X/5/4/a/9/54a9e7f1295a9e48e17e5d3df52f7eec38e15c04_2_1024x615.jpeg', // Cfx.re t/5383951 UM Ronin Multicharacter
  'RS-CAT-0356': 'https://forum-cfx-re.akamaized.net/optimized/4X/f/0/8/f08a8a616456831eb6ac29e1045b72f015add1ed_2_1024x576.jpeg', // Cfx.re t/5045132 @RTX_Dev Water Park
  'RS-CAT-0258': 'https://forum-cfx-re.akamaized.net/optimized/4X/c/7/f/c7f12f4bcea9f8dc09483935a19baf9e355ea340_2_1024x576.jpeg', // Cfx.re t/5131555 @LesDiables Pillbox Hospital
  'RS-CAT-0201': 'https://forum-cfx-re.akamaized.net/optimized/4X/1/8/0/180d4339800a320cd204b4f60964a4f79b440d3c_2_690x496.png', // Cfx.re t/4751646 okokBanking static PNG
  'RS-CAT-0028': 'https://forum-cfx-re.akamaized.net/optimized/5X/4/7/e/0/47e08df66054863548769e44fdbf194273dcbed4_2_1024x479.jpeg', // Cfx.re t/5346410 @GTAWiseGuy ONX Police EMS Pack
  'RS-CAT-0032': 'https://forum-cfx-re.akamaized.net/optimized/5X/e/4/8/e/e48e50a1ddcb73ff76d69180a257a7045e7ab093_2_1024x512.jpeg', // Cfx.re t/5373111 @Gabz Lore-Friendly Vehicles
  'RS-CAT-0009': 'https://forum-cfx-re.akamaized.net/optimized/4X/4/0/5/405e15911ead91267e04da5fb63b2dc6176aca59_2_1024x576.jpeg', // Cfx.re t/2706039 @JulyGee EUP Pack
};

const KNOWN_CREATORS = new Set([
  'fiv3devs', 'fivedevs', 'gabz', 'k4mb1', '0r', '0resmon', '17mov', '17movement',
  'codem', 'okok', 'jg', 'jgscripts', 'quasar', 'qs', 'wasabi', 'rcore', 'tstudio',
  'nteam', 'brunx', 'kiiya', 'bzzz', 'molo', 'brofx', 'oxlyn', 'pscripts', 'rtx',
  'vms', 'spooni', 'patoche', 'doitdigital', 'kingmaps', 'prompt', 'jaksam', 'lb',
  'um', 'diables', 'onx', 'nopixel', 'ak47', 'jakers', 'a19', 'shelby', 'micky',
  'artex', 'crux', 'jamaring', 'troopercorentin', 'rfc', 'energy', 'destro1d',
  'iakko', 'malipita', 'freedmanh', 'shmann', 'raynex', 'pablito', 'badboss',
  'flame', 'metwu3d', 'harvinoiid', 'ikx3', 'rmod', 'kuzquality', 'london',
  'prodigy', 'soloty', 'julygee', 'ziaders', 'ox', 'wasabiscripts', 'lbscripts',
  'randolio', 'renzu', 'brutal', 'cd', 'tk', 'tgiann', 'origen', 'izzy', 's1n',
  'envi', 'pickle', 'sn', 'av', 'gfx', 'op', 'bit', 'boii', 'jim', 'ps', 'md',
  'polomaps', 'map4all', 'richards', 'wxmaps', 'patamods', 'marimon', 'hane',
  'prentiss', 'aegon', 'noosemaps', 'mxc', 'khan', 'whiteboyzcustomz', 'kuzquality',
  'drc', 'stg', 'sm3d', 'im3d', 'forge', '3dmarket', 'heisenberg', 'gigz',
  'shmanworks', 'tazio', 'lilwesyy', 'brocode', 'moddex', 'vers',
]);

const CREATOR_ALIASES = {
  '0resmon': '0r',
  '17movement': '17mov',
  'jgscripts': 'jg',
  'wasabiscripts': 'wasabi',
  'fivedevs': 'fiv3devs',
  'qs': 'quasar',
  'lbscripts': 'lb',
  'tstudio3d': 'tstudio',
  'k4mb1maps': 'k4mb1',
  'do it digital': 'doitdigital',
  'fiv3 devs': 'fiv3devs',
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'by', 'of', 'in', 'on', 'to', 'a', 'an', 'at', 'or',
  'fivem', 'redm', 'gtav', 'gta5', 'gta', 'paid', 'free', 'release', 'script', 'scripts',
  'system', 'mlo', 'ymap', 'map', 'maps', 'interior', 'interiors', 'pack', 'package', 'bundle',
  'esx', 'qb', 'qbcore', 'qbox', 'qbx', 'standalone', 'vrp', 'ox', 'custom',
  'v1', 'v2', 'v3', 'v4', 'v5', 'v10', 'v20', '20', '30', '40', 'update', 'remastered',
  'edition', 'pro', 'advanced', 'ultimate', 'complete', 'all', 'new', 'open', 'source',
  'debadged', 'unbranded', 'lore', 'friendly', 'lorefriendly', 'addon', 'add', 'replace',
  'tuning', 'livery', 'liveries', 'parts', 'animated', 'lights', 'light', 'wip', 'escrow',
  'shop', 'store', 'studio', 'studios', 'dev', 'devs', 'mods', 'mod', 'design', 'designs',
  'inspired', 'extended', 'props', 'addon', 'bundle', 'collection', 'job', 'jobs',
  '1', '2', '3', '4', '5', '6', '10', '2010', '2011', '2012', '2013', '2014', '2015',
  '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026',
]);

function normalizeText(raw) {
  let s = String(raw || '').toLowerCase();
  s = s
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/á|à|â|ä/g, 'a').replace(/é|è|ê|ë/g, 'e').replace(/ó|ò|ô/g, 'o');
  for (const [k, v] of Object.entries(CREATOR_ALIASES)) {
    s = s.replace(new RegExp(`\\b${k.replace(/\s+/g, '\\s+')}\\b`, 'g'), v);
  }
  s = s.replace(/\[[^\]]*\]/g, ' ');
  s = s.replace(/[^a-z0-9]+/g, ' ').trim();
  s = s.replace(/\bscarpyard\b/g, 'scrapyard');
  // Merge multi-word proper location/compound phrases into single tokens to avoid spurious 2-token collisions
  s = s
    .replace(/\blos santos\b/g, 'lossantos')
    .replace(/\bsandy shores\b/g, 'sandyshores')
    .replace(/\bpaleto bay\b/g, 'paletobay')
    .replace(/\bmission row\b/g, 'missionrow')
    .replace(/\bvinewood hills\b/g, 'vinewoodhills')
    .replace(/\bvanilla unicorn\b/g, 'vanillaunicorn')
    .replace(/\bcar dealer\b/g, 'cardealer')
    .replace(/\bhouse robbery\b/g, 'houserobbery')
    .replace(/\bweapon pack\b/g, 'weaponpack')
    .replace(/\bclothing pack\b/g, 'clothingpack');
  return s;
}

function extractTokens(raw) {
  const norm = normalizeText(raw);
  const all = norm.split(/\s+/).filter((t) => t.length >= 2);
  const creators = new Set();
  const core = [];
  for (const tok of all) {
    if (KNOWN_CREATORS.has(tok)) {
      creators.add(tok);
    }
    if (!STOP_WORDS.has(tok)) {
      core.push(tok);
    }
  }
  return { norm, all, core: [...new Set(core)], creators: [...creators] };
}

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().replace(/&amp;/g, '&');
  if (!clean.startsWith('https://')) return false;
  if (clean.length > 500) return false;
  if (/favicon|logo|icon|avatar|emoji|randomuser|gravatar|placeholder|blank\.|spacer|badge|flag|(svg|gif)(\?|$)/i.test(clean)) {
    return false;
  }
  if (/\/uploads\/default\/(original|optimized)\//i.test(clean)) return true;
  if (/forum-cfx-re\.akamaized\.net\//i.test(clean)) return true;
  if (/dunb17ur4ymx4\.cloudfront\.net\/packages\/images\//i.test(clean)) return true;
  if (/cdn\.quasar-store\.com\/product\//i.test(clean)) return true;
  if (/img\.gta5-mods\.com\//i.test(clean)) return true;
  if (/kuzquality\.com\/tebex-cache\//i.test(clean)) return true;
  if (/kingmaps\.net\/media\//i.test(clean)) return true;
  if (/(thumb|upload)\.wikimedia\.org\//i.test(clean)) return true;
  if (/\.(jpg|jpeg|png|webp)(\?|$)/i.test(clean)) return true;
  return false;
}

function unwrapNextImage(src, origin) {
  if (!src) return null;
  let clean = src.replace(/&amp;/g, '&').trim();
  if (clean.includes('/_next/image?')) {
    try {
      const u = new URL(clean, origin);
      const inner = u.searchParams.get('url');
      if (inner) clean = inner;
    } catch {
      return null;
    }
  }
  if (clean.startsWith('//')) clean = 'https:' + clean;
  if (clean.startsWith('/')) clean = origin.replace(/\/$/, '') + clean;
  return clean;
}

async function fetchTextSafe(url, headers = {}, timeoutMs = 10000) {
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': UA, ...headers },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await r.text();
    if (/Just a moment|cf-turnstile|WAF Block|Attention Required/i.test(text)) {
      return { ok: false, status: 403, blocked: true, text: '', retryAfter: 0 };
    }
    const retryAfter = Number(r.headers.get('retry-after') || 0) || 0;
    return { ok: r.ok, status: r.status, blocked: false, text, retryAfter };
  } catch (e) {
    return { ok: false, status: 0, blocked: false, text: '', retryAfter: 0, error: e.message };
  }
}

// ---------------------------------------------------------------------------
// STAGE 1: Open Official Creator Storefronts
// ---------------------------------------------------------------------------
async function harvestOpenCreators() {
  const results = [];

  const extractImgAltPairs = (html, origin, creatorKey) => {
    let added = 0;
    const seen = new Set();
    for (const m of html.matchAll(/<img[^>]+>/gi)) {
      const tag = m[0];
      const rawSrc = (tag.match(/src=["']([^"']+)["']/i) || [])[1];
      const alt = (tag.match(/alt=["']([^"']+)["']/i) || [])[1];
      if (!rawSrc || !alt || alt.length < 3) continue;
      if (/logo|icon|avatar|flag|banner\s*bg|background/i.test(alt)) continue;
      const img = unwrapNextImage(rawSrc, origin);
      if (!isValidImageUrl(img)) continue;
      const key = `${creatorKey}|${alt.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({ title: `${creatorKey} ${alt}`, image: img, creator: creatorKey, source: `creator:${creatorKey}` });
      added++;
    }
    return added;
  };

  // 1a. Fiv3Devs (/maps/ + /)
  for (const url of ['https://fiv3devs.com/maps/', 'https://fiv3devs.com/']) {
    const r = await fetchTextSafe(url);
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://fiv3devs.com', 'fiv3devs');
      console.log(`[Creator] fiv3devs (${url}): +${n}`);
    }
  }

  // 1b. Quasar Store
  {
    const r = await fetchTextSafe('https://quasar-store.com/');
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://quasar-store.com', 'quasar');
      console.log(`[Creator] quasar-store.com: +${n}`);
    }
  }

  // 1c. Wasabi Scripts
  {
    const r = await fetchTextSafe('https://wasabiscripts.com/');
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://wasabiscripts.com', 'wasabi');
      console.log(`[Creator] wasabiscripts.com: +${n}`);
    }
  }

  // 1d. JG Scripts
  {
    const r = await fetchTextSafe('https://jgscripts.com/scripts');
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://jgscripts.com', 'jg');
      console.log(`[Creator] jgscripts.com: +${n}`);
    }
  }

  // 1e. TStudio3D
  {
    const r = await fetchTextSafe('https://tstudio3d.com/');
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://tstudio3d.com', 'tstudio');
      console.log(`[Creator] tstudio3d.com: +${n}`);
    }
  }

  // 1f. 17movement (/products, /maps, /bundles)
  for (const url of ['https://17movement.net/products', 'https://17movement.net/maps', 'https://17movement.net/bundles']) {
    const r = await fetchTextSafe(url);
    if (r.ok) {
      let added = 0;
      const seen = new Set();
      for (const m of r.text.matchAll(/<img[^>]+>/gi)) {
        const tag = m[0];
        const rawSrc = (tag.match(/src=["']([^"']+)["']/i) || [])[1];
        const rawAlt = (tag.match(/alt=["']([^"']+)["']/i) || [])[1];
        if (!rawSrc || !rawAlt || !rawSrc.includes('dunb17ur4ymx4.cloudfront.net')) continue;
        const cleanAlt = rawAlt.replace(/\s*-\s*FiveM script thumbnail\s*$/i, '').trim();
        const img = unwrapNextImage(rawSrc, 'https://17movement.net');
        if (!cleanAlt || !isValidImageUrl(img) || seen.has(cleanAlt.toLowerCase())) continue;
        seen.add(cleanAlt.toLowerCase());
        results.push({ title: `17mov ${cleanAlt}`, image: img, creator: '17mov', source: 'creator:17mov' });
        added++;
      }
      console.log(`[Creator] 17movement (${url}): +${added}`);
    }
  }

  // 1g. Rcore.cz
  {
    const r = await fetchTextSafe('https://rcore.cz/');
    if (r.ok) {
      const n = extractImgAltPairs(r.text, 'https://rcore.cz', 'rcore');
      let extra = 0;
      for (const m of r.text.matchAll(/https:\/\/rco\.re\/([^"'\s)]+\.(?:webp|jpg|jpeg|png))/gi)) {
        const img = m[0];
        const parts = m[1].split('/');
        const slug = parts.length >= 2 ? parts[1] : parts[0];
        if (slug && slug.length > 2 && isValidImageUrl(img)) {
          results.push({ title: `rcore ${slug.replace(/[-_]/g, ' ')}`, image: img, creator: 'rcore', source: 'creator:rcore' });
          extra++;
        }
      }
      console.log(`[Creator] rcore.cz: +${n + extra}`);
    }
  }

  // 1h. KuzQuality (/category/all & /free)
  for (const url of ['https://kuzquality.com/category/all', 'https://kuzquality.com/free']) {
    const r = await fetchTextSafe(url);
    if (r.ok) {
      let added = 0;
      const seen = new Set();
      for (const m of r.text.matchAll(/<img[^>]+>/gi)) {
        const tag = m[0];
        const rawSrc = (tag.match(/src=["']([^"']+)["']/i) || [])[1];
        const rawAlt = (tag.match(/alt=["']([^"']+)["']/i) || [])[1];
        if (!rawSrc || !rawAlt || !rawSrc.includes('/tebex-cache/')) continue;
        const cleanAlt = rawAlt.replace(/^FiveM Script\s+/i, '').trim();
        const img = unwrapNextImage(rawSrc, 'https://kuzquality.com');
        if (!cleanAlt || !isValidImageUrl(img) || seen.has(cleanAlt.toLowerCase())) continue;
        seen.add(cleanAlt.toLowerCase());
        results.push({ title: `kuzquality ${cleanAlt}`, image: img, creator: 'kuzquality', source: 'creator:kuzquality' });
        added++;
      }
      console.log(`[Creator] kuzquality (${url}): +${added}`);
    }
  }

  // 1i. KingMaps (/products)
  {
    const r = await fetchTextSafe('https://kingmaps.net/products');
    if (r.ok) {
      let added = 0;
      const seen = new Set();
      for (const m of r.text.matchAll(/%2Fmedia%2F([^"'&\s]+thumbnail\.(?:png|jpg|jpeg|webp))/gi)) {
        const rel = '/media/' + decodeURIComponent(m[1]);
        const img = 'https://kingmaps.net' + rel;
        const slugMatch = rel.match(/\/\d+-([^/]+)\/thumbnail\./i);
        if (!slugMatch || seen.has(rel) || !isValidImageUrl(img)) continue;
        seen.add(rel);
        const name = slugMatch[1].replace(/[-_]+/g, ' ').trim();
        results.push({ title: `kingmaps ${name}`, image: img, creator: 'kingmaps', source: 'creator:kingmaps' });
        added++;
      }
      console.log(`[Creator] kingmaps.net: +${added}`);
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// STAGE 2: Official Cfx.re Discourse Releases API
// ---------------------------------------------------------------------------
async function harvestCfxReleases() {
  const feeds = [
    { name: 'fivem-views', base: 'https://forum.cfx.re/c/development/releases/7.json?order=views', pages: 35 },
    { name: 'fivem-latest', base: 'https://forum.cfx.re/c/development/releases/7.json', pages: 35 },
    { name: 'fivem-likes', base: 'https://forum.cfx.re/c/development/releases/7.json?order=likes', pages: 20 },
    { name: 'tag-paid', base: 'https://forum.cfx.re/tag/paid.json', pages: 30 },
    { name: 'tag-mlo', base: 'https://forum.cfx.re/tag/mlo.json', pages: 25 },
    { name: 'tag-vehicles', base: 'https://forum.cfx.re/tag/vehicles.json', pages: 12 },
    { name: 'tag-eup', base: 'https://forum.cfx.re/tag/eup.json', pages: 8 },
    { name: 'tag-clothing', base: 'https://forum.cfx.re/tag/clothing.json', pages: 8 },
    { name: 'redm-latest', base: 'https://forum.cfx.re/c/redm-development/redm-releases/60.json', pages: 10 },
  ];

  const byTopicId = new Map();
  let reqCount = 0;
  let rateHits = 0;
  let consecutive429 = 0;

  for (const feed of feeds) {
    let feedAdded = 0;
    for (let page = 0; page < feed.pages; page++) {
      const sep = feed.base.includes('?') ? '&' : '?';
      const url = `${feed.base}${sep}page=${page}`;
      let res = await fetchTextSafe(url, { Accept: 'application/json' }, 12000);
      reqCount++;
      if (res.status === 429) {
        rateHits++;
        consecutive429++;
        const waitMs = Math.max(10000, (res.retryAfter || 10) * 1000);
        console.log(`[Cfx.re] 429 on ${feed.name} p${page}, waiting ${Math.round(waitMs / 1000)}s...`);
        await sleep(waitMs);
        res = await fetchTextSafe(url, { Accept: 'application/json' }, 12000);
        if (res.status === 429) {
          if (consecutive429 >= 3) break;
          continue;
        }
      }
      consecutive429 = 0;
      if (!res.ok) {
        if (res.status === 404 || res.status === 400) break;
        await sleep(1500);
        continue;
      }
      let json;
      try {
        json = JSON.parse(res.text);
      } catch {
        break;
      }
      const topics = json.topic_list?.topics || [];
      if (topics.length === 0) break;

      for (const t of topics) {
        if (!t.image_url || !isValidImageUrl(t.image_url)) continue;
        if (!byTopicId.has(t.id)) {
          byTopicId.set(t.id, {
            id: t.id,
            title: t.title || '',
            tags: Array.isArray(t.tags) ? t.tags : [],
            image: t.image_url,
            source: 'cfx',
          });
          feedAdded++;
        }
      }

      if ((page + 1) % 10 === 0) {
        console.log(`  [Cfx.re] ${feed.name} p${page + 1}/${feed.pages} (unique: ${byTopicId.size}, 429s: ${rateHits})`);
      }

      if (!json.topic_list?.more_topics_url) break;
      await sleep(1080);
    }
    console.log(`[Cfx.re] ${feed.name} done: +${feedAdded} new topics with images (total unique: ${byTopicId.size}, reqs: ${reqCount}, 429s: ${rateHits})`);
  }

  return [...byTopicId.values()];
}

// Targeted search on forum.cfx.re for any unmatched featured/top items
async function searchCfxForItem(title) {
  const cleanQ = title
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(/[-–—:|/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 5)
    .join(' ');
  if (cleanQ.length < 4) return null;

  const url = `https://forum.cfx.re/search.json?q=${encodeURIComponent(cleanQ + ' in:title')}`;
  let res = await fetchTextSafe(url, { Accept: 'application/json' }, 10000);
  if (res.status === 429) {
    await sleep(7000);
    res = await fetchTextSafe(url, { Accept: 'application/json' }, 10000);
  }
  if (!res.ok) return null;
  let json;
  try {
    json = JSON.parse(res.text);
  } catch {
    return null;
  }
  const topics = (json.topics || []).filter((t) => t.category_id === 7 || t.category_id === 60);
  if (topics.length === 0) return null;

  const top = topics[0];
  await sleep(650);
  const tr = await fetchTextSafe(`https://forum.cfx.re/t/${top.id}.json`, { Accept: 'application/json' }, 10000);
  if (!tr.ok) return null;
  try {
    const tj = JSON.parse(tr.text);
    const img = tj.image_url;
    if (isValidImageUrl(img)) {
      return { id: top.id, title: tj.title || top.title, image: img, source: 'cfx-search' };
    }
  } catch {
    // ignore
  }
  return null;
}

// ---------------------------------------------------------------------------
// STAGE 3: GTA5-Mods.com Public Listings (Vehicles, Maps, Weapons, Player/EUP)
// ---------------------------------------------------------------------------
async function harvestGta5Mods() {
  const feeds = [
    { kind: 'vehicle', base: 'https://www.gta5-mods.com/vehicles/most-downloaded', pages: 55 },
    { kind: 'vehicle', base: 'https://www.gta5-mods.com/vehicles/highest-rated', pages: 35 },
    { kind: 'vehicle', base: 'https://www.gta5-mods.com/vehicles/latest', pages: 35 },
    { kind: 'map', base: 'https://www.gta5-mods.com/maps/most-downloaded', pages: 25 },
    { kind: 'weapon', base: 'https://www.gta5-mods.com/weapons/most-downloaded', pages: 12 },
    { kind: 'player', base: 'https://www.gta5-mods.com/player/most-downloaded', pages: 12 },
  ];

  const byImg = new Map();

  for (const feed of feeds) {
    let added = 0;
    for (let page = 1; page <= feed.pages; page++) {
      const url = page === 1 ? feed.base : `${feed.base}/${page}`;
      const res = await fetchTextSafe(url, {}, 10000);
      if (!res.ok) {
        if (res.status === 429) {
          await sleep(5000);
          continue;
        }
        break;
      }
      let pageCount = 0;
      for (const m of res.text.matchAll(/<img[^>]+>/gi)) {
        const tag = m[0];
        const src = (tag.match(/src=["']([^"']+)["']/i) || [])[1];
        const alt = (tag.match(/alt=["']([^"']+)["']/i) || [])[1];
        if (!src || !alt || !src.includes('img.gta5-mods.com/')) continue;
        if (!isValidImageUrl(src)) continue;
        pageCount++;
        if (!byImg.has(src)) {
          byImg.set(src, { title: alt, image: src, kind: feed.kind, source: 'gta5mods' });
          added++;
        }
      }
      if (pageCount === 0) break;
      await sleep(280);
    }
    console.log(`[GTA5-Mods] ${feed.base}: +${added} (total unique: ${byImg.size})`);
  }

  return [...byImg.values()];
}

// ---------------------------------------------------------------------------
// STAGE 4: Wikipedia / Wikimedia Commons Exact Real-Brand Vehicle Model Photos
// ---------------------------------------------------------------------------
const VEHICLE_WIKI_RULES = [
  // Lamborghini
  [/\blamborghini\b.*\brevuelto\b/i, 'Lamborghini Revuelto'],
  [/\blamborghini\b.*\baventador\b/i, 'Lamborghini Aventador'],
  [/\blamborghini\b.*\bhuracan\b/i, 'Lamborghini Huracán'],
  [/\blamborghini\b.*\burus\b/i, 'Lamborghini Urus'],
  [/\blamborghini\b.*\bmurcielago\b/i, 'Lamborghini Murciélago'],
  [/\blamborghini\b.*\bcountach\b/i, 'Lamborghini Countach'],
  [/\blamborghini\b.*\bdiablo\b/i, 'Lamborghini Diablo'],
  [/\blamborghini\b.*\bcentenario\b/i, 'Lamborghini Centenario'],
  [/\blamborghini\b.*\btemerario\b/i, 'Lamborghini Temerario'],
  [/\blamborghini\b.*\bterzo\b/i, 'Lamborghini Terzo Millennio'],
  [/\blamborghini\b.*\blanzador\b/i, 'Lamborghini Lanzador'],
  [/\blamborghini\b.*\bgallardo\b/i, 'Lamborghini Gallardo'],
  // Ferrari
  [/\bferrari\b.*\bsf90\b/i, 'Ferrari SF90 Stradale'],
  [/\bferrari\b.*\b488\b/i, 'Ferrari 488'],
  [/\bferrari\b.*\bf8\b/i, 'Ferrari F8'],
  [/\bferrari\b.*\b812\b/i, 'Ferrari 812 Superfast'],
  [/\bferrari\b.*\bpurosangue\b/i, 'Ferrari Purosangue'],
  [/\bferrari\b.*\bf40\b/i, 'Ferrari F40'],
  [/\bferrari\b.*\benzo\b/i, 'Ferrari Enzo'],
  [/\bferrari\b.*\blaferrari\b/i, 'LaFerrari'],
  [/\bferrari\b.*\b296\b/i, 'Ferrari 296 GTB'],
  [/\bferrari\b.*\bdaytona\b/i, 'Ferrari Daytona SP3'],
  [/\bferrari\b.*\broma\b/i, 'Ferrari Roma'],
  [/\bferrari\b.*\bf12\b/i, 'Ferrari F12berlinetta'],
  [/\bferrari\b.*\b458\b/i, 'Ferrari 458'],
  [/\bferrari\b.*\bf430\b/i, 'Ferrari F430'],
  [/\bferrari\b.*\b360\b/i, 'Ferrari 360'],
  [/\bferrari\b.*\bf355\b/i, 'Ferrari F355'],
  [/\bferrari\b.*\bfxx\b/i, 'Ferrari FXX-K'],
  [/\bferrari\b.*\bmonza\b/i, 'Ferrari Monza SP'],
  [/\bferrari\b.*\btestarossa\b/i, 'Ferrari Testarossa'],
  // Bugatti / Koenigsegg / Pagani / McLaren / Aston Martin
  [/\bbugatti\b.*\bbolide\b/i, 'Bugatti Bolide'],
  [/\bbugatti\b.*\btourbillon\b/i, 'Bugatti Tourbillon'],
  [/\bbugatti\b.*\bveyron\b/i, 'Bugatti Veyron'],
  [/\bbugatti\b.*\bchiron\b/i, 'Bugatti Chiron'],
  [/\bbugatti\b.*\bla voiture\b/i, 'Bugatti La Voiture Noire'],
  [/\bkoenigsegg\b.*\bjesko\b/i, 'Koenigsegg Jesko'],
  [/\bkoenigsegg\b.*\bgemera\b/i, 'Koenigsegg Gemera'],
  [/\bkoenigsegg\b.*\bagera\b/i, 'Koenigsegg Agera'],
  [/\bpagani\b.*\bimola\b/i, 'Pagani Huayra'],
  [/\bpagani\b.*\bzonda\b/i, 'Pagani Zonda'],
  [/\bmclaren\b.*\bw1\b/i, 'McLaren W1'],
  [/\bmclaren\b.*\bsenna\b/i, 'McLaren Senna'],
  [/\bmclaren\b.*\b765lt\b/i, 'McLaren 765LT'],
  [/\bmclaren\b.*\b750s\b/i, 'McLaren 750S'],
  [/\bmclaren\b.*\b720s\b/i, 'McLaren 720S'],
  [/\bmclaren\b.*\bp1\b/i, 'McLaren P1'],
  [/\baston martin\b.*\bvalk/i, 'Aston Martin Valkyrie'],
  [/\baston martin\b.*\bdbx\b/i, 'Aston Martin DBX'],
  [/\baston martin\b.*\bvanqu/i, 'Aston Martin Vanquish'],
  // Porsche
  [/\bporsche\b.*\b918\b/i, 'Porsche 918 Spyder'],
  [/\bporsche\b.*\bgt3\b/i, 'Porsche 911 GT3'],
  [/\bporsche\b.*\bgt2\b/i, 'Porsche 911 GT2'],
  [/\bporsche\b.*\bturbo\b/i, 'Porsche 911'],
  [/\bporsche\b.*\btaycan\b/i, 'Porsche Taycan'],
  [/\bporsche\b.*\bcayenne\b/i, 'Porsche Cayenne'],
  [/\bporsche\b.*\bpanamera\b/i, 'Porsche Panamera'],
  [/\bporsche\b.*\b935\b/i, 'Porsche 935'],
  [/\bporsche\b.*\b(911|992|carrera|targa|dakar)\b/i, 'Porsche 911'],
  // BMW
  [/\bbmw\b.*\bm8\b/i, 'BMW 8 Series (G15)'],
  [/\bbmw\b.*\b(m5|f90|e60|e39)\b/i, 'BMW M5'],
  [/\bbmw\b.*\b(m4|f82|g82)\b/i, 'BMW M4'],
  [/\bbmw\b.*\b(m3|g80|f80|e92|e46|e36|e30)\b/i, 'BMW M3'],
  [/\bbmw\b.*\b(m2|g87|f87)\b/i, 'BMW M2'],
  [/\bbmw\b.*\bm6\b/i, 'BMW M6'],
  [/\bbmw\b.*\bm1\b/i, 'BMW M1'],
  [/\bbmw\b.*\bs1000/i, 'BMW S1000RR'],
  [/\bbmw\b.*\bxm\b/i, 'BMW XM'],
  [/\bbmw\b.*\bx7\b/i, 'BMW X7'],
  [/\bbmw\b.*\bx6/i, 'BMW X6'],
  [/\bbmw\b.*\bx5/i, 'BMW X5'],
  [/\bbmw\b.*\bx3/i, 'BMW X3'],
  [/\bbmw\b.*\bx1\b/i, 'BMW X1'],
  [/\bbmw\b.*\bi8\b/i, 'BMW i8'],
  [/\bbmw\b.*\bix\b/i, 'BMW iX'],
  [/\bbmw\b.*\bz4\b/i, 'BMW Z4'],
  [/\bbmw\b.*\b(760|750|745|e38|g70)\b/i, 'BMW 7 Series'],
  [/\bbmw\b.*\b(m340|340i|g20|e36|e46|e30)\b/i, 'BMW 3 Series'],
  [/\bbmw\b.*\b(m440|440i)\b/i, 'BMW 4 Series'],
  [/\bbmw\b.*\b(m240|2 series)\b/i, 'BMW 2 Series'],
  [/\bbmw\b.*\b(m140|m135|135i)\b/i, 'BMW 1 Series'],
  [/\bbmw\b.*\b507\b/i, 'BMW 507'],
  // Audi
  [/\baudi\b.*\br8\b/i, 'Audi R8'],
  [/\baudi\b.*\brs\s*6\b|\baudi\b.*\brs6/i, 'Audi RS 6'],
  [/\baudi\b.*\brs\s*7\b|\baudi\b.*\brs7/i, 'Audi RS 7'],
  [/\baudi\b.*\brs\s*q8\b|\baudi\b.*\brsq8/i, 'Audi Q8'],
  [/\baudi\b.*\bq8\b/i, 'Audi Q8'],
  [/\baudi\b.*\brs\s*5\b|\baudi\b.*\brs5/i, 'Audi RS 5'],
  [/\baudi\b.*\brs\s*4\b|\baudi\b.*\brs4/i, 'Audi RS 4'],
  [/\baudi\b.*\brs\s*3\b|\baudi\b.*\brs3/i, 'Audi RS 3'],
  [/\baudi\b.*\brs\s*2\b|\baudi\b.*\brs2/i, 'Audi RS 2 Avant'],
  [/\baudi\b.*\brsq3\b/i, 'Audi Q3'],
  [/\baudi\b.*\b(sq5|q5)\b/i, 'Audi Q5'],
  [/\baudi\b.*\b(tt|tts)\b/i, 'Audi TT'],
  [/\baudi\b.*\bs8\b/i, 'Audi S8'],
  [/\baudi\b.*\bs6\b/i, 'Audi S6'],
  [/\baudi\b.*\bs3\b/i, 'Audi S3'],
  [/\baudi\b.*\bs1\b|\baudi\b.*\ba1\b/i, 'Audi A1'],
  [/\baudi\b.*\ba5\b/i, 'Audi A5'],
  [/\baudi\b.*\ba4\b/i, 'Audi A4'],
  [/\baudi\b.*\be\s*tron\b/i, 'Audi e-tron GT'],
  [/\baudi\b.*\bquattro\b/i, 'Audi Quattro'],
  // Mercedes-Benz
  [/\bmercedes\b.*\bamg\s*one\b/i, 'Mercedes-AMG One'],
  [/\bmercedes\b.*\b(g63|g900|g800|g\s*class|g650|gronos)\b/i, 'Mercedes-Benz G-Class'],
  [/\bmercedes\b.*\b(gt63|gt\s*63|gt\s*r|gt\s*black|gt3|amg\s*gt|gts)\b/i, 'Mercedes-AMG GT'],
  [/\bmercedes\b.*\bsls\b/i, 'Mercedes-Benz SLS AMG'],
  [/\bmercedes\b.*\bsl63\b|\bmercedes\b.*\bsl\s*63\b/i, 'Mercedes-AMG SL'],
  [/\bmercedes\b.*\bmaybach\b/i, 'Mercedes-Maybach S-Class'],
  [/\bmercedes\b.*\b(s680|s650|s63|s500|s450|s\s*class|w222|w223|w126)\b/i, 'Mercedes-Benz S-Class'],
  [/\bmercedes\b.*\b(e63|e55|e350|w214|w213)\b/i, 'Mercedes-Benz E-Class'],
  [/\bmercedes\b.*\b(c63|w206)\b/i, 'Mercedes-Benz C-Class'],
  [/\bmercedes\b.*\bcls/i, 'Mercedes-Benz CLS'],
  [/\bmercedes\b.*\bcla/i, 'Mercedes-Benz CLA'],
  [/\bmercedes\b.*\bcle\b/i, 'Mercedes-Benz CLE'],
  [/\bmercedes\b.*\ba45/i, 'Mercedes-Benz A-Class'],
  [/\bmercedes\b.*\bgla45/i, 'Mercedes-Benz GLA'],
  [/\bmercedes\b.*\bglc/i, 'Mercedes-Benz GLC'],
  [/\bmercedes\b.*\bgle/i, 'Mercedes-Benz GLE'],
  [/\bmercedes\b.*\bgls/i, 'Mercedes-Benz GLS'],
  [/\bmercedes\b.*\bv\s*class\b|\bmercedes\b.*\bv63\b/i, 'Mercedes-Benz V-Class'],
  [/\bmercedes\b.*\b300\s*sl\b/i, 'Mercedes-Benz 300 SL'],
  // Rolls-Royce & Bentley & Land Rover & Cadillac & Jeep
  [/\brolls\s*royce\b.*\bcullinan\b/i, 'Rolls-Royce Cullinan'],
  [/\brolls\s*royce\b.*\bghost\b/i, 'Rolls-Royce Ghost'],
  [/\brolls\s*royce\b.*\bphantom\b/i, 'Rolls-Royce Phantom'],
  [/\brolls\s*royce\b.*\bdawn\b/i, 'Rolls-Royce Dawn'],
  [/\bbentley\b.*\bcontinental\b/i, 'Bentley Continental GT'],
  [/\bbentley\b.*\bbentayga\b/i, 'Bentley Bentayga'],
  [/\bbentley\b.*\bbatur\b/i, 'Bentley Batur'],
  [/\bbentley\b.*\bmulsanne\b/i, 'Bentley Mulsanne'],
  [/\brange\s*rover\b/i, 'Range Rover'],
  [/\bdefender\b/i, 'Land Rover Defender (L663)'],
  [/\bescalade\b/i, 'Cadillac Escalade'],
  [/\bcadillac\b.*\bct5/i, 'Cadillac CT5'],
  [/\bcadillac\b.*\bcts/i, 'Cadillac CTS'],
  [/\bcadillac\b.*\blyriq\b/i, 'Cadillac Lyriq'],
  [/\btrackhawk\b/i, 'Jeep Grand Cherokee'],
  // Dodge / Ford / Chevrolet / Tesla
  [/\bdodge\b.*\bcharger\b/i, 'Dodge Charger'],
  [/\bdodge\b.*\bchallenger\b/i, 'Dodge Challenger'],
  [/\bdodge\b.*\bviper\b/i, 'Dodge Viper'],
  [/\bdodge\b.*\bdurango\b/i, 'Dodge Durango'],
  [/\bdodge\b.*\bram\b|\bram\s*1500\b|\bram\s*trx\b/i, 'Ram 1500'],
  [/\bdodge\b.*\bmagnum\b/i, 'Dodge Magnum'],
  [/\bford\b.*\bmustang\b/i, 'Ford Mustang'],
  [/\bford\b.*\b(f\s*150|f150|raptor)\b/i, 'Ford F-150'],
  [/\bford\b.*\b(f\s*350|f350|f\s*450|f450)\b/i, 'Ford Super Duty'],
  [/\bford\b.*\bgt40\b|\bford\b.*\bgt\b/i, 'Ford GT'],
  [/\bford\b.*\bbronco\b/i, 'Ford Bronco'],
  [/\bford\b.*\bexplorer\b/i, 'Ford Explorer'],
  [/\bford\b.*\bexpedition\b/i, 'Ford Expedition'],
  [/\bford\b.*\bfocus\b/i, 'Ford Focus RS'],
  [/\bford\b.*\bfiesta\b/i, 'Ford Fiesta'],
  [/\bford\b.*\btransit\b/i, 'Ford Transit'],
  [/\bford\b.*\bescort\b/i, 'Ford Escort (Europe)'],
  [/\bchevrolet\b.*\bcamaro\b/i, 'Chevrolet Camaro'],
  [/\b(chevrolet\b.*\bcorvette|corvette\b)/i, 'Chevrolet Corvette (C8)'],
  [/\bchevrolet\b.*\bsilverado\b/i, 'Chevrolet Silverado'],
  [/\bchevrolet\b.*\btahoe\b/i, 'Chevrolet Tahoe'],
  [/\bchevrolet\b.*\bimpala\b/i, 'Chevrolet Impala'],
  [/\bcybertruck\b|\bcyber\s*truck\b/i, 'Tesla Cybertruck'],
  // JDM: Nissan / Toyota / Honda / Mazda / Mitsubishi / Subaru
  [/\bnissan\b.*\bskyline\b|\br34\b/i, 'Nissan Skyline GT-R'],
  [/\bnissan\b.*\b(r35|gtr|gt\s*r)\b/i, 'Nissan GT-R'],
  [/\bnissan\b.*\b400z\b/i, 'Nissan Z (RZ34)'],
  [/\bnissan\b.*\b370z\b/i, 'Nissan 370Z'],
  [/\bnissan\b.*\b(silvia|s15)\b/i, 'Nissan Silvia'],
  [/\bnissan\b.*\b240sx\b/i, 'Nissan 240SX'],
  [/\btoyota\b.*\bsupra\b/i, 'Toyota Supra'],
  [/\btoyota\b.*\bland\s*cruiser\b|\blc300\b/i, 'Toyota Land Cruiser'],
  [/\btoyota\b.*\byaris\b/i, 'Toyota GR Yaris'],
  [/\btoyota\b.*\bcorolla\b/i, 'Toyota GR Corolla'],
  [/\btoyota\b.*\bcamry\b/i, 'Toyota Camry'],
  [/\btoyota\b.*\btacoma\b/i, 'Toyota Tacoma'],
  [/\btoyota\b.*\bhilux\b/i, 'Toyota Hilux'],
  [/\btoyota\b.*\bcelica\b/i, 'Toyota Celica'],
  [/\btoyota\b.*\bgt86\b|\bbrz\b/i, 'Toyota 86'],
  [/\btoyota\b.*\brav4\b/i, 'Toyota RAV4'],
  [/\bhonda\b.*\bnsx\b/i, 'Honda NSX'],
  [/\bhonda\b.*\bs2000\b/i, 'Honda S2000'],
  [/\bhonda\b.*\bcivic\b/i, 'Honda Civic Type R'],
  [/\bhonda\b.*\bintegra\b/i, 'Honda Integra'],
  [/\bhonda\b.*\bacty\b/i, 'Honda Acty'],
  [/\bmazda\b.*\brx\s*7\b/i, 'Mazda RX-7'],
  [/\bmazda\b.*\brx\s*8\b/i, 'Mazda RX-8'],
  [/\bmitsubishi\b.*\blancer\b/i, 'Mitsubishi Lancer Evolution'],
  [/\bsubaru\b.*\bwrx\b/i, 'Subaru WRX'],
  // Additional popular brands
  [/\b(vw|volkswagen)\b.*\bgolf\b/i, 'Volkswagen Golf'],
  [/\b(vw|volkswagen)\b.*\bpassat\b/i, 'Volkswagen Passat'],
  [/\b(vw|volkswagen)\b.*\bpolo\b/i, 'Volkswagen Polo'],
  [/\balfa\s*romeo\b.*\bgiulia\b/i, 'Alfa Romeo Giulia (952)'],
  [/\bmaserati\b.*\bmc20\b/i, 'Maserati MC20'],
  [/\bmaserati\b.*\bgranturismo\b/i, 'Maserati GranTurismo'],
  [/\blexus\b.*\blfa\b/i, 'Lexus LFA'],
  [/\bjaguar\b.*\bf[\s-]?type\b/i, 'Jaguar F-Type'],
  [/\bjeep\b.*\bwrangler\b/i, 'Jeep Wrangler'],
  [/\bhummer\b/i, 'GMC Hummer EV'],
  [/\bmclaren\b.*\b600lt\b/i, 'McLaren 570S'],
  [/\bmclaren\b.*\b650s\b|\bmclaren\b.*\b675lt\b/i, 'McLaren 650S'],
  [/\bmclaren\b.*\bartura\b/i, 'McLaren Artura'],
  [/\blamborghini\b.*\bsian\b/i, 'Lamborghini Sián FKP 37'],
  [/\blamborghini\b.*\bveneno\b/i, 'Lamborghini Veneno'],
  [/\baudi\b.*\ba6\b/i, 'Audi A6'],
  [/\baudi\b.*\ba7\b/i, 'Audi A7'],
  [/\baudi\b.*\ba8\b/i, 'Audi A8'],
  [/\brolls\s*royce\b.*\bspectre\b/i, 'Rolls-Royce Spectre'],
  [/\brolls\s*royce\b.*\bwraith\b/i, 'Rolls-Royce Wraith (2013)'],
  [/\bmercedes\b.*\bslr\b/i, 'Mercedes-Benz SLR McLaren'],
  // Motorcycles
  [/\bkawasaki\b.*\bh2/i, 'Kawasaki Ninja H2'],
  [/\bkawasaki\b.*\bzx10r\b/i, 'Kawasaki Ninja ZX-10R'],
  [/\byamaha\b.*\b(r1|yzf)/i, 'Yamaha YZF-R1'],
  [/\bducati\b.*\bpanigale\b/i, 'Ducati Panigale V4'],
  [/\bsuzuki\b.*\bhayabusa\b/i, 'Suzuki Hayabusa'],
  [/\bdiavel\b/i, 'Ducati Diavel'],
];

async function harvestWikipediaVehicleThumbs() {
  const uniqueTitles = [...new Set(VEHICLE_WIKI_RULES.map(([, title]) => title))];
  const map = new Map();
  for (let i = 0; i < uniqueTitles.length; i += 40) {
    const batch = uniqueTitles.slice(i, i + 40);
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=thumbnail&pithumbsize=640&redirects=1&titles=' +
      encodeURIComponent(batch.join('|'));
    const res = await fetchTextSafe(url, { 'User-Agent': WIKI_UA }, 12000);
    if (!res.ok) continue;
    try {
      const j = JSON.parse(res.text);
      const redirects = new Map();
      for (const r of j.query?.redirects || []) redirects.set(r.to, r.from);
      const normalized = new Map();
      for (const n of j.query?.normalized || []) normalized.set(n.to, n.from);
      for (const p of Object.values(j.query?.pages || {})) {
        const thumb = p.thumbnail?.source;
        if (!thumb || !isValidImageUrl(thumb)) continue;
        map.set(p.title, thumb);
        if (redirects.has(p.title)) map.set(redirects.get(p.title), thumb);
        if (normalized.has(p.title)) map.set(normalized.get(p.title), thumb);
      }
    } catch {
      // ignore
    }
    await sleep(300);
  }
  console.log(`[Wikipedia] Fetched ${map.size} verified vehicle model thumbnails across ${uniqueTitles.length} models.`);
  return map;
}

// ---------------------------------------------------------------------------
// STRICT MATCHING ENGINE
// ---------------------------------------------------------------------------
function buildCandidateIndex(candidates) {
  const prepared = candidates.map((c, idx) => {
    const t = extractTokens(c.title);
    const creatorSet = new Set(t.creators);
    if (c.creator) creatorSet.add(c.creator);
    return {
      idx,
      ...c,
      norm: t.norm,
      core: t.core,
      coreSet: new Set(t.core),
      creatorSet,
    };
  });

  const inverted = new Map();
  for (const cand of prepared) {
    for (const tok of cand.coreSet) {
      if (!inverted.has(tok)) inverted.set(tok, []);
      inverted.get(tok).push(cand.idx);
    }
  }
  return { prepared, inverted };
}

const CFX_NOISE_RE = /\[help\]|\[request\]|\[question\]|\bhow\s+(can|do)\s+i\b|discord\.gg|\bstreamer\s*friendly\b|\broleplay\b.*\b(public|whitelist)\b/i;
const REDM_RE = /\b(redm|vorp|rsg|rdr2|rdr)\b/i;
const CLOTHING_CAND_RE = /\b(uniform|hoodie|hoodies|shirt|jacket|pants|vest|clothing|eup)\b/i;
const ICON_PACK_RE = /\+\d+\s*inventory\s*icons|\bicon\s*pack\b/i;

function isCategoryCompatible(catalogCategory, candidate, itemTitle = '') {
  const ct = candidate.title || '';
  if (/\b(christmas|halloween|easter)\b/i.test(ct) && !/\b(christmas|halloween|easter)\b/i.test(itemTitle)) {
    return false;
  }
  if (candidate.source.startsWith('creator:') || candidate.source.startsWith('cfx-creator:')) return true;
  if (candidate.source === 'cfx' || candidate.source === 'cfx-search') {
    if (CFX_NOISE_RE.test(ct)) return false;
    if (REDM_RE.test(ct) && !REDM_RE.test(itemTitle)) return false;
    if (ICON_PACK_RE.test(ct) && !/\bicon/i.test(itemTitle)) return false;
    if (CLOTHING_CAND_RE.test(ct) && catalogCategory !== 'Kıyafet & EUP' && !CLOTHING_CAND_RE.test(itemTitle)) {
      return false;
    }
    if (/\b(mlo|interior|ymap)\b/i.test(ct) && (catalogCategory === 'Araç Paketleri' || catalogCategory === 'Kıyafet & EUP')) {
      return false;
    }
  }
  if (candidate.source === 'gta5mods') {
    if (candidate.kind === 'vehicle') return catalogCategory === 'Araç Paketleri';
    if (candidate.kind === 'map') return catalogCategory === 'MLO & Mekanlar';
    if (candidate.kind === 'weapon') return catalogCategory === 'Modlar & Eklentiler' || catalogCategory === 'Script & Sistemler';
    if (candidate.kind === 'player') return catalogCategory === 'Kıyafet & EUP';
  }
  return true;
}

function findBestMatch(item, index) {
  const { core, creators, norm } = extractTokens(item.title);
  if (core.length === 0) return null;

  // Gather candidate IDs sharing at least one core token
  const hitCounts = new Map();
  for (const tok of core) {
    const list = index.inverted.get(tok);
    if (!list) continue;
    for (const idx of list) {
      hitCounts.set(idx, (hitCounts.get(idx) || 0) + 1);
    }
  }

  let best = null;
  let bestScore = 0;

  for (const [idx, sharedCount] of hitCounts.entries()) {
    const cand = index.prepared[idx];
    if (!isCategoryCompatible(item.category, cand, item.title)) continue;

    // Check creator alignment
    let creatorMatched = false;
    if (creators.length > 0) {
      creatorMatched = creators.some((c) => cand.creatorSet.has(c));
      // STRICT CREATOR RULE:
      // If a non-vehicle catalog item explicitly names a known creator (e.g. LB, Okok, Gabz, Fiv3Devs,
      // Quasar, Wasabi, Rcore, Diables, Ziaders, DoItDigital, K4MB1, CodeM, Oxlyn, Pscripts, RTX, etc.),
      // the candidate MUST match that same creator! Never attach another creator's thumbnail.
      const isVehicleGta5Mod = item.category === 'Araç Paketleri' && cand.source === 'gta5mods';
      if (!creatorMatched && !isVehicleGta5Mod) continue;
    }

    // Count non-creator product tokens shared
    const nonCreatorCore = core.filter((t) => !KNOWN_CREATORS.has(t));
    let sharedProductTokens = 0;
    for (const tok of nonCreatorCore) {
      if (cand.coreSet.has(tok)) sharedProductTokens++;
    }

    // Strict precision guards to eliminate false positives
    if (creators.length > 0 && creatorMatched) {
      if (nonCreatorCore.length >= 1 && sharedProductTokens === 0) continue;
    } else {
      // No creator match: require at least 2 distinct shared product tokens
      // (or exact 1-token match ONLY when both item & candidate are tightly scoped and not generic words)
      if (nonCreatorCore.length >= 2 && sharedProductTokens < 2) continue;
      if (nonCreatorCore.length === 1) {
        if (sharedProductTokens < 1) continue;
        // Reject loose 1-word generic matches against broad multi-word topics
        if (cand.core.length > 3) continue;
      }
      if (nonCreatorCore.length === 0) continue;
    }

    const itemCoverage = sharedCount / core.length;
    const prodCoverage = nonCreatorCore.length > 0 ? sharedProductTokens / nonCreatorCore.length : 0;
    const candCoverage = sharedCount / Math.max(cand.core.length, 1);

    let score = prodCoverage * 0.55 + itemCoverage * 0.25 + candCoverage * 0.2;
    if (creatorMatched) score += 0.28;
    if ((cand.source.startsWith('creator:') || cand.source.startsWith('cfx-creator:')) && creatorMatched) score += 0.12;
    if (cand.norm.includes(norm) || norm.includes(cand.norm)) score += 0.15;

    // Minimum threshold
    const minScore = creatorMatched ? 0.64 : 0.72;
    if (score >= minScore && score > bestScore) {
      bestScore = score;
      best = { cand, score };
    }
  }

  return best;
}

async function main() {
  const catalog = JSON.parse(await fs.readFile(CATALOG_PATH, 'utf8'));
  console.log(`Loaded ${catalog.length} catalog items.`);

  const useCache = process.argv.includes('--use-cache');
  let pool;

  if (useCache) {
    try {
      pool = JSON.parse(await fs.readFile(CACHE_PATH, 'utf8'));
      console.log(`Loaded harvest cache: creators=${pool.creators.length}, cfx=${pool.cfx.length}, gta5mods=${pool.gta5mods.length}`);
    } catch {
      pool = null;
    }
  }

  if (!pool) {
    console.log('--- Running Stages 1, 2, 3, 4 Concurrently (Independent Public Domains) ---');
    const [creators, cfx, gta5mods, wikiMap] = await Promise.all([
      harvestOpenCreators(),
      harvestCfxReleases(),
      harvestGta5Mods(),
      harvestWikipediaVehicleThumbs(),
    ]);

    const wikiMapObj = Object.fromEntries(wikiMap);
    pool = { creators, cfx, gta5mods, wiki: wikiMapObj, harvestedAt: new Date().toISOString() };
    await fs.mkdir(path.dirname(CACHE_PATH), { recursive: true });
    await fs.writeFile(CACHE_PATH, JSON.stringify(pool), 'utf8');
  }

  const allCandidates = [...pool.creators, ...pool.cfx, ...pool.gta5mods].filter((c) => isValidImageUrl(c.image));
  const index = buildCandidateIndex(allCandidates);

  const imageMap = {};
  const sourceStats = {};
  const catStats = {};

  // Apply verified official Featured overrides first (author-verified Cfx.re topics & official creator domains)
  const byIdAll = new Map(catalog.map((i) => [i.id, i]));
  for (const [id, url] of Object.entries(VERIFIED_OFFICIAL_FEATURED)) {
    const it = byIdAll.get(id);
    if (!it) continue;
    imageMap[id] = url;
    sourceStats['verified-official'] = (sourceStats['verified-official'] || 0) + 1;
    catStats[it.category] = (catStats[it.category] || 0) + 1;
  }

  for (const item of catalog) {
    if (imageMap[item.id]) continue;
    const hit = findBestMatch(item, index);
    if (hit) {
      imageMap[item.id] = hit.cand.image;
      sourceStats[hit.cand.source] = (sourceStats[hit.cand.source] || 0) + 1;
      catStats[item.category] = (catStats[item.category] || 0) + 1;
    }
  }

  // Targeted Cfx.re search for any Featured item still missing an image
  const missingFeatured = FEATURED_IDS.filter((id) => !imageMap[id]);
  if (missingFeatured.length > 0) {
    console.log(`--- Targeted Cfx.re Search for ${missingFeatured.length} unmatched Featured items ---`);
    const byId = new Map(catalog.map((i) => [i.id, i]));
    for (const id of missingFeatured) {
      const it = byId.get(id);
      if (!it) continue;
      const hit = await searchCfxForItem(it.title);
      if (hit) {
        const subIndex = buildCandidateIndex([hit]);
        const matched = findBestMatch(it, subIndex);
        if (matched) {
          imageMap[id] = hit.image;
          sourceStats['cfx-search'] = (sourceStats['cfx-search'] || 0) + 1;
          catStats[it.category] = (catStats[it.category] || 0) + 1;
          console.log(`  [Featured Match] ${id} (${it.title}) => ${hit.title}`);
        }
      }
      await sleep(750);
    }
  }

  // Stage 4 matching: exact real-brand vehicle models via Wikimedia Commons thumbnails
  // Only apply to vehicle listings (not scripts/MLOs/sound mods)
  const NON_VEHICLE_RE = /\b(sound|exhaust|dealership|showroom|cardealer|vehicleshop|garage|heist|robbery|job|script|keys|radio|carplay|dyno|wipe|stickers|wash|trailer\s*park|house|mansion|bunker|church|hospital|police\s*station|department|clubhouse|bar|restaurant|store|market|shop|hud|menu|control|cam|theft|auction|allowlist)\b/i;
  let wikiMatches = 0;
  for (const item of catalog) {
    if (imageMap[item.id]) continue;
    if (item.category !== 'Araç Paketleri') continue;
    if (NON_VEHICLE_RE.test(item.title)) continue;
    for (const [re, wikiTitle] of VEHICLE_WIKI_RULES) {
      if (re.test(item.title) && pool.wiki[wikiTitle]) {
        imageMap[item.id] = pool.wiki[wikiTitle];
        wikiMatches++;
        sourceStats['wikimedia-vehicle'] = (sourceStats['wikimedia-vehicle'] || 0) + 1;
        catStats[item.category] = (catStats[item.category] || 0) + 1;
        break;
      }
    }
  }

  // Sort output keys deterministically
  const sortedMap = {};
  for (const k of Object.keys(imageMap).sort()) {
    sortedMap[k] = imageMap[k];
  }

  await fs.writeFile(OUTPUT_PATH, JSON.stringify(sortedMap, null, 2), 'utf8');

  const totalMatched = Object.keys(sortedMap).length;
  console.log('\n=== HARVEST SUMMARY ===');
  console.log(`Total matched: ${totalMatched} / ${catalog.length} (${((totalMatched / catalog.length) * 100).toFixed(1)}%)`);
  console.log(`Featured matched: ${FEATURED_IDS.filter((id) => sortedMap[id]).length} / ${FEATURED_IDS.length}`);
  console.log('By source:', JSON.stringify(sourceStats, null, 2));
  console.log('By category:', JSON.stringify(catStats, null, 2));
  console.log(`Wikimedia vehicle matches: ${wikiMatches}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
