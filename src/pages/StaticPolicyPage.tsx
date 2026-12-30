import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SITE_URL } from '../i18n/config';
import { LocaleCode, StaticPageKey } from '../types/baking';
import { buildPath } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface StaticPolicyPageProps {
  locale: LocaleCode;
  pageKey: StaticPageKey;
  onNavigate: (path: string) => void;
}

const STATIC_META: Record<
  StaticPageKey,
  { title: string; description: string; heading: string; paragraphs: string[]; bullets?: string[] }
> = {
  about: {
    title: 'About bakingconverter.org (2027) | Precision Baking Math',
    description:
      'Learn why bakingconverter.org built a fast, ad-light, zero-API baking conversion reference trusted by home bakers and pastry kitchens across 12 languages.',
    heading: 'About bakingconverter.org',
    paragraphs: [
      'bakingconverter.org is an independent, static baking reference designed for fast, repeatable kitchen accuracy on mobile phones, tablets, and desktop screens. Every calculator runs 100% locally in your browser with zero logins, zero paywalls, and zero lag.',
      'Whether you are adapting an American cup recipe to a Metric kitchen scale, scaling an 8-inch cake into a 9×13-inch pan, or calculating true sourdough hydration, our goal is straightforward: give you exact numbers sourced from established baking standards without clutter.',
      'We publish our core calculators and 40 ingredient guides across 12 subfolder locales including full RTL support for Arabic and Urdu while strictly keeping Western numerals (0–9) so measurements stay unmistakable at the counter.',
    ],
  },
  methodology: {
    title: 'Density Methodology 2027 | King Arthur & USDA Standards',
    description:
      'How bakingconverter.org calculates cups to grams using King Arthur Baking, USDA FoodData Central, US Customary, Metric, UK Imperial, and Japanese volumes.',
    heading: 'Measurement & Density Methodology',
    paragraphs: [
      'Volume-to-weight conversions vary whenever ingredients compress, settle, or trap air. To give bakers transparent control, every ingredient page compares both test-kitchen and laboratory density benchmarks alongside exact geometric cup volumes.',
      'When converting between cup standards, we scale the ingredient density strictly by cup volume ratios relative to the US customary cup (236.59 mL).',
    ],
    bullets: [
      'US Customary Cup: 236.59 mL (standard American measuring cups)',
      'US Legal (FDA) Cup: 240 mL (nutrition facts panel labeling)',
      'Metric Cup: 250 mL (Australia, Canada, New Zealand, modern metric cookbooks)',
      'UK Imperial Cup: 284.13 mL (10 imperial fluid ounces)',
      'Japanese Cup (Go): 200 mL (standard Japanese baking & rice cup)',
      'King Arthur Baking Weight Chart: Test-kitchen spoon-and-level benchmark (e.g., 120 g/cup AP flour)',
      'USDA FoodData Central: Laboratory reference weight benchmark (e.g., 125 g/cup AP flour)',
      'Yeast Conversion Ratio: 1 g instant = 1.25 g active dry = 3 g fresh compressed yeast',
    ],
  },
  contact: {
    title: 'Contact bakingconverter.org (2027) | Density Corrections',
    description:
      'Send ingredient requests, density corrections, or translation feedback to the bakingconverter.org editorial team. We review every baking data update.',
    heading: 'Contact & Data Corrections',
    paragraphs: [
      'Spotted an ingredient density discrepancy, regional cup variation, or missing specialty flour? Let us know using the local feedback form below. Our team reviews baking science references from King Arthur, USDA, and European pastry guides regularly.',
      'Direct email: editorial@bakingconverter.org',
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy (2027) | bakingconverter.org Data Guide',
    description:
      'Read how bakingconverter.org handles local preferences, cookies, analytics, and Google AdSense disclosures transparently with zero account tracking.',
    heading: 'Privacy Policy',
    paragraphs: [
      'bakingconverter.org does not require user accounts, passwords, or cloud profiles. All calculations (recipes, dough hydration, pan scaling, and unit conversions) happen strictly inside your browser session and are never uploaded to external servers.',
      'We store a single optional browser preference flag (localStorage/sessionStorage) solely to remember if you dismissed the language suggestion banner.',
      'Advertising Disclosure: This site participates in Google AdSense (Publisher ID: pub-9048615701580913). Third-party vendors, including Google, may use cookies to serve ads based on prior visits to this or other websites. You may manage or opt out of personalized advertising via Google Ad Settings.',
      'Static trust pages, policy documents, and 404 error screens intentionally display zero advertisements.',
    ],
  },
  terms: {
    title: 'Terms of Use (2027) | bakingconverter.org Guidelines',
    description:
      'Terms of use for bakingconverter.org calculators, ingredient density tables, and printable reference cards. Free for personal and commercial kitchen use.',
    heading: 'Terms of Use',
    paragraphs: [
      'All calculators, tables, and printable cards on bakingconverter.org are provided free of charge for personal home baking, culinary education, and commercial bakery reference.',
      'Ingredient weights vary slightly by brand, milling coarseness, humidity, and scooping technique. We recommend calibrating final critical formulas—especially commercial pastry production and dietary/allergen baking—with a verified kitchen scale.',
      'Content and structured datasets are provided "as is" without warranty of any kind. You may link freely to any page using its canonical https://www.bakingconverter.org/ URL.',
    ],
  },
};

export const StaticPolicyPage: React.FC<StaticPolicyPageProps> = ({
  locale,
  pageKey,
  onNavigate,
}) => {
  const meta = STATIC_META[pageKey];
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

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
        <p className="mt-2 font-mono text-xs text-slate-500">Last updated: January 2027 · Zero advertisements on this page</p>

        <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700">
          {meta.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {meta.bullets && (
          <ul className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-800">
            {meta.bullets.map((b, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-mono text-xs font-semibold text-amber-800">•</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {pageKey === 'contact' && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            {submitted ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Feedback captured locally</p>
                  <p className="mt-0.5 text-emerald-800">
                    Thank you! This static demo records form confirmation client-side without external submission. Email corrections directly to editorial@bakingconverter.org.
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Name
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Email
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-msg" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Ingredient correction or message
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-amber-800 transition-colors"
                >
                  Submit Note
                </button>
              </form>
            )}
          </div>
        )}
      </article>
    </div>
  );
};
