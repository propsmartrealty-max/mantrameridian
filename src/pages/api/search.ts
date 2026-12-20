import type { APIRoute } from 'astro';
import { residencesData } from '../../data/residences';
import { faqsData } from '../../data/faqs';
import { journalArticles } from '../../data/journal';
import { projectData } from '../../data/project';

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const terms = q.split(/\s+/).filter((t) => t.length > 1);

  const scoreText = (text: string) => {
    if (terms.length === 0) return 1;
    const lower = text.toLowerCase();
    return terms.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
  };

  const residences = residencesData
    .map((r) => ({
      type: 'residence',
      title: r.name,
      url: `https://mantrameridianriverside.com/mantra-meridian-riverside/${r.slug}/`,
      carpetArea: r.carpetAreaRange,
      startingPrice: r.startingPrice,
      summary: r.description,
      score: scoreText(`${r.name} ${r.carpetAreaRange} ${r.startingPrice} ${r.description}`)
    }))
    .filter((item) => item.score > 0);

  const faqs = faqsData
    .map((f) => ({
      type: 'faq',
      title: f.question,
      url: 'https://mantrameridianriverside.com/mantra-meridian-riverside/faq/',
      answer: f.answer,
      category: f.category,
      score: scoreText(`${f.question} ${f.answer} ${f.category}`)
    }))
    .filter((item) => item.score > 0);

  const articles = journalArticles
    .map((a) => ({
      type: 'article',
      title: a.title,
      url: `https://mantrameridianriverside.com/mantra-meridian-riverside/journal/${a.slug}/`,
      summary: a.summary,
      category: a.category,
      publishDate: a.publishDate,
      score: scoreText(`${a.title} ${a.summary} ${a.category} ${a.keyTakeaways.join(' ')}`)
    }))
    .filter((item) => item.score > 0);

  const results = [...residences, ...faqs, ...articles]
    .sort((a, b) => b.score - a.score)
    .slice(0, 15);

  const accept = request.headers.get('accept') || '';
  if (accept.toLowerCase().includes('text/markdown')) {
    const lines = [
      `# Search Results for "${q || 'all'}" — ${projectData.name}`,
      `MahaRERA: ${projectData.reraNumber} | Location: Balewadi, Pune\n`,
      ...results.map((r: any) => `- **[${r.title}](${r.url})** (${r.type}): ${r.answer || r.summary || r.startingPrice}`)
    ];
    return new Response(lines.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept',
        'Cache-Control': 'public, max-age=300',
        'X-Robots-Tag': 'noindex'
      }
    });
  }

  return new Response(
    JSON.stringify({
      query: q,
      project: projectData.name,
      maharera: projectData.reraNumber,
      total: results.length,
      results
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Vary': 'Accept',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
        'X-Robots-Tag': 'noindex'
      }
    }
  );
};
