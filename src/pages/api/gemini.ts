import type { APIRoute } from 'astro';
import { projectData } from '../../data/project';
import { faqsData } from '../../data/faqs';
import { residencesData } from '../../data/residences';

export const prerender = false;

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SYSTEM_INSTRUCTION = `You are the Official AI Property Concierge for Mantra Meridian Riverside in Balewadi, Pune (developed by Mantra Properties).
Rules:
1. Answer concisely, accurately, and politely using ONLY verified project facts below.
2. Never invent prices, floor plans, or dates. Use indicative starting prices with an asterisk (*).
3. Never mention PropSmart Realty or propsmartrealty@gmail.com.
4. For bookings, site visits, or exact unit cost sheets, invite the user to call/WhatsApp +91 77440 09295 or open the Private Presentation drawer.

Verified Project Facts:
- Project Name: ${projectData.name} (MahaRERA: ${projectData.reraNumber})
- Address: ${projectData.contact.siteAddress}
- Land Area: 8 Acres (75%+ open green landscape, 500-metre Mula River promenade)
- Target Possession: June 2028 (MahaRERA sanctioned)
- Construction Tech: Monolithic Mivan Aluminum Formwork (Seismic Zone III)
- Configurations:
  1) 2 BHK Contemporary: 785–845 sq.ft. carpet, starting ₹1.29 Cr*
  2) 3 BHK Signature: 1,120–1,240 sq.ft. carpet, starting ₹1.75 Cr*
  3) 3 BHK Signature Sky Duplex: 1,580–1,740 sq.ft. carpet (20-ft double-height ceiling), starting ₹2.25 Cr*
  4) 4 BHK Grand Estate: 1,920–2,180 sq.ft. carpet, starting ₹2.85 Cr*
- Amenities: 30+ amenities, 20,000 sq.ft. Grand Pavilion clubhouse, 25m temperature-controlled infinity pool, 4K Dolby Atmos theatre, Technogym, tennis/pickleball courts.
- Connectivity: 3 mins Balewadi High Street, 4 mins Pune Metro Line 3 (Balewadi Stadium Station), 12–14 mins Hinjewadi IT Park, 8 mins Jupiter/Manipal Hospitals.
- Approved Banks (APF): SBI, HDFC, ICICI, Axis Bank, Bank of Baroda.
- Stamp Duty / Registration / GST (Pune): 7% Stamp Duty (6% female co-owner), ₹30,000 Registration, 5% GST.
- Official Website: https://mantrameridianriverside.com/ | Phone/WhatsApp: +91 77440 09295`;

function buildGroundedFallback(query: string): string {
  const q = query.toLowerCase();

  // Match against verified FAQs first
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  let bestFaq = faqsData[0];
  let bestScore = 0;

  for (const faq of faqsData) {
    const hay = `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestFaq = faq;
    }
  }

  if (bestScore >= 2) {
    return `${bestFaq.answer}\n\nFor unit-wise availability or a private site tour, connect on WhatsApp (+91 77440 09295) or click **Request Private Presentation**.`;
  }

  if (q.includes('price') || q.includes('cost') || q.includes('bhk') || q.includes('rate')) {
    const summary = residencesData
      .map((r) => `• ${r.name}: ${r.carpetAreaRange} — ${r.startingPrice}`)
      .join('\n');
    return `Here are the indicative configurations at Mantra Meridian Riverside (MahaRERA ${projectData.reraNumber}):\n${summary}\n\nConnect on WhatsApp (+91 77440 09295) for the all-inclusive 2026 cost sheet.`;
  }

  return `Mantra Meridian Riverside is an 8-acre luxury riverfront estate in Balewadi, Pune by Mantra Properties (MahaRERA: ${projectData.reraNumber}, Target Possession: June 2028).\n\n• 2 BHK (785–845 sq.ft.): From ₹1.29 Cr*\n• 3 BHK (1,120–1,240 sq.ft.): From ₹1.75 Cr*\n• 3 BHK Sky Duplex (1,580–1,740 sq.ft.): From ₹2.25 Cr*\n• 4 BHK Grand Estate (1,920–2,180 sq.ft.): From ₹2.85 Cr*\n\nAsk me about floor plans, Mivan construction, Metro Line 3 connectivity, or CLP payment schedules.`;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow'
};

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      service: 'Mantra Meridian Riverside Gemini AI Concierge',
      model: GEMINI_MODEL,
      maharera: projectData.reraNumber,
      status: 'ready',
      endpoints: {
        chat: 'POST /api/gemini'
      }
    }),
    { status: 200, headers: JSON_HEADERS }
  );
};

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json().catch(() => null);
    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!rawMessage) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Message is required.' }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const message = rawMessage.slice(0, 1000);
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];
    const route = typeof body?.route === 'string' ? body.route : '/';

    const runtimeEnv = (locals as any)?.runtime?.env || {};
    const apiKey = runtimeEnv.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';

    if (!apiKey) {
      const reply = buildGroundedFallback(message);
      return new Response(
        JSON.stringify({
          ok: true,
          reply,
          model: 'grounded-knowledge-fallback',
          grounded: true
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    const contents = [
      ...history
        .filter((h: any) => h && (h.role === 'user' || h.role === 'model') && typeof h.text === 'string')
        .map((h: any) => ({
          role: h.role,
          parts: [{ text: h.text.slice(0, 1000) }]
        })),
      {
        role: 'user',
        parts: [{ text: `[Current Page: ${route}]\n${message}` }]
      }
    ];

    const geminiRes = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 700
        }
      })
    });

    if (!geminiRes.ok) {
      const reply = buildGroundedFallback(message);
      return new Response(
        JSON.stringify({
          ok: true,
          reply,
          model: 'grounded-knowledge-fallback',
          grounded: true
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    const data = await geminiRes.json();
    const replyText =
      data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('').trim() ||
      buildGroundedFallback(message);

    return new Response(
      JSON.stringify({
        ok: true,
        reply: replyText,
        model: GEMINI_MODEL,
        grounded: true
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch {
    return new Response(
      JSON.stringify({
        ok: true,
        reply: buildGroundedFallback(''),
        model: 'grounded-knowledge-fallback',
        grounded: true
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  }
};
