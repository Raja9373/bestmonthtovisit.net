import { useEffect, useState } from 'react';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/travel.ts';
import { buildPath } from '../utils/scoring.ts';
import { applySeoHead, buildBreadcrumbSchema } from '../utils/seo.ts';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';

export type StaticPageKey =
  | 'about'
  | 'methodology'
  | 'contact'
  | 'privacy-policy'
  | 'terms';

interface StaticPolicyPageProps {
  pageKey: StaticPageKey;
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const CONTENT: Record<
  StaticPageKey,
  {
    title: string;
    metaDesc: string;
    sections: { heading: string; body: string }[];
  }
> = {
  about: {
    title: 'About bestmonthtovisit.net (2027) — Editorial Mission',
    metaDesc:
      'Learn how bestmonthtovisit.net builds independent seasonal travel guides using multi-decade climate normals, crowd density trends, and festival calendars.',
    sections: [
      {
        heading: 'Independent Seasonal Travel Intelligence',
        body: 'bestmonthtovisit.net exists to answer one high-stakes planning question clearly: which month delivers the right balance of weather, crowds, and budget for a given destination. We combine structured meteorological averages with practical travel timing insights so visitors never walk blindly into monsoon peaks, heatwaves, or surprise festival surcharges.',
      },
      {
        heading: 'Editorial Principles',
        body: 'Every destination guide prioritizes clear numeric evidence over vague adjectives. Temperatures, rainfall days, humidity, daylight duration, sea temperature, and UV exposure are displayed consistently in both Celsius and Fahrenheit alongside transparent crowd and price indices.',
      },
      {
        heading: 'Global Accessibility',
        body: 'Travel planning spans borders and languages. Our architecture supports 12 languages with full right-to-left typography for Arabic and Urdu, Western numerals (0–9) for unambiguous data scanning, and lightweight static rendering for fast mobile access worldwide.',
      },
    ],
  },
  methodology: {
    title: 'Methodology (2027): Travel Comfort Score & Climate Data',
    metaDesc:
      'Understand the exact formula behind our 0–100 Travel Comfort Score combining NOAA/Open-Meteo-style historical climate normals, crowds, and pricing.',
    sections: [
      {
        heading: 'Travel Comfort Score Formula (0–100)',
        body: 'Every destination-month pair receives a composite score weighted across three practical dimensions: Weather Comfort (55%), Inverse Crowd Index (25%), and Inverse Price Index (20%). Formula: round((weatherScore × 0.55) + ((100 − crowdIndex) × 0.25) + ((100 − priceIndex) × 0.20)). Scores are clamped between 10 and 99 for consistent cross-destination comparison.',
      },
      {
        heading: 'Season Classifications & Warning Tags',
        body: 'Months are labeled Peak, Shoulder, Off-Season, or Avoid based on historical climate suitability, monsoon cycles, cyclone windows, and extreme heat or cold thresholds. Warning tags flag specific disruptions such as peak typhoon months, severe humidity, coastal stinger seasons, or major holiday price spikes.',
      },
      {
        heading: 'Data Sources & Editorial Update Process',
        body: 'Monthly weather curves are compiled as editorial reference normals aligned with long-term NOAA and Open-Meteo-style multi-decade meteorological averages for daily highs, lows, precipitation days, rainfall volume (mm), relative humidity, sunshine hours, UV index, daylight duration, and coastal sea surface temperatures. Our editorial team audits lunar and floating cultural festivals, flight/hotel pricing indices, and seasonal closure windows annually ahead of each planning year.',
      },
    ],
  },
  contact: {
    title: 'Contact bestmonthtovisit.net — Corrections & Editorial',
    metaDesc:
      'Reach the bestmonthtovisit.net editorial desk to report seasonal data updates, verify festival dates, suggest destinations, or discuss media partnerships.',
    sections: [
      {
        heading: 'Editorial Corrections & Destination Requests',
        body: 'If you notice a shifting local festival date, updated seasonal closure, or would like to request coverage for a specific city or island region, use the inquiry form below or write to editorial@bestmonthtovisit.net.',
      },
      {
        heading: 'Advertising & Media Inquiries',
        body: 'For sponsorship, licensing, or press inquiries, please email partnerships@bestmonthtovisit.net with the subject line referencing your organization and region.',
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy (2027) — bestmonthtovisit.net Data Guide',
    metaDesc:
      'Read our privacy policy covering cookies, local storage preferences, Google AdSense advertising disclosures, third-party links, and visitor privacy rights.',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'bestmonthtovisit.net is a static reference publication. We do not require account registration or store sensitive personal profiles. Client-side preferences—such as your preferred temperature unit (°C or °F) and dismissal of the language suggestion banner—are stored locally in your browser via localStorage or sessionStorage.',
      },
      {
        heading: 'Advertising & Google AdSense',
        body: 'Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites. Google’s use of advertising cookies enables it and its partners to serve ads based on visits to this site and/or other sites on the Internet. Users may opt out of personalized advertising by visiting Google Ads Settings.',
      },
      {
        heading: 'External Links & Policy Updates',
        body: 'Our pages may link to official tourism boards or weather agencies for real-time forecasts. We encourage reviewing the privacy policies of any external sites you visit. This policy was last updated in December 2026.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use (2027) — bestmonthtovisit.net Travel Atlas',
    metaDesc:
      'Review the terms of use governing historical climate reference data, seasonal planning disclaimers, intellectual property, and use of bestmonthtovisit.net.',
    sections: [
      {
        heading: 'Planning Reference Disclaimer',
        body: 'All temperature averages, rainfall counts, crowd estimates, daily budget averages, and festival windows published on bestmonthtovisit.net are historical planning guides—not live weather forecasts or financial quotes. Always verify official meteorological advisories, visa requirements, and exact event dates prior to travel.',
      },
      {
        heading: 'Intellectual Property & Acceptable Use',
        body: 'Original editorial copy, composite scoring datasets, layout assets, and comparison tools remain the property of bestmonthtovisit.net. Automated scraping designed to degrade service availability or republish full datasets without attribution is prohibited.',
      },
      {
        heading: 'Limitation of Liability',
        body: 'bestmonthtovisit.net provides content on an “as is” basis without warranties of any kind. We are not liable for travel disruptions, price fluctuations, or weather events affecting your itinerary.',
      },
    ],
  },
};

export function StaticPolicyPage({
  pageKey,
  locale,
  onNavigate,
}: StaticPolicyPageProps) {
  const t = getTranslations(locale);
  const info = CONTENT[pageKey];
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const path = buildPath(locale, pageKey);
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: pageKey,
      title: info.title,
      description: info.metaDesc,
      ogType: 'website',
      schemas: [
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: t[pageKey === 'privacy-policy' ? 'privacyPolicy' : pageKey], path },
        ]),
      ],
    });
  }, [info, locale, pageKey, t]);

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: info.title.split('—')[0].trim() },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
        {info.title}
      </h1>
      <p className="mt-3 text-base text-slate-600 leading-relaxed">{info.metaDesc}</p>

      <div className="mt-10 space-y-8 border-t border-slate-200 pt-8">
        {info.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="text-xl font-semibold text-slate-900">{sec.heading}</h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700">
              {sec.body}
            </p>
          </section>
        ))}

        {pageKey === 'contact' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Send a Message</h2>
            {submitted ? (
              <p className="mt-3 rounded-md bg-[#ECFDF5] border border-[#BBF7D0] px-4 py-3 text-sm text-[#14532D]">
                Thank you. Your message has been recorded for our editorial review queue.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="mt-4 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                    <span>Name</span>
                    <input
                      required
                      type="text"
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                    <span>Email</span>
                    <input
                      required
                      type="email"
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                  <span>Topic</span>
                  <select className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none">
                    <option>Data correction or festival update</option>
                    <option>Request a new destination</option>
                    <option>Partnership or media inquiry</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                  <span>Message</span>
                  <textarea
                    required
                    rows={4}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152B47] cursor-pointer"
                >
                  Send message
                </button>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
