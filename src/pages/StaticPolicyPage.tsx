import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SITE_URL } from '../i18n/config';
import { LocaleCode, StaticPageKey } from '../types/travel';
import { buildPath } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface StaticPolicyPageProps {
  locale: LocaleCode;
  pageKey: StaticPageKey;
  onNavigate: (path: string) => void;
}

const STATIC_META: Record<
  StaticPageKey,
  { title: string; description: string; heading: string; paragraphs: string[] }
> = {
  about: {
    title: 'About bestmonthtovisit.net (2027) | Climate Travel Atlas',
    description:
      'Learn how bestmonthtovisit.net compiles 1,800 monthly climate, rainfall, sea temperature, crowd, and budget records across 150 destinations in 12 languages.',
    heading: 'About bestmonthtovisit.net',
    paragraphs: [
      'bestmonthtovisit.net is a fast, static travel climate atlas covering 150 high-traffic global destinations with 1,800 structured monthly records, 40 comparison presets, and 13 curated seasonal and regional hubs.',
      'Our mission is simple: replace vague "visit in spring" advice with crisp side-by-side numbers—daytime highs, overnight lows, monthly rainfall, sea warmth, UV index, daylight hours, crowd indexes, and daily budgets.',
    ],
  },
  methodology: {
    title: 'Methodology 2027 | Travel Comfort Score & Climate Data',
    description:
      'Transparent explanation of our Travel Comfort Score formula, historical monthly weather baselines, crowd indexes, and daily USD budget methodology for 2027.',
    heading: 'Scoring & Climate Methodology',
    paragraphs: [
      'Each monthly Travel Comfort Score (1–100) starts from 96 and applies transparent penalties when daytime highs climb above 29°C or drop below 20°C, when monthly rainfall exceeds 40 mm, or when relative humidity exceeds 75%.',
      'Daylight hours are calculated astronomically from each destination’s latitude and solar declination across all 12 months. Coastal sea surface temperatures reflect regional marine baselines.',
    ],
  },
  contact: {
    title: 'Contact bestmonthtovisit.net (2027) | Data & Feedback',
    description:
      'Submit destination suggestions, festival calendar updates, or climate data corrections to the bestmonthtovisit.net editorial team. Reviewed for 2027 releases.',
    heading: 'Contact & Editorial Feedback',
    paragraphs: [
      'Have a destination suggestion or spot a seasonal festival update? Share a note below or email editorial@bestmonthtovisit.net.',
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy (2027) | bestmonthtovisit.net Disclosures',
    description:
      'Understand how bestmonthtovisit.net manages browser preferences, cookies, and Google AdSense disclosures transparently with zero mandatory user accounts.',
    heading: 'Privacy Policy',
    paragraphs: [
      'bestmonthtovisit.net requires zero account sign-ups. We store only lightweight local preferences (language banner dismissal and temperature unit °C/°F) inside your browser.',
      'Advertising Disclosure: This site participates in Google AdSense (Publisher ID: pub-9048615701580913). Static trust pages and 404 error screens display zero ads.',
    ],
  },
  terms: {
    title: 'Terms of Use (2027) | bestmonthtovisit.net Guidelines',
    description:
      'Review terms of use for bestmonthtovisit.net climate datasets, comparison tools, and 2027 seasonal travel guides. Free for personal trip planning worldwide.',
    heading: 'Terms of Use',
    paragraphs: [
      'All climate averages represent historical typical conditions rather than short-term weather forecasts. Always check live meteorological advisories prior to departure.',
    ],
  },
};

export const StaticPolicyPage: React.FC<StaticPolicyPageProps> = ({
  locale,
  pageKey,
  onNavigate,
}) => {
  const meta = STATIC_META[pageKey];
  const [sent, setSent] = useState(false);

  useEffect(() => {
    applySeoHead({
      title: meta.title,
      description: meta.description,
      locale,
      subpath: pageKey,
      ogType: 'article',
      articleHeadline: meta.heading,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: meta.heading, url: `${SITE_URL}${buildPath(locale, pageKey)}` },
      ],
    });
  }, [locale, pageKey, meta]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: meta.heading },
        ]}
        onNavigate={onNavigate}
      />

      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="font-editorial text-3xl font-bold text-slate-900">{meta.heading}</h1>
        <p className="mt-2 font-mono text-xs text-slate-500">Updated January 2027 · Zero ads displayed</p>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700">
          {meta.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {pageKey === 'contact' && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            {sent ? (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>Message captured locally in this static demo. Email editorial@bestmonthtovisit.net directly for updates.</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-4"
              >
                <input type="text" required placeholder="Your name" className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm" />
                <input type="email" required placeholder="Your email" className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm" />
                <textarea rows={4} required placeholder="Destination feedback..." className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm" />
                <button type="submit" className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-sky-800">
                  Send Feedback
                </button>
              </form>
            )}
          </div>
        )}
      </article>
    </div>
  );
};
