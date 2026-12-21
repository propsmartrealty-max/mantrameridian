export interface FAQItem {
  id: string;
  category: "overview" | "rera" | "configurations" | "amenities" | "location" | "pricing";
  question: string;
  answer: string;
}

export const faqsData: FAQItem[] = [
  {
    id: "where-is-meridian-located",
    category: "overview",
    question: "Where exactly is Mantra Meridian located in Balewadi?",
    answer: "Mantra Meridian Riverside is situated on Balewadi Village Road along the scenic Mula River corridor in Balewadi, West Pune (PIN 411045). It is positioned just 3 minutes (1.2 km) from Balewadi High Street, 5 minutes from the upcoming Balewadi Metro Station, and approximately 14 minutes from Rajiv Gandhi Infotech Park, Hinjewadi."
  },
  {
    id: "what-is-rera-number",
    category: "rera",
    question: "What is the official MahaRERA registration number for Mantra Meridian?",
    answer: "Mantra Meridian Riverside is officially registered with the Maharashtra Real Estate Regulatory Authority under MahaRERA registration number P52100045688. Verified certificates and project filings can be independently inspected on the official MahaRERA portal (maharera.mahaonline.gov.in)."
  },
  {
    id: "what-configurations-available",
    category: "configurations",
    question: "What residential configurations are offered at Mantra Meridian Riverside?",
    answer: "Meridian offers four distinct residential formats: 2 Bedroom Contemporary Residences (785 – 845 sq.ft. carpet), 3 Bedroom Riverside Residences (1,120 – 1,240 sq.ft. carpet), 3 Bedroom Signature Sky Duplexes (1,580 – 1,740 sq.ft. carpet across two levels), and 4 Bedroom Grand Riverside Estates (1,920 – 2,180 sq.ft. carpet)."
  },
  {
    id: "what-makes-duplex-unique",
    category: "configurations",
    question: "What are the signature features of the 3 BHK Sky Duplexes?",
    answer: "The 3 BHK Duplexes are arranged over two complete vertical tiers featuring a dramatic 20-foot double-height living salon with structural glass curtain walls, an architectural cantilevered floating staircase, a private upper-level master sanctuary wing, and a double-height riverside sky terrace."
  },
  {
    id: "what-are-the-amenities",
    category: "amenities",
    question: "What amenities are included within the 8-acre estate?",
    answer: "Meridian features over 30 curated lifestyle amenities spread across 8 chapters, including a 20,000 sq.ft. Grand Pavilion clubhouse, temperature-controlled 25m riverside infinity lap pool, Technogym fitness club, floodlit tennis and pickleball court, glass-back squash court, 4K Dolby Atmos screening theatre, 500-metre riverside pedestrian boardwalk, children's adventure playscape, and 75%+ landscaped botanical open space."
  },
  {
    id: "connectivity-to-hinjewadi-baner",
    category: "location",
    question: "How well is Meridian connected to Baner and Hinjewadi IT Park?",
    answer: "Meridian enjoys direct arterial connectivity: Baner's commercial boulevard is just 6 minutes (2.8 km) away via Balewadi High Street, while Hinjewadi Phase 1 is accessible in approximately 14 minutes (7.5 km). The Mumbai–Bengaluru Highway (NH 48) is 4 minutes away, and the upcoming PMRDA Metro Line 3 station is 5 minutes from the estate gates."
  },
  {
    id: "who-is-the-developer",
    category: "overview",
    question: "Who is the developer behind Meridian Riverside?",
    answer: "The project is developed by Mantra Properties, one of Pune's leading and most respected real estate developers with over 17 years of excellence, delivering millions of square feet across prime residential micro-markets in Pune."
  },
  {
    id: "how-can-i-request-pricing-brochure",
    category: "pricing",
    question: "How can I obtain the detailed pricing, floor plan kit, and schedule a private visit?",
    answer: "Discerning homebuyers can schedule a private presentation or request the digital architectural brochure by utilizing our confidential 3-step 'Private Presentation' digital concierge on this website, or by connecting with our VIP WhatsApp concierge directly via the interactive concierge button."
  },
  {
    id: "is-meridian-good-investment",
    category: "pricing",
    question: "Is Mantra Meridian good for real estate investment in Pune?",
    answer: "Yes. Mantra Meridian Riverside represents high capital appreciation potential in West Pune due to its irreplaceable Mula river frontage, low-density 8-acre estate planning, proximity to Balewadi High Street (5 mins), and rapid transit to Hinjewadi via the upcoming Wakad bridge and PMRDA Metro Line 3."
  },
  {
    id: "what-is-the-price-of-mantra-meridian",
    category: "pricing",
    question: "What is the price of apartments at Mantra Meridian Riverside?",
    answer: "Indicative starting prices begin from approximately ₹ 1.29 Cr* for 2 BHK residences, ₹ 1.75 Cr* for 3 BHK homes, ₹ 2.25 Cr* for 3 BHK Sky Duplexes, and ₹ 2.85 Cr* for 4 BHK Grand Estates (excluding statutory taxes and registration). Detailed unit-wise cost sheets are available upon request."
  },
  {
    id: "distance-to-balewadi-high-street",
    category: "location",
    question: "How far is Mantra Meridian from Balewadi High Street?",
    answer: "Mantra Meridian is situated approximately 1.2 km (a 3 to 5-minute drive) from Balewadi High Street, offering effortless walking and vehicle access to Pune's premier dining, specialty roaster cafes, and cosmopolitan retail boulevards."
  },
  {
    id: "planned-wakad-bridge-benefit",
    category: "location",
    question: "What is the planned Balewadi–Wakad river bridge and how does it benefit residents?",
    answer: "The planned bridge across the Mula River corridor directly links Balewadi Village Road to Wakad, providing a high-speed bypass that reduces transit times to Hinjewadi IT Park and Phoenix Mall of the Millennium to under 10 minutes."
  },
  {
    id: "possession-date-mantra-meridian",
    category: "rera",
    question: "What is the official possession date for Mantra Meridian Balewadi?",
    answer: "The sanctioned completion and target handover date for Mantra Meridian Riverside is June 2028, as formally registered under MahaRERA certificate P52100045688."
  },
  {
    id: "approved-home-loan-banks",
    category: "pricing",
    question: "Which banks have approved home loans for Mantra Meridian Riverside?",
    answer: "Mantra Meridian has received formal project approvals from leading financial institutions including State Bank of India (SBI), HDFC Bank, ICICI Bank, Axis Bank, and Bank of Baroda, offering attractive interest rates and flexible construction-linked disbursement schemes."
  },
  {
    id: "carpet-area-dimensions-breakdown",
    category: "configurations",
    question: "What are the exact RERA carpet areas for Mantra Meridian residences?",
    answer: "Sanctioned MahaRERA usable carpet areas are: 2 BHK Contemporary Homes from 785 to 845 sq.ft., 3 BHK Riverside Residences from 1,120 to 1,240 sq.ft., 3 BHK Signature Sky Duplexes from 1,580 to 1,740 sq.ft., and 4 BHK Grand Estates from 1,920 to 2,180 sq.ft."
  },
  {
    id: "comparative-luxury-edge",
    category: "overview",
    question: "How does Mantra Meridian compare with other luxury projects in Balewadi?",
    answer: "Mantra Meridian Riverside stands out as an 8-acre low-density sanctuary featuring over 75% landscaped open green areas, a dedicated 500-metre Mula river promenade, rare two-tier sky duplexes with 20ft double-height living ceilings, and a 20,000 sq.ft. clubhouse pavilion—delivering lower density and superior riparian views compared to crowded high-density towers."
  },
  {
    id: "names-permutations-meridian",
    category: "overview",
    question: "Is Mantra Riverside Balewadi the same project as Mantra Meridian Riverside?",
    answer: "Yes. Mantra Meridian Riverside is commonly searched and referred to by homebuyers and investors as Mantra Meridian, Mantra Riverside Balewadi, Meridian Riverside Balewadi, Mantra Properties Meridian, and Site Mantra Riverside. It is the flagship 8-acre riverside residential estate developed by Mantra Properties along the Mula River corridor in Balewadi, West Pune under MahaRERA P52100045688."
  },
  {
    id: "contact-sales-office-details",
    category: "location",
    question: "What is the official contact number and sales gallery address for Mantra Meridian Balewadi?",
    answer: "The official concierge and sales enquiry desk for Mantra Meridian Riverside Balewadi can be reached directly via the verified WhatsApp concierge button on this website or by submitting a private presentation request. The on-site experience center and sales office is located at Sr. No. 45, 13, Balewadi Village Road, near Mamta Dining Hall, Balewadi, Pune 411045."
  },
  {
    id: "mantra-meridian-balewadi-kaisa-hai",
    category: "overview",
    question: "Mantra Meridian Balewadi kaisa project hai aur iski price kya hai?",
    answer: "Mantra Meridian Balewadi ek ultra-luxury 8-acre riverside masterplanned residential project hai jise Mantra Properties develop kar rahi hai. Ye project Mula River ke kinare Balewadi Village Road par sthit hai, jaha se Balewadi High Street sirf 3 minute ki doori par hai. Yaha 2 BHK, 3 BHK, 3 BHK Signature Sky Duplex, aur 4 BHK grand residences available hain. Starting prices 2 BHK ke liye lagbhag ₹1.29 Cr* aur 3 BHK ke liye ₹1.75 Cr* se shuru hoti hain. Project MahaRERA registered hai (P52100045688) with targeted possession June 2028."
  },
  {
    id: "schools-and-education-near-meridian",
    category: "location",
    question: "Which top international schools and colleges are near Mantra Meridian Balewadi?",
    answer: "Mantra Meridian enjoys immediate proximity to premier educational institutions in West Pune: Global Indian International School (GIIS Balewadi) is just 4 minutes away, MITCON Institute of Management is 5 minutes away, The Orchid School Baner is 8 minutes away, and Bharati Vidyapeeth English Medium School is within a 7-minute drive."
  },
  {
    id: "hospitals-and-healthcare-near-meridian",
    category: "location",
    question: "What multispeciality hospitals and healthcare facilities are near the project?",
    answer: "Residents have rapid 24/7 access to leading healthcare facilities: Jupiter Super Specialty Hospital on Baner Road is just 8 minutes away, Surya Mother & Child Super Speciality Hospital is 7 minutes away, Manipal Hospital Baner is 9 minutes away, and Lifepoint Multispecialty Hospital Wakad is reachable in under 10 minutes."
  },
  {
    id: "it-corridor-commute-hinjewadi",
    category: "location",
    question: "How long is the commute from Mantra Meridian to Hinjewadi IT Park and Cummins?",
    answer: "Mantra Meridian offers exceptional connectivity for corporate leaders and IT executives: Cummins India Balewadi campus is under 5 minutes away, while Rajiv Gandhi Infotech Park (Hinjewadi Phase 1 - Infosys, Wipro, TCS) is approximately 14 minutes away via the arterial bypass and the upcoming Balewadi–Wakad river bridge."
  },
  {
    id: "nri-investment-process-meridian",
    category: "pricing",
    question: "How does the NRI investment process work for Mantra Meridian Riverside?",
    answer: "Mantra Meridian offers a dedicated Global NRI Concierge facilitating 100% remote property acquisition. Overseas buyers in UAE/Dubai, USA, Singapore, and Europe can complete KYC, inspect 4K video walkthroughs, execute digitally registered agreements, and manage payments via NRE/NRO banking channels under full FEMA and MahaRERA compliance."
  },
  {
    id: "punepropertyvlog-youtube-walkthrough",
    category: "overview",
    question: "Where can I watch sample flat walkthroughs and PunePropertyVlog project tours?",
    answer: "Comprehensive 4K drone cinematography, sample flat interior tours (2 BHK, 3 BHK, and Sky Duplex), and site progress updates curated by PunePropertyVlog and the architectural team are accessible in the Visual Archive section of this website and via our private presentation digital kit."
  },
  {
    id: "mivan-construction-technology",
    category: "overview",
    question: "What construction technology is used in Mantra Meridian Riverside?",
    answer: "Mantra Meridian Riverside is engineered using monolithic Mivan aluminum formwork technology. This ensures seismic Zone III structural resilience, uniform concrete finishes, superior thermal and acoustic insulation, leak-proof wet-area joints, and faster floor-cycle execution for timely June 2028 delivery."
  },
  {
    id: "mula-river-floodline-safety",
    category: "rera",
    question: "Is Mantra Meridian Riverside compliant with Mula River blue-line and floodline norms?",
    answer: "Yes. The 8-acre masterplan of Mantra Meridian Riverside is strictly planned outside the demarcated Mula River blue-line flood zone as verified under PMC/PMRDA development control rules and MahaRERA P52100045688. All residential towers sit on elevated dual-podium levels with engineered stormwater drainage."
  },
  {
    id: "clp-payment-schedule-structure",
    category: "pricing",
    question: "What is the Construction-Linked Payment (CLP) schedule at Mantra Meridian?",
    answer: "Payments follow a transparent MahaRERA-regulated Construction-Linked Plan (CLP): ~10% on booking and Agreement for Sale registration, followed by progressive tranches tied to plinth completion, slab-by-slab RCC milestones (Floors 1 to 28+), brickwork/plastering, and final 5% upon Occupancy Certificate (OC) & handover."
  },
  {
    id: "stamp-duty-registration-gst-pune",
    category: "pricing",
    question: "What are the applicable Stamp Duty, Registration, and GST charges in Pune?",
    answer: "Under Maharashtra statutory norms in Pune, Stamp Duty is 7% (6% for eligible female co-owners), Registration is capped at ₹30,000, and GST on under-construction residential properties is 5% (without Input Tax Credit). Our interactive Cost Sheet Estimator computes these exact statutory charges per unit."
  },
  {
    id: "ev-charging-covered-parking",
    category: "amenities",
    question: "Does Mantra Meridian provide EV charging points and covered podium parking?",
    answer: "Yes. Every residence includes dedicated covered podium/basement parking slots with EV charging-ready electrical infrastructure, automatic number-plate recognition (ANPR) boom barriers, and 100% vehicle-free landscaped ground podiums."
  },
  {
    id: "pune-metro-line-3-distance",
    category: "location",
    question: "How close is Mantra Meridian to the upcoming Pune Metro Line 3 station?",
    answer: "The elevated Balewadi Stadium Metro Station on PMRDA Pune Metro Line 3 (Hinjewadi Phase 3 to Shivajinagar Civil Court) is approximately 1.5 km (4 to 5 minutes) from Mantra Meridian Riverside, enabling rapid car-free transit across Pune's IT and CBD corridors."
  },
  {
    id: "rental-yield-and-appreciation-balewadi",
    category: "pricing",
    question: "What rental yield and capital appreciation can investors expect in Balewadi?",
    answer: "Grade-A gated residences in Balewadi consistently command 4.0% to 4.8% gross annual rental yields driven by senior executives at Hinjewadi, Baner CBD, and Balewadi High Street. With Metro Line 3 and the Mula Riverfront Development underway, Balewadi has recorded 11–14% annualized capital appreciation."
  },
  {
    id: "pet-friendly-senior-citizen-features",
    category: "amenities",
    question: "Is Mantra Meridian Riverside pet-friendly and senior-citizen accessible?",
    answer: "Yes. Over 75% of the 8-acre estate is vehicle-free open green landscape featuring a dedicated Pet Park, step-free wheelchair-accessible ramps across all podiums, a tranquil Senior Citizens' Pavilion, and a 500-metre level riverside promenade."
  },
  {
    id: "power-backup-water-security",
    category: "amenities",
    question: "What security, power backup, and water sustainability systems are installed?",
    answer: "The estate features 5-tier biometric and CCTV perimeter security, video door phones in every residence, 100% DG power backup for common areas and elevators (plus residential inverter/DG points), rainwater harvesting, and an on-site Sewage Treatment Plant (STP) for landscape irrigation."
  },
  {
    id: "stamp-duty-gst-pune-charges",
    category: "pricing",
    question: "What are the applicable Stamp Duty, Registration, and GST charges in Balewadi, Pune?",
    answer: "Under Maharashtra statutory norms, under-construction residential units attract 5% GST (non-affordable segment), 7% Stamp Duty in Pune Municipal Corporation (PMC) limits (6% for women homebuyers under applicable state rebates), and ₹30,000 Registration charges."
  },
  {
    id: "approved-banks-apf-home-loan",
    category: "pricing",
    question: "Which banks have Approved Project Finance (APF) for Mantra Meridian Riverside?",
    answer: "Mantra Meridian Riverside holds APF approvals from State Bank of India (SBI), HDFC Bank, ICICI Bank, and Axis Bank, enabling streamlined domestic and NRI home loan sanctions up to 75–80% Loan-to-Value (LTV)."
  },
  {
    id: "construction-linked-payment-plan",
    category: "pricing",
    question: "How does the Construction-Linked Payment (CLP) schedule work?",
    answer: "Under the MahaRERA-compliant CLP schedule, buyers pay a 10% booking/allotment tranche followed by slab-linked instalments tied directly to structural Mivan formwork milestones, finishing, and final handover in June 2028."
  },
  {
    id: "balewadi-wakad-river-bridge-access",
    category: "location",
    question: "How does the Balewadi–Wakad Mula River bridge improve Hinjewadi connectivity?",
    answer: "The Balewadi–Wakad river bridge link provides a direct cross-river arterial route toward Wakad and Rajiv Gandhi Infotech Park (Hinjewadi Phase 1–3), cutting peak-hour travel time to roughly 12–14 minutes."
  },
  {
    id: "schools-hospitals-near-mantra-meridian",
    category: "location",
    question: "Which top schools and hospitals are located near Mantra Meridian Balewadi?",
    answer: "Leading institutions within 5–12 minutes include Vibgyor High School Balewadi, The Orchid School Baner, CM International School, Jupiter Hospital Baner (6 mins), and Manipal Hospital Baner (8 mins)."
  },
  {
    id: "mivan-construction-benefits",
    category: "overview",
    question: "Why does Mantra Meridian use Mivan aluminum formwork construction?",
    answer: "Monolithic Mivan aluminum formwork produces seismic-resistant RCC walls with superior waterproofing, zero brick-joint plaster cracks, faster slab cycle times, and smooth architectural finishes."
  },
  {
    id: "maharera-verification-steps",
    category: "rera",
    question: "How can buyers independently verify MahaRERA P52100045688 online?",
    answer: "Visit maharera.mahaonline.gov.in, select 'Registered Projects', enter P52100045688, and review the developer filings, sanctioned layout plans, quarterly construction updates, and June 2028 completion date."
  },
  {
    id: "4-bhk-grand-estate-specifications",
    category: "configurations",
    question: "What makes the 4 BHK Grand Estates at Mantra Meridian unique?",
    answer: "Spanning 1,920 to 2,180 sq.ft. of RERA carpet area (starting from ₹ 2.85 Cr*), the 4 BHK Grand Estates offer dual master suites, a private elevator foyer, separate utility quarters, and panoramic Mula River decks."
  },
  {
    id: "clubhouse-and-pool-dimensions",
    category: "amenities",
    question: "What are the highlights of The Grand Pavilion Clubhouse at Mantra Meridian?",
    answer: "The 20,000 sq.ft. Grand Pavilion Clubhouse anchors the 8-acre estate with a 25-metre temperature-controlled infinity lap pool, fitness centre, co-working lounges, indoor games, banquet hall, and wellness spa."
  },
  {
    id: "nri-poa-remote-booking-process",
    category: "overview",
    question: "Can NRIs book and register a flat at Mantra Meridian without visiting Pune?",
    answer: "Yes. NRIs in the UAE, US, UK, and Singapore can reserve digitally via NRE/NRO banking channels and complete Agreement for Sale registration through an Embassy-attested Special Power of Attorney (PoA)."
  }
];

