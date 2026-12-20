#!/usr/bin/env node

/**
 * AUTOMATED CLOUDFLARE EDGE SEO WORKER & WHITE BOT TEST SUITE
 * 
 * Verifies:
 * 1. Edge WAF Lite (< 1ms 403 drop)
 * 2. Apex Normalization (www -> apex 301)
 * 3. Uppercase & Trailing Slash Normalization
 * 4. Cache Key Parameter Sanitization (strips utm/gclid/fbclid)
 * 5. White Bot Optimization (Googlebot, Bingbot, GPTBot, ClaudeBot, PerplexityBot)
 * 6. Zero-Cookie Isolation for White Bots
 * 7. Human Geolocation & NRI Cookie Segmentation
 * 8. Cache-Control & Cache-Tag Cleanliness
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import worker, {
  getNormalizedCacheUrl,
  isStaticAssetPath,
  generateBreadcrumbJsonLd,
  generateSitelinksSearchBoxJsonLd,
  NOSCRIPT_GOOGLEBOT_FALLBACK,
  FORTRESS_CSP,
  FORTRESS_SECURITY_HEADERS
} from '../workers/seo-edge-worker.ts';
import { identifyWhiteBot } from '../src/utils/bot-detection.ts';
import { acceptsMarkdown, htmlToCleanMarkdown, estimateMarkdownTokens } from '../src/utils/markdown-negotiation.ts';
import { coreBrandQueries, coreBrandQueriesLower, brandPermutations, defaultMetaKeywords, resolveRouteKeywords } from '../src/data/keywords.ts';
import { resolveProgrammaticSlug } from '../src/data/programmatic-seo-matrix.ts';

console.log('🧪 Starting Cloudflare Edge SEO Worker & White Bot Test Suite...\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function runAsyncTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// Mock ExecutionContext for Cloudflare Worker
let cachedPuts = [];
const mockCtx = {
  waitUntil: (promise) => {
    cachedPuts.push(promise);
    return Promise.resolve(promise);
  },
  passThroughOnException: () => {}
};

// -----------------------------------------------------------------------------
// 1. Static Asset Identification Tests
// -----------------------------------------------------------------------------
runTest('isStaticAssetPath identifies files and asset paths correctly', () => {
  assert.equal(isStaticAssetPath('/assets/hero.webp'), true);
  assert.equal(isStaticAssetPath('/_astro/chunk.js'), true);
  assert.equal(isStaticAssetPath('/favicon.ico'), true);
  assert.equal(isStaticAssetPath('/sitemap.xml'), true);
  assert.equal(isStaticAssetPath('/llms-full.txt'), true);
  assert.equal(isStaticAssetPath('/sw.js'), true);
  assert.equal(isStaticAssetPath('/.well-known/security.txt'), true);
  assert.equal(isStaticAssetPath('/api/enquiry'), true);
  assert.equal(isStaticAssetPath('/balewadi/'), false);
  assert.equal(isStaticAssetPath('/mantra-meridian-riverside/2-bhk/'), false);
  assert.equal(isStaticAssetPath('/'), false);
});

// -----------------------------------------------------------------------------
// 2. Cache Key Normalizer Tests
// -----------------------------------------------------------------------------
runTest('getNormalizedCacheUrl strips tracking parameters for 100% cache hit stability', () => {
  const urlWithTrackers = new URL(
    'https://www.mantrameridianriverside.com/balewadi/?utm_source=google&utm_medium=cpc&gclid=12345&fbclid=abcde&clean_param=keepme'
  );
  const normalized = getNormalizedCacheUrl(urlWithTrackers);

  assert.equal(normalized.hostname, 'mantrameridianriverside.com');
  assert.equal(normalized.pathname, '/balewadi/');
  assert.equal(normalized.searchParams.has('utm_source'), false);
  assert.equal(normalized.searchParams.has('utm_medium'), false);
  assert.equal(normalized.searchParams.has('gclid'), false);
  assert.equal(normalized.searchParams.has('fbclid'), false);
  assert.equal(normalized.searchParams.get('clean_param'), 'keepme');
});

// -----------------------------------------------------------------------------
// 3. White Bot Identification Engine Tests
// -----------------------------------------------------------------------------
runTest('identifyWhiteBot accurately categorizes verified search engines and AI crawlers', () => {
  const google = identifyWhiteBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
  assert.equal(google.isWhiteBot, true);
  assert.equal(google.botType, 'Google-Tier1');
  assert.equal(google.shouldExpandDetails, true);

  const bing = identifyWhiteBot('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)');
  assert.equal(bing.isWhiteBot, true);
  assert.equal(bing.botType, 'Bing-Tier1');
  assert.equal(bing.shouldExpandDetails, true);

  const gpt = identifyWhiteBot('Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)');
  assert.equal(gpt.isWhiteBot, true);
  assert.equal(gpt.botType, 'Frontier-AI-Crawler');
  assert.equal(gpt.shouldExpandDetails, true);

  const claude = identifyWhiteBot('Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)');
  assert.equal(claude.isWhiteBot, true);
  assert.equal(claude.botType, 'Frontier-AI-Crawler');
  assert.equal(claude.shouldExpandDetails, true);

  const perplexity = identifyWhiteBot('Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)');
  assert.equal(perplexity.isWhiteBot, true);
  assert.equal(perplexity.botType, 'Frontier-AI-Crawler');

  const human = identifyWhiteBot('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36');
  assert.equal(human.isWhiteBot, false);
  assert.equal(human.shouldExpandDetails, false);
});

// -----------------------------------------------------------------------------
// 3B. Core 5 Target Brand Queries Integrity Tests
// -----------------------------------------------------------------------------
runTest('Core 5 brand keywords are rigorously prioritized at positions #1-#5', () => {
  const expected5 = [
    'Mantra Meridian',
    'Mantra Balewadi',
    'Mantra Riverside',
    'Mantra Riverside Balewadi',
    'Mantra Meridian Balewadi'
  ];

  assert.deepEqual([...coreBrandQueries], expected5);
  assert.deepEqual(brandPermutations.slice(0, 5), expected5);

  const expectedLower = expected5.map((k) => k.toLowerCase());
  assert.deepEqual([...coreBrandQueriesLower], expectedLower);

  // defaultMetaKeywords must contain all 5 target phrases
  for (const kw of expected5) {
    assert.ok(defaultMetaKeywords.includes(kw), `defaultMetaKeywords missing "${kw}"`);
  }
});

// -----------------------------------------------------------------------------
// 3C. PWA Manifest 2.0 & RFC 9116 Security Policy Tests
// -----------------------------------------------------------------------------
runTest('PWA Manifest 2.0 has valid shortcuts and RFC 9116 security.txt exists', () => {
  const manifestPath = path.resolve('public/site.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.name, 'Mantra Meridian Riverside Balewadi');
  assert.equal(manifest.lang, 'en-IN');
  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 4);

  const securityPath = path.resolve('public/.well-known/security.txt');
  const security = fs.readFileSync(securityPath, 'utf8');
  assert.ok(security.includes('Contact:'));
  assert.ok(security.includes('Canonical:'));
  assert.ok(security.includes('Expires:'));

  const swPath = path.resolve('public/sw.js');
  const sw = fs.readFileSync(swPath, 'utf8');
  assert.ok(sw.includes('mantra-meridian-v1'));
});

// -----------------------------------------------------------------------------
// 4. Edge WAF Lite Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Edge WAF instantly drops /wp-admin and /.env with 403 Forbidden', async () => {
  const wpReq = new Request('https://mantrameridianriverside.com/wp-admin');
  const wpRes = await worker.fetch(wpReq, {}, mockCtx);
  assert.equal(wpRes.status, 403);
  assert.equal(wpRes.headers.get('X-Edge-Defense'), 'Active-WAF-Drop');

  const envReq = new Request('https://mantrameridianriverside.com/.env');
  const envRes = await worker.fetch(envReq, {}, mockCtx);
  assert.equal(envRes.status, 403);
  assert.equal(envRes.headers.get('X-Edge-Defense'), 'Active-WAF-Drop');
});

// -----------------------------------------------------------------------------
// 5. Edge Canonical & Apex Normalization Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Edge Canonical 301 redirects www to apex canonical domain with trailing slash', async () => {
  const wwwReq = new Request('https://www.mantrameridianriverside.com/balewadi');
  const res = await worker.fetch(wwwReq, {}, mockCtx);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://mantrameridianriverside.com/balewadi/');
});

await runAsyncTest('Edge Canonical 301 redirects uppercase path to lowercase with trailing slash', async () => {
  const upperReq = new Request('https://mantrameridianriverside.com/Balewadi');
  const res = await worker.fetch(upperReq, {}, mockCtx);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://mantrameridianriverside.com/balewadi/');
});

await runAsyncTest('Edge Canonical 301 enforces trailing slash on directory routes', async () => {
  const slashReq = new Request('https://mantrameridianriverside.com/balewadi');
  const res = await worker.fetch(slashReq, {}, mockCtx);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://mantrameridianriverside.com/balewadi/');
});

await runAsyncTest('Edge Permutation 301 redirects brand queries in 1 single hop with trailing slash', async () => {
  // Test both with and without trailing slash
  const req1 = new Request('https://mantrameridianriverside.com/meridian-mantra-balewadi');
  const res1 = await worker.fetch(req1, {}, mockCtx);
  assert.equal(res1.status, 301);
  assert.equal(res1.headers.get('Location'), 'https://mantrameridianriverside.com/mantra-meridian-balewadi/');

  const req2 = new Request('https://mantrameridianriverside.com/meridian-mantra-balewadi/');
  const res2 = await worker.fetch(req2, {}, mockCtx);
  assert.equal(res2.status, 301);
  assert.equal(res2.headers.get('Location'), 'https://mantrameridianriverside.com/mantra-meridian-balewadi/');

  const reqTypo = new Request('https://mantrameridianriverside.com/mantra-meridian-riverride-balewadi');
  const resTypo = await worker.fetch(reqTypo, {}, mockCtx);
  assert.equal(resTypo.status, 301);
  assert.equal(resTypo.headers.get('Location'), 'https://mantrameridianriverside.com/mantra-meridian-riverside-balewadi/');
});

await runAsyncTest('Edge Canonical 301 strips trailing slash from static file extension requests', async () => {
  const reqXml = new Request('https://mantrameridianriverside.com/sitemaps/properties-1.xml/');
  const resXml = await worker.fetch(reqXml, {}, mockCtx);
  assert.equal(resXml.status, 301);
  assert.equal(resXml.headers.get('Location'), 'https://mantrameridianriverside.com/sitemaps/properties-1.xml');

  const reqRobots = new Request('https://mantrameridianriverside.com/robots.txt/');
  const resRobots = await worker.fetch(reqRobots, {}, mockCtx);
  assert.equal(resRobots.status, 301);
  assert.equal(resRobots.headers.get('Location'), 'https://mantrameridianriverside.com/robots.txt');
});

// -----------------------------------------------------------------------------
// 6. White Bot Optimization & Cookie Isolation Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Worker delivers zero-cookie response with Tier-1 headers to Googlebot', async () => {
  const mockHtml = `<!DOCTYPE html><html><head><title>Test Page</title></head><body><h1>Mantra Meridian</h1></body></html>`;
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const googlebotReq = new Request('https://mantrameridianriverside.com/balewadi/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'cf-ipcountry': 'US',
      'cf-colo': 'SJC'
    }
  });

  const res = await worker.fetch(googlebotReq, env, mockCtx);
  assert.equal(res.status, 200);

  // Crawler Headers
  assert.ok(res.headers.get('X-Robots-Tag')?.includes('index, follow'));
  assert.equal(res.headers.get('X-Crawler-Priority'), 'Tier-1-Verified-WhiteBot');
  assert.equal(res.headers.get('X-WhiteBot-Type'), 'Google-Tier1');

  // CRITICAL: White Bots must never receive Set-Cookie
  assert.equal(res.headers.has('Set-Cookie'), false);

  // AI Search & Ingestion Signals
  assert.equal(res.headers.get('Content-Signal'), 'ai-train=yes, ai-search=yes');
  assert.equal(res.headers.get('X-AI-Context'), 'https://mantrameridianriverside.com/llms-full.txt');

  // Cache-Control & Cache-Tag
  assert.ok(res.headers.get('Cache-Control')?.includes('stale-while-revalidate'));
  assert.ok(res.headers.get('Cache-Tag')?.includes('mantra-balewadi'));
  assert.ok(res.headers.get('Cache-Tag')?.includes('html-pages'));
  assert.equal(res.headers.get('X-Edge-Keywords'), 'mantra meridian, mantra balewadi, mantra riverside, mantra riverside balewadi, mantra meridian balewadi');
});

await runAsyncTest('Worker delivers zero-cookie response with Tier-1 headers to OpenAI GPTBot', async () => {
  const mockHtml = `<!DOCTYPE html><html><head></head><body><h1>AI Test</h1></body></html>`;
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const gptReq = new Request('https://mantrameridianriverside.com/balewadi/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
      'cf-ipcountry': 'US',
      'cf-colo': 'SJC'
    }
  });

  const res = await worker.fetch(gptReq, env, mockCtx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Crawler-Priority'), 'Tier-1-Verified-WhiteBot');
  assert.equal(res.headers.get('X-WhiteBot-Type'), 'Frontier-AI-Crawler');
  assert.equal(res.headers.has('Set-Cookie'), false);
});

// -----------------------------------------------------------------------------
// 7. Human Geolocation & Cookie Assignment Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Worker tags human Indian visitor with domestic market cookie', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>Domestic</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const userReq = new Request('https://mantrameridianriverside.com/balewadi/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      'cf-ipcountry': 'IN',
      'cf-ipcity': 'Pune',
      'cf-region': 'Maharashtra',
      'cf-colo': 'BOM'
    }
  });

  const res = await worker.fetch(userReq, env, mockCtx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Edge-PoP'), 'BOM');
  assert.equal(res.headers.get('X-Edge-Country'), 'IN');
  assert.ok(res.headers.get('Set-Cookie')?.includes('cf_geo_market=domestic'));
});

await runAsyncTest('Worker tags human NRI visitor with nri market cookie', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>NRI</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const nriReq = new Request('https://mantrameridianriverside.com/balewadi/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0',
      'cf-ipcountry': 'AE', // Dubai / UAE
      'cf-ipcity': 'Dubai',
      'cf-colo': 'DXB'
    }
  });

  const res = await worker.fetch(nriReq, env, mockCtx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Edge-PoP'), 'DXB');
  assert.ok(res.headers.get('Set-Cookie')?.includes('cf_geo_market=nri'));
});

// -----------------------------------------------------------------------------
// 8. RFC 5988 Canonical Link, Geo & Cache-Tag Edge Header Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Worker sets RFC 5988 canonical Link header and geospatial coordinates', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>Mantra Riverside</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const req = new Request('https://mantrameridianriverside.com/mantra-riverside/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'cf-ipcountry': 'US'
    }
  });

  const res = await worker.fetch(req, env, mockCtx);
  assert.equal(res.status, 200);

  // Verify RFC 5988 HTTP Link canonical header
  const linkHeader = res.headers.get('Link');
  assert.ok(linkHeader, 'Link header must exist on HTML responses');
  assert.ok(linkHeader.includes('<https://mantrameridianriverside.com/mantra-riverside/>; rel="canonical"'));

  // Verify Geospatial headers for Google Local Search
  assert.equal(res.headers.get('Geo-Position'), '18.5848136;73.7751313');
  assert.equal(res.headers.get('ICBM'), '18.5848136, 73.7751313');
  assert.equal(res.headers.get('Geo-Placename'), 'Balewadi, Pune, Maharashtra, India');

  // Verify route-specific Cache-Tag
  const cacheTag = res.headers.get('Cache-Tag');
  assert.ok(cacheTag, 'Cache-Tag header must exist');
  assert.ok(cacheTag.includes('mantra-riverside'));
});

runTest('BaseLayout contains W3C Speculation Rules API for instant Chrome 121+ pre-rendering', () => {
  const baseLayoutPath = path.resolve(process.cwd(), 'src/layouts/BaseLayout.astro');
  const content = fs.readFileSync(baseLayoutPath, 'utf8');
  assert.ok(content.includes('type="speculationrules"'), 'BaseLayout must include Speculation Rules');
  assert.ok(content.includes('/mantra-riverside/'), 'Speculation Rules must include /mantra-riverside/');
  assert.ok(content.includes('/mantra-meridian/'), 'Speculation Rules must include /mantra-meridian/');
});

// -----------------------------------------------------------------------------
// 9. Googlebot Crawl Budget Protection Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Googlebot parameter requests are instantly 301 redirected to canonical path', async () => {
  const googlebotParamReq = new Request('https://mantrameridianriverside.com/balewadi/?utm_source=google&gclid=test12345', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'cf-ipcountry': 'US'
    }
  });

  const res = await worker.fetch(googlebotParamReq, {}, mockCtx);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('Location'), 'https://mantrameridianriverside.com/balewadi/');
});

await runAsyncTest('AdsBot-Google with ad tracking parameters receives 200 OK without redirect', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>AdsBot Test</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const adsBotReq = new Request('https://mantrameridianriverside.com/balewadi/?gclid=test_gclid_ads_123', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 5.0; en-us; Nexus 5 Build/JRA78Y) AppleWebKit/537.36 (KHTML, like Gecko; Google-Adwords-Instant) Chrome/38.0.1025.166 Mobile Safari/537.36 (compatible; AdsBot-Google-Mobile; +http://www.google.com/mobile/adsbot.html)',
      'cf-ipcountry': 'US'
    }
  });

  const res = await worker.fetch(adsBotReq, env, mockCtx);
  assert.equal(res.status, 200, 'AdsBot-Google must receive 200 OK directly for Google Ads compliance');
});

// -----------------------------------------------------------------------------
// 10. Googlebot Optimized Crawl Status & HTMLRewriter Dynamic Headers
// -----------------------------------------------------------------------------
await runAsyncTest('Googlebot receives Authorized-Optimized-Crawl and HTMLRewriter dynamic headers', async () => {
  const mockHtml = `<!DOCTYPE html><html><head></head><body><h1>Mantra Meridian Balewadi</h1></body></html>`;
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const googlebotReq = new Request('https://mantrameridianriverside.com/mantra-meridian-riverside/price/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'cf-ipcountry': 'US',
      'cf-colo': 'IAD'
    }
  });

  const res = await worker.fetch(googlebotReq, env, mockCtx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Googlebot-Status'), 'Authorized-Optimized-Crawl');
  assert.equal(res.headers.get('X-Edge-Rendering'), 'Cloudflare-Worker-HTMLRewriter-Dynamic');
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.ok(res.headers.get('Vary')?.includes('User-Agent'));
});

// -----------------------------------------------------------------------------
// 11. Extended Googlebot Ecosystem Identification Tests
// -----------------------------------------------------------------------------
runTest('identifyWhiteBot accurately classifies Google-InspectionTool, Mobile and Storebot', () => {
  const inspectionTool = identifyWhiteBot('Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)');
  assert.equal(inspectionTool.isWhiteBot, true);
  assert.equal(inspectionTool.isGooglebot, true);
  assert.equal(inspectionTool.botType, 'Google-Tier1');
  assert.equal(inspectionTool.shouldStripMarketingScripts, true);

  const mobileBot = identifyWhiteBot('Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
  assert.equal(mobileBot.isWhiteBot, true);
  assert.equal(mobileBot.isGooglebot, true);
  assert.equal(mobileBot.botType, 'Google-Tier1');

  const storeBot = identifyWhiteBot('Mozilla/5.0 (X11; Linux x86_64; Storebot-Google/1.0; +http://www.google.com/bot.html) Chrome/120.0.0.0 Safari/537.36');
  assert.equal(storeBot.isWhiteBot, true);
  assert.equal(storeBot.isGooglebot, true);
  assert.equal(storeBot.botType, 'Google-Tier1');
});

// -----------------------------------------------------------------------------
// 12. Dynamic BreadcrumbList, Sitelinks Searchbox & Semantic Fallback Tests
// -----------------------------------------------------------------------------
runTest('generateBreadcrumbJsonLd and generateSitelinksSearchBoxJsonLd create valid Schema.org graphs', () => {
  const breadcrumbHome = JSON.parse(generateBreadcrumbJsonLd('/'));
  assert.equal(breadcrumbHome['@type'], 'BreadcrumbList');
  assert.equal(breadcrumbHome.itemListElement.length, 1);

  const breadcrumbSubpage = JSON.parse(generateBreadcrumbJsonLd('/mantra-meridian-riverside/2-bhk/'));
  assert.equal(breadcrumbSubpage['@type'], 'BreadcrumbList');
  assert.equal(breadcrumbSubpage.itemListElement.length, 3);
  assert.equal(breadcrumbSubpage.itemListElement[1].name, 'Mantra Meridian Riverside');
  assert.equal(breadcrumbSubpage.itemListElement[2].name, '2 BHK Residences');

  const sitelinks = JSON.parse(generateSitelinksSearchBoxJsonLd());
  assert.equal(sitelinks['@type'], 'WebSite');
  assert.equal(sitelinks.potentialAction['@type'], 'SearchAction');
  assert.ok(sitelinks.potentialAction.target.urlTemplate.includes('mantrameridianriverside.com'));

  assert.ok(NOSCRIPT_GOOGLEBOT_FALLBACK.includes('P52100045688'));
  assert.ok(NOSCRIPT_GOOGLEBOT_FALLBACK.includes('Mantra Meridian Riverside Balewadi'));
});

// -----------------------------------------------------------------------------
// 12. Digital Fortress WAF, Security Headers & Edge Longevity Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Edge WAF drops vulnerability scanner User-Agents (Nikto, SQLMap, Gobuster) with 403 Forbidden', async () => {
  const scanners = ['Nikto/2.1.6', 'sqlmap/1.7#stable', 'gobuster/3.5', 'Acunetix', 'DirBuster-1.0-RC1'];
  for (const ua of scanners) {
    const req = new Request('https://mantrameridianriverside.com/', {
      headers: { 'User-Agent': ua }
    });
    const res = await worker.fetch(req, {}, mockCtx);
    assert.equal(res.status, 403, `Scanner UA "${ua}" should receive 403 Forbidden`);
    assert.equal(res.headers.get('X-Edge-Defense'), 'Active-WAF-Drop');
    assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
  }
});

await runAsyncTest('Edge WAF drops path traversal and null-byte injection attempts with 403 Forbidden', async () => {
  const hostileUrls = [
    'https://mantrameridianriverside.com/../../etc/passwd',
    'https://mantrameridianriverside.com/%2e%2e/%2e%2e/secret',
    'https://mantrameridianriverside.com/images/hero.webp%00.php'
  ];
  for (const url of hostileUrls) {
    const req = new Request(url);
    const res = await worker.fetch(req, {}, mockCtx);
    assert.equal(res.status, 403, `Hostile URL "${url}" should receive 403 Forbidden`);
    assert.equal(res.headers.get('X-Edge-Defense'), 'Active-WAF-Drop');
  }
});

await runAsyncTest('Edge WAF drops SQL injection and XSS exploit patterns in query string with 403 Forbidden', async () => {
  const exploitUrls = [
    'https://mantrameridianriverside.com/?id=1+union+select+1,2,3',
    'https://mantrameridianriverside.com/?search=%3Cscript%3Ealert(1)%3C/script%3E',
    'https://mantrameridianriverside.com/?ref=benchmark(5000000,MD5(1))'
  ];
  for (const url of exploitUrls) {
    const req = new Request(url);
    const res = await worker.fetch(req, {}, mockCtx);
    assert.equal(res.status, 403, `Exploit probe "${url}" should receive 403 Forbidden`);
    assert.equal(res.headers.get('X-Edge-Defense'), 'Active-WAF-Drop');
  }
});

await runAsyncTest('Edge Worker returns strict Content-Security-Policy, HSTS preload, and permissions headers', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>Fortress</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const req = new Request('https://mantrameridianriverside.com/mantra-meridian-riverside/');
  const res = await worker.fetch(req, env, mockCtx);
  assert.equal(res.status, 200);

  // Validate Digital Fortress Security Headers against declared dictionary
  for (const [key, value] of Object.entries(FORTRESS_SECURITY_HEADERS)) {
    assert.equal(res.headers.get(key), value, `Header "${key}" must match fortress definition`);
  }
  assert.equal(res.headers.get('Content-Security-Policy'), FORTRESS_CSP);
  assert.ok(res.headers.get('Permissions-Policy')?.includes('camera=()'));
  assert.ok(res.headers.get('Permissions-Policy')?.includes('microphone=()'));
});

await runAsyncTest('Edge Worker serves stale-if-error 30-day resilience and stale-while-revalidate longevity', async () => {
  const mockHtml = '<!DOCTYPE html><html><head></head><body><h1>Forever</h1></body></html>';
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };

  const req = new Request('https://mantrameridianriverside.com/');
  const res = await worker.fetch(req, env, mockCtx);
  assert.equal(res.status, 200);

  const cacheControl = res.headers.get('Cache-Control');
  assert.ok(cacheControl, 'Cache-Control header must exist');
  assert.ok(cacheControl.includes('stale-while-revalidate=604800'), 'Should include 7-day stale-while-revalidate');
  assert.ok(cacheControl.includes('stale-if-error=2592000'), 'Should include 30-day stale-if-error for permanent resilience');
});

runTest('Digital Fortress Service Worker v4 caches essential offline shell and RFC 9116 security policy is valid through 2028', () => {
  const swPath = path.resolve('public/sw.js');
  const sw = fs.readFileSync(swPath, 'utf8');
  assert.ok(sw.includes('mantra-meridian-v4-fortress'), 'Service Worker must use v4 fortress cache name');
  assert.ok(sw.includes('/offline.html'), 'Service worker must cache offline.html');
  assert.ok(sw.includes('/mantra-meridian-riverside/'), 'Service worker must precache flagship landing page');

  const securityPath = path.resolve('public/.well-known/security.txt');
  const security = fs.readFileSync(securityPath, 'utf8');
  assert.ok(security.includes('security@mantrameridianriverside.com'), 'security.txt must list security email');
  assert.ok(security.includes('2028-12-31'), 'security.txt expiration must be extended through 2028');
});

await runAsyncTest('Edge Worker instantly satisfies Google Search Console dynamic verification and Bing/IndexNow global keys', async () => {
  const env = {};

  // 1. Test Google Site Verification Wildcard
  const gReq = new Request('https://mantrameridianriverside.com/google4c7e6b0a9f1248a881335b2e3a1d95c2.html');
  const gRes = await worker.fetch(gReq, env, mockCtx);
  assert.equal(gRes.status, 200);
  assert.equal(gRes.headers.get('Content-Type'), 'text/html; charset=utf-8');
  const gText = await gRes.text();
  assert.equal(gText, 'google-site-verification: google4c7e6b0a9f1248a881335b2e3a1d95c2.html');

  // Test dynamic arbitrary Google code
  const gAnyReq = new Request('https://mantrameridianriverside.com/google9988776655443322.html');
  const gAnyRes = await worker.fetch(gAnyReq, env, mockCtx);
  assert.equal(gAnyRes.status, 200);
  const gAnyText = await gAnyRes.text();
  assert.equal(gAnyText, 'google-site-verification: google9988776655443322.html');

  // 2. Test Microsoft BingSiteAuth.xml
  const bReq = new Request('https://mantrameridianriverside.com/BingSiteAuth.xml');
  const bRes = await worker.fetch(bReq, env, mockCtx);
  assert.equal(bRes.status, 200);
  assert.equal(bRes.headers.get('Content-Type'), 'application/xml; charset=utf-8');
  const bText = await bRes.text();
  assert.ok(bText.includes('<user>4c7e6b0a9f1248a881335b2e3a1d95c2</user>'));

  // 3. Test IndexNow key verification text endpoint
  const kReq = new Request('https://mantrameridianriverside.com/4c7e6b0a9f1248a881335b2e3a1d95c2.txt');
  const kRes = await worker.fetch(kReq, env, mockCtx);
  assert.equal(kRes.status, 200);
  assert.equal(kRes.headers.get('Content-Type'), 'text/plain; charset=utf-8');
  const kText = await kRes.text();
  assert.equal(kText, '4c7e6b0a9f1248a881335b2e3a1d95c2');
});

runTest('Global verification static files exist in public directory with exact cryptographic keys', () => {
  const bingPath = path.resolve('public/BingSiteAuth.xml');
  assert.ok(fs.existsSync(bingPath), 'public/BingSiteAuth.xml must exist');
  const bingContent = fs.readFileSync(bingPath, 'utf8');
  assert.ok(bingContent.includes('<user>4c7e6b0a9f1248a881335b2e3a1d95c2</user>'));

  const googleHtmlPath = path.resolve('public/google4c7e6b0a9f1248a881335b2e3a1d95c2.html');
  assert.ok(fs.existsSync(googleHtmlPath), 'public/google4c7e6b0a9f1248a881335b2e3a1d95c2.html must exist');
  const googleHtmlContent = fs.readFileSync(googleHtmlPath, 'utf8');
  assert.equal(googleHtmlContent.trim(), 'google-site-verification: google4c7e6b0a9f1248a881335b2e3a1d95c2.html');

  const indexNowPath = path.resolve('public/4c7e6b0a9f1248a881335b2e3a1d95c2.txt');
  assert.ok(fs.existsSync(indexNowPath), 'public/4c7e6b0a9f1248a881335b2e3a1d95c2.txt must exist');
  const indexNowContent = fs.readFileSync(indexNowPath, 'utf8');
  assert.equal(indexNowContent.trim(), '4c7e6b0a9f1248a881335b2e3a1d95c2');
});

// -----------------------------------------------------------------------------
// 19. Google Keyword Planner Programmatic Route Resolver Tests
// -----------------------------------------------------------------------------
runTest('resolveRouteKeywords dynamically resolves Google Keyword Planner clusters per route', () => {
  // Homepage & Core Brand
  const homeKw = resolveRouteKeywords('/');
  assert.ok(homeKw.targetKeywords.includes('mantra meridian'));
  assert.ok(homeKw.targetKeywords.includes('mantra balewadi'));
  assert.ok(homeKw.brandAliases.includes('Mantra Meridian'));
  assert.equal(homeKw.edgeKeywordsHeader, 'mantra meridian, mantra balewadi, mantra riverside, mantra riverside balewadi, mantra meridian balewadi');

  // Balewadi corridor
  const balewadiKw = resolveRouteKeywords('/balewadi/');
  assert.ok(balewadiKw.targetKeywords.includes('flats in Balewadi'));
  assert.ok(balewadiKw.searchAuthority.includes('Mantra Balewadi'));

  // Price & commercial
  const priceKw = resolveRouteKeywords('/price/');
  assert.ok(priceKw.targetKeywords.includes('Mantra Meridian price'));
  assert.ok(priceKw.searchAuthority.includes('Cost Sheet'));

  // Sky Duplex
  const duplexKw = resolveRouteKeywords('/duplex/');
  assert.ok(duplexKw.targetKeywords.includes('3 BHK duplex in Balewadi'));
  assert.ok(duplexKw.searchAuthority.includes('Sky Duplex'));

  // Programmatic portal
  const progSlug = 'mantra-meridian-riverside-2-bhk-flats-balewadi-price-cost-sheet';
  const progKw = resolveRouteKeywords(`/properties/${progSlug}/`);
  assert.ok(progKw.targetKeywords.includes('2 BHK Riverside Residences'));
  assert.ok(progKw.targetKeywords.includes('Balewadi'));
  assert.ok(progKw.searchAuthority.includes('2 BHK Riverside Residences'));

  // Programmatic Page Data keywords verification
  const progData = resolveProgrammaticSlug(progSlug);
  assert.ok(progData);
  assert.ok(progData.keywords.includes('2 BHK Riverside Residences'));
  assert.ok(progData.keywordsList.length >= 10);
});

// -----------------------------------------------------------------------------
// 17. Markdown for Agents Content Negotiation Tests
// -----------------------------------------------------------------------------
await runAsyncTest('Markdown for Agents negotiates Accept: text/markdown and strips HTML formatting cleanly', async () => {
  assert.equal(acceptsMarkdown('text/markdown'), true);
  assert.equal(acceptsMarkdown('text/markdown, text/html;q=0.9'), true);
  assert.equal(acceptsMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'), false);
  assert.equal(acceptsMarkdown('text/markdown;q=0, text/html;q=1.0'), false);

  const sampleHtml = `<!DOCTYPE html><html><head><title>Mantra Meridian</title><meta name="description" content="8-acre riverfront homes" /></head><body><nav>Skip Nav</nav><main><h1>Mantra Meridian Riverside</h1><p>Starting from <strong>₹1.29 Cr*</strong> in <a href="/balewadi/">Balewadi</a>.</p><table><tr><th>Type</th><th>Area</th></tr><tr><td>2 BHK</td><td>815 sq.ft.</td></tr></table></main><footer>Copyright</footer></body></html>`;
  const md = htmlToCleanMarkdown(sampleHtml, 'https://mantrameridianriverside.com/');
  assert.ok(md.includes('title: "Mantra Meridian"'));
  assert.ok(md.includes('# Mantra Meridian Riverside'));
  assert.ok(md.includes('**₹1.29 Cr***'));
  assert.ok(md.includes('[Balewadi](/balewadi/)'));
  assert.ok(md.includes('| Type | Area |'));
  assert.ok(!md.includes('Skip Nav'));
  assert.ok(!md.includes('Copyright'));
  assert.ok(estimateMarkdownTokens(md) > 10);

  const mdEnv = {
    ASSETS: {
      fetch: async () => new Response(sampleHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };
  const mdReq = new Request('https://mantrameridianriverside.com/', {
    headers: { 'User-Agent': 'ClaudeBot/1.0', 'Accept': 'text/markdown' }
  });
  const mdRes = await worker.fetch(mdReq, mdEnv, mockCtx);
  assert.equal(mdRes.status, 200);
  assert.ok((mdRes.headers.get('content-type') || '').includes('text/markdown'));
  assert.ok((mdRes.headers.get('vary') || '').includes('Accept'));
  assert.ok(Number(mdRes.headers.get('x-markdown-tokens')) > 0);
  const mdBody = await mdRes.text();
  assert.ok(mdBody.includes('# Mantra Meridian'));
});

// -----------------------------------------------------------------------------
// 18. RFC 9727 API Catalog & OpenAPI Spec Validation
// -----------------------------------------------------------------------------
runTest('RFC 9727 /.well-known/api-catalog and OpenAPI spec are valid', () => {
  const catalogPath = path.resolve(process.cwd(), 'public/.well-known/api-catalog');
  assert.ok(fs.existsSync(catalogPath), 'public/.well-known/api-catalog must exist');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  assert.ok(Array.isArray(catalog.linkset) && catalog.linkset.length >= 2);
  for (const entry of catalog.linkset) {
    assert.ok(typeof entry.anchor === 'string' && entry.anchor.startsWith('https://'));
    assert.ok(Array.isArray(entry['service-desc']) && entry['service-desc'].length > 0);
    assert.ok(Array.isArray(entry['service-doc']) && entry['service-doc'].length > 0);
  }

  const openapiPath = path.resolve(process.cwd(), 'public/api/openapi.json');
  assert.ok(fs.existsSync(openapiPath), 'public/api/openapi.json must exist');
  const openapi = JSON.parse(fs.readFileSync(openapiPath, 'utf8'));
  assert.ok(openapi.openapi && openapi.paths['/api/property-status'] && openapi.paths['/api/gemini/']);
});

// -----------------------------------------------------------------------------
// 19. Cloudflare & Google Infrastructure Whitelist Tests
// -----------------------------------------------------------------------------
runTest('identifyWhiteBot whitelists entire Cloudflare & Google infrastructure via UA and ASN', () => {
  const cfSsl = identifyWhiteBot('Cloudflare-SSLDetector');
  assert.equal(cfSsl.isWhiteBot, true);
  assert.equal(cfSsl.isCloudflareInfra, true);
  assert.equal(cfSsl.botType, 'Cloudflare-Infra');

  const cfAsn = identifyWhiteBot('CustomEdgeFetch/1.0', { asn: 13335 });
  assert.equal(cfAsn.isWhiteBot, true);
  assert.equal(cfAsn.isCloudflareInfra, true);

  const googleNotebook = identifyWhiteBot('Google-NotebookLM');
  assert.equal(googleNotebook.isWhiteBot, true);
  assert.equal(googleNotebook.isGooglebot, true);
  assert.equal(googleNotebook.isGoogleInfra, true);

  const geminiResearch = identifyWhiteBot('Gemini-Deep-Research');
  assert.equal(geminiResearch.isWhiteBot, true);
  assert.equal(geminiResearch.isGoogleInfra, true);

  const googleCloudAsn = identifyWhiteBot('GoogleCloudService/1.0', { asn: 396982 });
  assert.equal(googleCloudAsn.isWhiteBot, true);
  assert.equal(googleCloudAsn.isGoogleInfra, true);
  assert.equal(googleCloudAsn.botType, 'Google-Infra-ASN');
});

await runAsyncTest('Worker emits X-Edge-Whitelist: Cloudflare-Google-Infra for Google and Cloudflare infra', async () => {
  const mockHtml = `<!DOCTYPE html><html><head><title>Test Page</title></head><body><h1>Mantra Meridian</h1></body></html>`;
  const env = {
    ASSETS: {
      fetch: async () => new Response(mockHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })
    }
  };
  const req = new Request('https://mantrameridianriverside.com/', {
    headers: {
      'User-Agent': 'Google-InspectionTool/1.0'
    }
  });
  const res = await worker.fetch(req, env, mockCtx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Edge-Whitelist'), 'Cloudflare-Google-Infra');
});

// -----------------------------------------------------------------------------
// Test Summary
// -----------------------------------------------------------------------------
console.log(`\n📊 Test Suite Complete: ${passedTests}/${totalTests} tests passed.`);
if (passedTests === totalTests) {
  console.log('🎉 All Cloudflare Edge SEO Worker & White Bot tests passed successfully!\n');
  process.exit(0);
} else {
  console.error(`❌ ${totalTests - passedTests} test(s) failed.\n`);
  process.exit(1);
}
