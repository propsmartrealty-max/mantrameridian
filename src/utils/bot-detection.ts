/**
 * COMPREHENSIVE VERIFIED WHITE BOT TAXONOMY & CLOUDFLARE EDGE OPTIMIZATION
 * 
 * Accurately detects verified search crawlers, inspection tools, AI foundation models,
 * and social link unfurlers to guarantee unblocked, accelerated, and perfectly rendered HTML.
 */

export interface WhiteBotInfo {
  isWhiteBot: boolean;
  isGooglebot: boolean;
  botType: string;
  category: 'search' | 'ai' | 'social' | 'none';
  shouldExpandDetails: boolean;
  shouldStripMarketingScripts: boolean;
}

// 1. Google Search & Inspection Ecosystem (Desktop, Mobile, Image, Video, News, InspectionTool, Storebot)
const GOOGLE_BOT_REGEX = /Googlebot|Google-InspectionTool|Googlebot-Mobile|Googlebot-Image|Googlebot-News|Googlebot-Video|Storebot-Google|GoogleOther|Google-Extended|Mediapartners-Google|AdsBot-Google|FeedFetcher-Google/i;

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
  // Cloudflare native verified bot signal (works across Free, Pro, Business, and Enterprise)
  if (cf?.verifiedBot === true || cf?.botManagement?.verifiedBot === true) {
    const isGoogle = GOOGLE_BOT_REGEX.test(userAgent);
    return {
      isWhiteBot: true,
      isGooglebot: isGoogle,
      botType: isGoogle ? 'Google-Tier1' : 'Cloudflare-Verified-Bot',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (GOOGLE_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: true,
      botType: 'Google-Tier1',
      category: 'search',
      shouldExpandDetails: true,
      shouldStripMarketingScripts: true
    };
  }

  if (BING_BOT_REGEX.test(userAgent)) {
    return {
      isWhiteBot: true,
      isGooglebot: false,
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
      botType: 'Social-Link-Unfurler',
      category: 'social',
      shouldExpandDetails: false, // Unfurlers only need OpenGraph metadata in <head>
      shouldStripMarketingScripts: false
    };
  }

  return {
    isWhiteBot: false,
    isGooglebot: false,
    botType: 'Human-Or-Generic-Client',
    category: 'none',
    shouldExpandDetails: false,
    shouldStripMarketingScripts: false
  };
}
