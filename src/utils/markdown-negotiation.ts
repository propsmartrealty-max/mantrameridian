/**
 * MARKDOWN FOR AGENTS — HTTP CONTENT NEGOTIATION UTILITY
 *
 * Implements Accept: text/markdown content negotiation per Cloudflare
 * Markdown for Agents & isitagentready.com specifications.
 * Converts rendered HTML pages into clean, formatting-stripped Markdown
 * with YAML frontmatter and estimated token counts.
 */

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&rarr;': '→',
  '&larr;': '←',
  '&nearr;': '↗',
  '&bull;': '•',
  '&copy;': '©',
  '&reg;': '®',
  '&trade;': '™',
  '&deg;': '°',
  '&#8377;': '₹',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“'
};

/**
 * Determines whether the client's Accept header requests `text/markdown`
 * with a non-zero quality value and at least equal priority to `text/html`.
 */
export function acceptsMarkdown(acceptHeader: string | null | undefined): boolean {
  if (!acceptHeader) return false;
  const parts = acceptHeader
    .toLowerCase()
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let mdQ = -1;
  let htmlQ = -1;

  for (const part of parts) {
    const [mediaType, ...params] = part.split(';').map((s) => s.trim());
    let q = 1.0;
    for (const param of params) {
      if (param.startsWith('q=')) {
        const parsed = parseFloat(param.slice(2));
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (mediaType === 'text/markdown') {
      mdQ = Math.max(mdQ, q);
    } else if (mediaType === 'text/html') {
      htmlQ = Math.max(htmlQ, q);
    }
  }

  if (mdQ <= 0) return false;
  return htmlQ < 0 ? true : mdQ >= htmlQ;
}

/**
 * Estimates LLM token count (~4 characters per token).
 */
export function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
      if (ENTITY_MAP[entity]) return ENTITY_MAP[entity];
      if (entity.startsWith('&#x')) {
        const code = parseInt(entity.slice(3, -1), 16);
        return Number.isNaN(code) ? entity : String.fromCodePoint(code);
      }
      if (entity.startsWith('&#')) {
        const code = parseInt(entity.slice(2, -1), 10);
        return Number.isNaN(code) ? entity : String.fromCodePoint(code);
      }
      return entity;
    });
}

function stripInlineTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href, text) => {
        const cleanText = text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (!cleanText || href.startsWith('javascript:')) return cleanText;
        return `[${cleanText}](${href})`;
      })
      .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, text) => {
        const clean = text.replace(/<[^>]+>/g, '').trim();
        return clean ? `**${clean}**` : '';
      })
      .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, text) => {
        const clean = text.replace(/<[^>]+>/g, '').trim();
        return clean ? `*${clean}*` : '';
      })
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_m, text) => {
        const clean = text.replace(/<[^>]+>/g, '').trim();
        return clean ? `\`${clean}\`` : '';
      })
      .replace(/<[^>]+>/g, '')
      .replace(/[ \t]+/g, ' ')
      .trim()
  );
}

function convertTablesToMarkdown(html: string): string {
  return html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_m, tableInner) => {
    const rows: string[][] = [];
    const rowMatches = tableInner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi);
    for (const rowMatch of rowMatches) {
      const cells: string[] = [];
      const cellMatches = rowMatch[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi);
      for (const cellMatch of cellMatches) {
        cells.push(stripInlineTags(cellMatch[2]).replace(/\|/g, '\\|'));
      }
      if (cells.length > 0) rows.push(cells);
    }
    if (rows.length === 0) return '';

    const colCount = Math.max(...rows.map((r) => r.length));
    const padRow = (r: string[]) => {
      const copy = [...r];
      while (copy.length < colCount) copy.push('');
      return `| ${copy.join(' | ')} |`;
    };

    const header = padRow(rows[0]);
    const separator = `| ${Array(colCount).fill('---').join(' | ')} |`;
    const body = rows.slice(1).map(padRow).join('\n');
    return `\n\n${header}\n${separator}${body ? `\n${body}` : ''}\n\n`;
  });
}

/**
 * Converts an HTML document into clean, agent-ready Markdown with YAML frontmatter.
 */
export function htmlToCleanMarkdown(html: string, canonicalUrl?: string): string {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    html.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);

  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : 'Mantra Meridian Riverside Balewadi';
  const description = descMatch ? decodeHtmlEntities(descMatch[1].replace(/\s+/g, ' ').trim()) : '';

  // Focus on <main> or <article> when available to avoid nav/chrome noise
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);

  let content = mainMatch ? mainMatch[1] : articleMatch ? articleMatch[1] : bodyMatch ? bodyMatch[1] : html;

  // Strip non-content / noisy blocks
  content = content
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header\b[^>]*id=["']luxury-navbar["'][^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<[^>]*\bdata-nosnippet\b[^>]*>[\s\S]*?<\/[a-z0-9]+>/gi, '');

  // Convert structured tables first
  content = convertTablesToMarkdown(content);

  // Convert block-level semantic HTML5 elements
  content = content
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_m, t) => `\n\n# ${stripInlineTags(t)}\n\n`)
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_m, t) => `\n\n## ${stripInlineTags(t)}\n\n`)
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_m, t) => `\n\n### ${stripInlineTags(t)}\n\n`)
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_m, t) => `\n\n#### ${stripInlineTags(t)}\n\n`)
    .replace(/<h5\b[^>]*>([\s\S]*?)<\/h5>/gi, (_m, t) => `\n\n##### ${stripInlineTags(t)}\n\n`)
    .replace(/<h6\b[^>]*>([\s\S]*?)<\/h6>/gi, (_m, t) => `\n\n###### ${stripInlineTags(t)}\n\n`)
    .replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_m, t) => `\n\n### ${stripInlineTags(t)}\n\n`)
    .replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/gi, (_m, t) => `\n- **${stripInlineTags(t)}**: `)
    .replace(/<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, (_m, t) => `${stripInlineTags(t)}\n`)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_m, t) => `\n- ${stripInlineTags(t)}`)
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, t) => `\n\n> ${stripInlineTags(t)}\n\n`)
    .replace(/<hr\b[^>]*\/?>/gi, '\n\n---\n\n')
    .replace(/<br\b[^>]*\/?>/gi, '\n')
    .replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_m, t) => `\n\n${stripInlineTags(t)}\n\n`)
    .replace(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi, (_m, t) => `\n*${stripInlineTags(t)}*\n`);

  // Strip remaining tags and clean whitespace
  content = decodeHtmlEntities(content.replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const frontmatterLines = [
    '---',
    `title: "${title.replace(/"/g, '\\"')}"`,
    ...(description ? [`description: "${description.replace(/"/g, '\\"')}"`] : []),
    ...(canonicalUrl ? [`source: ${canonicalUrl}`] : []),
    'search_endpoint: https://mantrameridianriverside.com/mantra-meridian-riverside/residences/?q={search_term_string}',
    'maharera: P52100045688',
    '---',
    ''
  ];

  return `${frontmatterLines.join('\n')}${content}\n`;
}
