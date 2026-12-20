import type { APIRoute } from 'astro';
import { projectData } from '../data/project';
import { residencesData } from '../data/residences';
import { faqsData } from '../data/faqs';
import { journalArticles } from '../data/journal';

export const prerender = true;

export const GET: APIRoute = async () => {
  const payload = {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    entity: {
      name: projectData.name,
      developer: projectData.developer.name,
      maharera: projectData.reraNumber,
      address: projectData.contact.siteAddress,
      coordinates: projectData.coordinates,
      possession: 'June 2028',
      officialUrl: 'https://mantrameridianriverside.com/',
      phone: projectData.contact.phone,
      googleMaps: [
        { name: 'Meridian Mantra balewadi', cid: projectData.googleMapsCid, kgId: projectData.googleMapsKgId, url: projectData.googleMapsUrl },
        { name: 'Site - Mantra Riverside', cid: projectData.googleMapsRiversideCid, kgId: projectData.googleMapsRiversideKgId, url: projectData.googleMapsRiversideUrl }
      ]
    },
    residences: residencesData.map((r) => ({
      name: r.name,
      slug: r.slug,
      url: `https://mantrameridianriverside.com/mantra-meridian-riverside/${r.slug}/`,
      carpetArea: r.carpetAreaRange,
      startingPrice: r.startingPrice,
      description: r.description
    })),
    faqs: faqsData.map((f) => ({
      id: f.id,
      category: f.category,
      question: f.question,
      answer: f.answer
    })),
    articles: journalArticles.map((a) => ({
      title: a.title,
      url: `https://mantrameridianriverside.com/mantra-meridian-riverside/journal/${a.slug}/`,
      category: a.category,
      publishDate: a.publishDate,
      summary: a.summary
    }))
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400'
    }
  });
};
