import { defineMiddleware } from 'astro:middleware';
import { identifyWhiteBot } from './utils/bot-detection';
import { resolveRouteKeywords } from './data/keywords';
import { acceptsMarkdown, estimateMarkdownTokens, htmlToCleanMarkdown } from './utils/markdown-negotiation';

// Edge runtime resilience: ensure MessageChannel exists on global scope
if (typeof (globalThis as any).MessageChannel === 'undefined') {
  (globalThis as any).MessageChannel = class MessageChannel {
    port1: any;
    port2: any;
    constructor() {
      let p1Msg: ((e: any) => void) | null = null;
      let p2Msg: ((e: any) => void) | null = null;
      this.port1 = {
        set onmessage(fn: (e: any) => void) { p1Msg = fn; },
        get onmessage(): any { return p1Msg ?? (() => {}); },
        postMessage: (data: any) => { queueMicrotask(() => { if (p2Msg) p2Msg({ data }); }); },
        close: () => {}
      };
      this.port2 = {
        set onmessage(fn: (e: any) => void) { p2Msg = fn; },
        get onmessage(): any { return p2Msg ?? (() => {}); },
        postMessage: (data: any) => { queueMicrotask(() => { if (p1Msg) p1Msg({ data }); }); },
        close: () => {}
      };
    }
  };
}

/**
 * ULTRA-ADVANCED CLOUDFLARE EDGE MIDDLEWARE
 * Executed on Cloudflare Edge PoPs globally (Mumbai, Pune, Delhi, Singapore, Dubai, London, Frankfurt)
 * 
 * Features:
 * 1. Cloudflare 103 Early Hints & Preload Links
 * 2. Edge WAF & Zero-Day Exploit Protection (< 1ms drop at edge)
 * 3. Edge Canonical URL Normalization (prevents Google index fragmentation)
 * 4. Cloudflare Geo-Intelligence & Dynamic NRI Market Segmentation (Set-Cookie)
 * 5. Googlebot & Search Engine Tier-1 Fast-Path Optimizations
 * 6. Google Core Web Vitals Edge Server-Timing Telemetry
 * 7. Cloudflare Flagship HTMLRewriter Streaming DOM Transformation
 */

const BLOCKED_PROBES = [
  '/wp-admin',
  '/wp-login.php',
  '/wp-content',
  '/wp-includes',
  '/xmlrpc.php',
  '/.env',
  '/.git',
  '/phpmyadmin',
  '/config.json',
  '/.aws',
  '/cgi-bin/',
  '/solr/',
  '/actuator/',
  '/v2/_catalog',
  '/telescope/',
  '/debug/default/view'
];

