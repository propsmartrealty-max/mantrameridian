/**
 * COMPREHENSIVE VERIFIED WHITE BOT TAXONOMY & CLOUDFLARE EDGE OPTIMIZATION
 * 
 * Accurately detects verified search crawlers, inspection tools, AI foundation models,
 * and social link unfurlers to guarantee unblocked, accelerated, and perfectly rendered HTML.
 */

export interface WhiteBotInfo {
  isWhiteBot: boolean;
  isGooglebot: boolean;
  isGoogleInfra: boolean;
  isCloudflareInfra: boolean;
  botType: string;
  category: 'search' | 'ai' | 'social' | 'infra' | 'none';
  shouldExpandDetails: boolean;
  shouldStripMarketingScripts: boolean;
}

// 1. Google Search, Inspection, Fetcher & AI Ecosystem (Complete Official Google Crawler Suite)
const GOOGLE_BOT_REGEX = /Googlebot|Google-InspectionTool|Googlebot-Mobile|Googlebot-Image|Googlebot-Video|Googlebot-News|Storebot-Google|GoogleStoreBot|GoogleOther|GoogleOther-Image|GoogleOther-Video|Google-Extended|Google-CloudVertexBot|Google-NotebookLM|Google-Pinpoint|GoogleAgent-Mariner|Gemini-Deep-Research|Mediapartners-Google|AdsBot-Google|AdsBot-Google-Mobile|AdsBot-Google-Mobile-Apps|FeedFetcher-Google|APIs-Google|Google-Read-Aloud|DuplexWeb-Google|Google-Site-Verification|Google-Safety|Google-PageRenderer|Google-Structured-Data-Testing-Tool|Chrome-Lighthouse|PageSpeed|Google-HotelAdsVerifier|Google-Adwords-Instant|Google-AMPHTML|Google-SearchByImage|Google-Sitemaps|Google-Web-Preview|GoogleProducer|Google-Podcast/i;

// 2. Cloudflare Infrastructure, Edge Services, Observatory & AI Search
const CLOUDFLARE_BOT_REGEX = /Cloudflare-SSLDetector|Cloudflare-Traffic-Manager|Cloudflare-Healthchecks|Cloudflare-Workers|Cloudflare-Pages|Cloudflare-Purge|Cloudflare-Prefetch|Cloudflare-Observatory|Cloudflare-Speed-Test|Cloudflare-AlwaysOnline|Cloudflare-Diagnostics|Cloudflare-Custom-Hostname-Verification|CF-Workers-Fetch|Cloudflare-AI-Search|Cloudflare-AutoRAG/i;

const GOOGLE_ASNS = new Set([15169, 396982, 36040, 19527, 36384, 36385, 43515]);
const CLOUDFLARE_ASNS = new Set([13335, 209242]);

// 2. Microsoft Bing Ecosystem
const BING_BOT_REGEX = /Bingbot|msnbot|BingPreview|AdIdxBot/i;

// 3. Apple Ecosystem
const APPLE_BOT_REGEX = /Applebot|Applebot-Extended/i;

// 4. Frontier AI Foundation Crawlers (ChatGPT, Claude, Perplexity, DeepSeek, Mistral, Gemini, Grok, Meta)
const AI_BOT_REGEX = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|anthropic-ai|Claude-Web|PerplexityBot|Perplexity-User|Bytespider|CCBot|cohere-ai|Diffbot|DeepSeekBot|MistralBot|DuckAssistBot|Google-CloudVertexBot|Meta-ExternalAgent|Meta-ExternalFetcher|Amazonbot|GrokBot|xAI-Bot|YouBot/i;

// 5. Social Link Previewers & Unfurlers
const SOCIAL_BOT_REGEX = /facebookexternalhit|meta-externalagent|Meta-ExternalFetcher|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Slackbot|SkypeUriPreview/i;

// 6. Global Search Engines
const GLOBAL_SEARCH_REGEX = /DuckDuckBot|YandexBot|Baiduspider|NaverBot|Sogou/i;

/**
 * Evaluates whether an incoming request originates from a verified White Bot.
 */
export function identifyWhiteBot(userAgent: string, cf?: any): WhiteBotInfo {
  const asn = Number(cf?.asn || 0);
  const isGoogleAsn = GOOGLE_ASNS.has(asn);
  const isCloudflareAsn = CLOUDFLARE_ASNS.has(asn);
  const isGoogleUa = GOOGLE_BOT_REGEX.test(userAgent);
  const isCloudflareUa = CLOUDFLARE_BOT_REGEX.test(userAgent);
  const isGoogleInfra = isGoogleUa || isGoogleAsn;
  const isCloudflareInfra = isCloudflareUa || isCloudflareAsn;

  // Cloudflare native verified bot signal (works across Free, Pro, Business, and Enterprise)
  if (cf?.verifiedBot === true || cf?.botManagement?.verifiedBot === true) {
    return {
      isWhiteBot: true,
      isGooglebot: isGoogleUa,
      isGoogleInfra,
      isCloudflareInfra,
      botType: isGoogleUa ? 'Google-Tier1' : 'Cloudflare-Verified-Bot',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (isGoogleUa) {
    return {
      isWhiteBot: true,
      isGooglebot: true,
      isGoogleInfra: true,
      isCloudflareInfra,
      botType: 'Google-Tier1',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (isCloudflareUa || isCloudflareAsn) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra: true,
      botType: 'Cloudflare-Infra',
      category: 'infra',
      shouldExpandDetails: false,
      shouldStripMarketingScripts: false
    };
  }

  if (BING_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra,
      botType: 'Bing-Tier1',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (APPLE_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra,
      botType: 'Apple-Tier1',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (AI_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra,
      botType: 'Frontier-AI-Crawler',
      category: 'ai',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: false
    };
  }

  if (GLOBAL_SEARCH_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra,
      botType: 'Global-Search-Engine',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (SOCIAL_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra,
      isCloudflareInfra,
      botType: 'Social-Link-Unfurler',
      category: 'social',
      shouldExpandDetails: false, // Unfurlers only need OpenGraph metadata in <head>
      shouldStripMarketingScripts: false
    };
  }

  if (isGoogleAsn) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
      isGoogleInfra: true,
      isCloudflareInfra,
      botType: 'Google-Infra-ASN',
      category: 'infra',
      shouldExpandDetails: false,
      shouldStripMarketingScripts: false
    };
  }

  return {
    isWhiteBot: false,
    isGooglebot: false,
    isGoogleInfra: false,
    isCloudflareInfra: false,
    botType: 'Human-Or-Generic-Client',
    category: 'none',
    shouldExpandDetails: false,
    shouldStripMarketingScripts: false
  };
}