export const onRequest = defineMiddleware(async (context, next) => {
  // If prerendering static routes at build time, bypass request headers check
  if (context.isPrerendered) {
    return next();
  }

  const startTime = performance.now();
  const { request, url } = context;
  const pathname = url.pathname;

  // 1. Edge WAF: Drop malicious probes immediately with 403 Forbidden at the Edge
  if (BLOCKED_PROBES.some((probe) => pathname.toLowerCase().startsWith(probe))) {
    return new Response('Forbidden: Access Denied by Cloudflare Edge Security Layer', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Edge-Defense': 'Active-WAF-Drop'
      }
    });
  }

  // 1B. Dynamic Search Engine Verification & Global Key Interceptors
  // Universal Google Search Console HTML Verification Interceptor (matches ANY google*.html file request)
  const googleMatch = pathname.match(/^\/google([a-z0-9_-]+)\.html$/i);
  if (googleMatch) {
    return new Response(`google-site-verification: google${googleMatch[1]}.html`, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
        'X-Robots-Tag': 'noindex'
      }
    });
  }

  // Universal IndexNow / Search Engine Verification Key Interceptor (matches /<32-hex-key>.txt)
  const keyTxtMatch = pathname.match(/^\/([a-f0-9]{32})\.txt$/i);
  if (keyTxtMatch) {
    return new Response(keyTxtMatch[1], {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
        'X-Robots-Tag': 'noindex'
      }
    });
  }

  // Microsoft Bing Webmaster Tools Auth XML Interceptor
  if (pathname === '/BingSiteAuth.xml') {
    return new Response(`<?xml version="1.0"?>\n<users>\n  <user>4c7e6b0a9f1248a881335b2e3a1d95c2</user>\n</users>`, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=86400'
      }
    });
  }

  // 2. Edge Canonical URL Normalization: Prevent Duplicate Content & Fragmented Equity in Google Index
  // A. Apex Domain Enforcement: Redirect www to apex canonical domain
  if (url.hostname === 'www.mantrameridianriverside.com') {
    const rawPath = pathname.replace(/\/+$/, '');
    const isFile = /\.[a-zA-Z0-9]+$/.test(pathname);
    const targetPath = isFile ? pathname : (rawPath === '' ? '/' : `${rawPath}/`);
    return Response.redirect(`https://mantrameridianriverside.com${targetPath}${url.search}`, 301);
  }

  const isStaticAsset = (
    pathname.startsWith('/api') ||
    pathname.startsWith('/assets') ||
    pathname.startsWith('/_astro') ||
    pathname.startsWith('/_image') ||
    pathname.startsWith('/.well-known/') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  );

  // B. Lowercase path enforcement with trailing slash
  if (!isStaticAsset && /[A-Z]/.test(pathname)) {
    const lowerPath = pathname.toLowerCase().replace(/\/+$/, '');
    const targetPath = lowerPath === '' ? '/' : `${lowerPath}/`;
    return Response.redirect(`${url.origin}${targetPath}${url.search}`, 301);
  }

  // C. Enforce trailing slashes on all directory routes to match Cloudflare Pages routing
  if (!isStaticAsset && !pathname.endsWith('/')) {
    return Response.redirect(`${url.origin}${pathname}/${url.search}`, 301);
  }

  // D. Consolidate overlapping brand-permutation doorway routes to canonical homepage (301)
  const CONSOLIDATED_BRAND_PATHS = new Set([
    '/mantra-meridian/',
    '/mantra-balewadi/',
    '/mantra-riverside/',
    '/mantra-riverside-balewadi/',
    '/mantra-meridian-balewadi/',
  ]);
  if (CONSOLIDATED_BRAND_PATHS.has(pathname)) {
    return Response.redirect('https://mantrameridianriverside.com/', 301);
  }

  // 3. Extract Cloudflare Edge Geo-Intelligence
  const cfCountry = request.headers.get('cf-ipcountry') || 'IN';
  const cfCity = request.headers.get('cf-ipcity') || 'Pune';
  const cfRegion = request.headers.get('cf-region') || 'Maharashtra';
  const cfRay = request.headers.get('cf-ray') || 'local-edge';
  const cfColo = request.headers.get('cf-colo') || 'BOM'; // Default Mumbai/Pune PoP

  // Tag NRI status for UAE (Dubai), US, UK, SG, QA, SA, CA, AU investors
  const isNRI = ['AE', 'US', 'GB', 'SG', 'QA', 'SA', 'CA', 'AU'].includes(cfCountry.toUpperCase());

  // Store in context.locals for pages to consume dynamically
  context.locals.geo = {
    country: cfCountry,
    city: cfCity,
    region: cfRegion,
    colo: cfColo,
    ray: cfRay,
    isNRI
  };

  // 4. Detect Verified White Bots (Search Engines & AI Crawlers)
  const userAgent = request.headers.get('user-agent') || '';
  const botInfo = identifyWhiteBot(userAgent, (request as any).cf);

  // Execute standard Astro server handler
  const response = await next();

  // 5. Inject Edge Performance & Google Ecosystem Hardening Headers
  const endTime = performance.now();
  const edgeDuration = (endTime - startTime).toFixed(2);

  // Server Timing for Google Core Web Vitals diagnostic auditing
  response.headers.set(
    'Server-Timing',
    `cf-edge;desc="Cloudflare Edge Execution";dur=${edgeDuration}, cf-colo;desc="${cfColo}", cf-country;desc="${cfCountry}"`
  );

  // Pass Edge Geo headers back for client consumption and verification
  response.headers.set('X-Edge-PoP', cfColo);
  response.headers.set('X-Edge-Country', cfCountry);
  response.headers.set('X-Edge-City', cfCity);
  response.headers.set('X-Edge-Ray', cfRay);
  response.headers.set('X-Edge-Execution-Time', `${edgeDuration}ms`);

  // Set Geo Market segmentation cookie for NRI routing only for humans (never pollute bots)
  const marketTag = isNRI ? 'nri' : 'domestic';
  if (!botInfo.isWhiteBot) {
    response.headers.set(
      'Set-Cookie',
      `cf_geo_market=${marketTag}; Path=/; Max-Age=86400; SameSite=Lax; Secure`
    );
  }

  // 103 Early Hints & RFC 8288 / RFC 9727 Agent Discovery Link headers
  const acceptHeader = request.headers.get('accept') || '';
  const discoveryLinks = '</.well-known/api-catalog>; rel="api-catalog", </api/openapi.json>; rel="service-desc", </llms.txt>; rel="service-doc", </.well-known/openid-configuration>; rel="describedby"';
  if (acceptHeader.includes('text/html')) {
    response.headers.set(
      'Link',
      `${discoveryLinks}, </assets/mantra-meridian-hero.webp>; rel=preload; as=image; type="image/webp"; fetchpriority=high, <https://fonts.googleapis.com>; rel=preconnect, <https://fonts.gstatic.com>; rel=preconnect; crossorigin`
    );
  } else {
    response.headers.set('Link', discoveryLinks);
  }

  // Ensure Verified White Bots & Cloudflare/Google Infra receive explicit indexing & whitelist signals (keep /properties/* noindex, follow)
  if (botInfo.isGoogleInfra || botInfo.isCloudflareInfra) {
    response.headers.set('X-Edge-Whitelist', 'Cloudflare-Google-Infra');
  }
  if (url.pathname.startsWith('/properties')) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  } else if (botInfo.isWhiteBot) {
    response.headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    response.headers.set('X-Crawler-Priority', 'Tier-1-Verified-WhiteBot');
    response.headers.set('X-WhiteBot-Type', botInfo.botType);
    response.headers.set('Content-Signal', 'ai-train=yes, ai-search=yes');
    response.headers.set('X-AI-Context', 'https://mantrameridianriverside.com/llms-full.txt');
  }

  // Edge Caching headers with Stale-While-Revalidate and Cache-Tag
  const contentType = response.headers.get('content-type') || '';
  const routeKeywords = resolveRouteKeywords(url.pathname);

  if (contentType.includes('text/html')) {
    response.headers.set('Vary', 'Accept, Accept-Encoding, User-Agent');

    // Markdown for Agents: Accept: text/markdown content negotiation
    if (response.status === 200 && acceptsMarkdown(acceptHeader)) {
      const html = await response.text();
      const markdown = htmlToCleanMarkdown(html, url.toString());
      const tokens = estimateMarkdownTokens(markdown);
      return new Response(markdown, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept, Accept-Encoding, User-Agent',
          'x-markdown-tokens': String(tokens),
          'Content-Signal': 'ai-train=yes, ai-search=yes',
          'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
          'X-Robots-Tag': url.pathname.startsWith('/properties') ? 'noindex, follow' : 'index, follow',
          'X-Edge-PoP': cfColo,
          'X-Edge-Execution-Time': `${edgeDuration}ms`
        }
      });
    }

    response.headers.set(
      'Cache-Control',
      'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800'
    );
    response.headers.set('Cache-Tag', 'mantra-meridian, mantra-balewadi, mantra-riverside, html-pages, riverside-balewadi');
    response.headers.set('X-Edge-Keywords', routeKeywords.edgeKeywordsHeader);
  }
  if (contentType.includes('text/html') && typeof (globalThis as any).HTMLRewriter !== 'undefined') {
    const TARGET_IMAGE_ALTS = [
      'Mantra Meridian Balewadi Luxury Residences',
      'Mantra Riverside Balewadi Riverfront Living',
      'Mantra Meridian Pune 2, 3, 4 BHK Apartments',
      'Mantra Balewadi by Mantra Properties',
      'Mantra Riverside Luxury River-Facing Homes',
      'Mantra Meridian Balewadi Signature Sky Duplex'
    ];
    let altCounter = 0;

    const RewriterClass = (globalThis as any).HTMLRewriter;
    const rewriter = new RewriterClass()
      // A. Edge Metadata, 5-Keyword Cluster, Brand Aliases & Localized Geo-Intent Injections in <head>
      .on('head', {
        element(head: any) {
          const nriMeta = isNRI ? '<meta name="target-market" content="NRI Luxury Property Investment" />\n' : '';

          head.append(
            `<meta name="cf-edge-pop" content="${cfColo}" />\n<meta name="cf-edge-speed" content="${edgeDuration}ms" />\n<meta name="cf-edge-geo" content="${cfCity}, ${cfRegion}, ${cfCountry}" />\n<meta name="cf-edge-market" content="${marketTag}" />\n${nriMeta}<meta property="og:locality" content="Balewadi" />\n<meta property="og:region" content="Maharashtra" />\n<meta property="og:postal-code" content="411045" />\n<meta property="og:country-name" content="India" />\n<link rel="dns-prefetch" href="//fonts.googleapis.com" />\n<link rel="dns-prefetch" href="//fonts.gstatic.com" />\n<link rel="dns-prefetch" href="//maps.google.com" />\n<link rel="dns-prefetch" href="//www.google.com" />\n<link rel="dns-prefetch" href="//www.google-analytics.com" />\n<link rel="dns-prefetch" href="//www.googletagmanager.com" />\n`,
            { html: true }
          );
        }
      })
      // B. Google SERP Snippet Quality Protection: Suppress boilerplate legal disclaimers
      .on('.legal-disclaimer, [data-nosnippet-candidate], footer small, .disclaimer, [data-nosnippet]', {
        element(el: any) {
          el.setAttribute('data-nosnippet', 'true');
        }
      })
      // C. Edge Internal Link Canonicalization & External Link Hardening
      .on('a[href]', {
        element(el: any) {
          const href = el.getAttribute('href') || '';
          // C1. Internal Links: Heal uppercase paths and ensure trailing slashes on the wire before search engines read them
          if (
            href.startsWith('/') &&
            !href.startsWith('/api') &&
            !href.startsWith('/assets') &&
            !href.startsWith('/_astro') &&
            !href.startsWith('//')
          ) {
            const [pathAndQuery, hashPart] = href.split('#');
            const [pathPart, queryPart] = pathAndQuery.split('?');
            // Only normalize directory paths (ignore static files with extensions like .pdf, .xml, .webp)
            if (!/\.[a-zA-Z0-9]+$/.test(pathPart)) {
              const cleanPath = pathPart.toLowerCase().replace(/\/+$/, '');
              const normPath = cleanPath === '' ? '/' : `${cleanPath}/`;
              let normalizedHref = normPath;
              if (queryPart) normalizedHref += `?${queryPart}`;
              if (hashPart) normalizedHref += `#${hashPart}`;
              if (normalizedHref !== href) {
                el.setAttribute('href', normalizedHref);
              }
            }
          }
          // C2. External Links: Enforce noopener noreferrer for security and link equity defense
          if (href.startsWith('http') && !href.includes('mantrameridianriverside.com')) {
            const rel = el.getAttribute('rel') || '';
            if (!rel.includes('noopener')) {
              el.setAttribute('rel', `${rel} noopener noreferrer`.trim());
            }
          }
        }
      })
      // E. Voice Search & Speakable Heading Markers (identical DOM for bots and humans — zero cloaking)
      .on('h1, h2, .speakable-summary', {
        element(el: any) {
          el.setAttribute('data-speakable', 'true');
        }
      })
      // F. Core Web Vitals LCP Hero Image Prioritization (no rotational keyword alt-stuffing)
      .on('img', {
        element(el: any) {
          const src = el.getAttribute('src') || '';
          const className = el.getAttribute('class') || '';
          const isHero = src.includes('mantra-meridian-hero') || className.includes('hero') || el.hasAttribute('data-hero');
          const currentAlt = el.getAttribute('alt') || '';

          if (!currentAlt || currentAlt === 'image' || currentAlt === 'photo' || currentAlt === 'hero') {
            el.setAttribute(
              'alt',
              isHero
                ? 'Mantra Meridian Riverside Balewadi Architectural Facade'
                : 'Mantra Meridian Riverside Balewadi Residences'
            );
          }

          if (!el.getAttribute('width') && !el.getAttribute('height')) {
            if (isHero) {
              el.setAttribute('width', '1600');
              el.setAttribute('height', '900');
            } else if (currentAlt.toLowerCase().includes('qr') || src.toLowerCase().includes('qr')) {
              el.setAttribute('width', '200');
              el.setAttribute('height', '200');
            } else {
              el.setAttribute('width', '1200');
              el.setAttribute('height', '800');
            }
          }

          if (isHero) {
            el.setAttribute('fetchpriority', 'high');
            el.setAttribute('decoding', 'sync');
            el.removeAttribute('loading');
          } else {
            if (!el.hasAttribute('loading')) {
              el.setAttribute('loading', 'lazy');
            }
            if (!el.hasAttribute('decoding')) {
              el.setAttribute('decoding', 'async');
            }
          }
        }
      });

    return rewriter.transform(response);
  }

  return response;
});
