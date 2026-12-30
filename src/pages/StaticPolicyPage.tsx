import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CONTACT_EMAIL, LAST_VERIFIED_LABEL, SITE_URL } from '../i18n/config';
import { LocaleCode, StaticPageKey } from '../types/travel';
import { buildPath } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface StaticPolicyPageProps {
  locale: LocaleCode;
  pageKey: StaticPageKey;
  onNavigate: (path: string) => void;
}

interface PolicyContent {
  title: string;
  description: string;
  heading: string;
  sections: Array<{ h2: string; body: string[] }>;
}

const STATIC_META: Record<StaticPageKey, PolicyContent> = {
  about: {
    title: 'About bestmonthtovisit.net | Climate Travel Atlas (2027)',
    description:
      'Learn how bestmonthtovisit.net compiles 1,800 monthly climate, rainfall, sea temperature, crowd, and budget records across 150 destinations in 12 languages.',
    heading: 'About bestmonthtovisit.net',
    sections: [
      {
        h2: 'What We Publish',
        body: [
          'bestmonthtovisit.net is an independent, static travel climate reference covering 150 high-interest global destinations with 1,800 structured monthly records, 40 head-to-head comparison presets, 12 monthly ranking hubs, and 13 curated seasonal and regional collections.',
          'Our goal is practical clarity: replace vague "visit in spring" advice with comparable monthly figures for daytime highs, overnight lows, rainfall, rain days, sunshine, daylight hours, sea surface temperature, UV index, relative crowds, and estimated mid-range daily USD budgets.',
        ],
      },
      {
        h2: 'Independence & Ownership',
        body: [
          'This platform is independently operated and accepts zero paid placement to alter destination rankings or Travel Comfort Scores. Rankings are computed deterministically from each destination’s monthly climate metrics.',
          'Advertising is kept strictly separate from editorial data and is omitted entirely from trust, methodology, policy, and error pages.',
        ],
      },
    ],
  },
  methodology: {
    title: 'Methodology 2027 | Travel Comfort Score & Climate Data',
    description:
      'Transparent explanation of our Travel Comfort Score formula, historical monthly weather baselines, crowd indexes, and daily USD budget methodology for 2027.',
    heading: 'Scoring & Climate Methodology',
    sections: [
      {
        h2: 'Travel Comfort Score Formula (1–100)',
        body: [
          'Every monthly Travel Comfort Score is computed uniformly across all 150 destinations so continents can be compared fairly. Scores start from a high baseline and deduct points when average daytime highs fall below 20°C or exceed 29°C, when monthly rainfall rises above typical dry thresholds, or when high relative humidity compounds heat.',
          'No destination receives manual score overrides for sponsorship or affiliate partnerships.',
        ],
      },
      {
        h2: 'Climate, Daylight & Marine Baselines',
        body: [
          'Daytime highs, overnight lows, monthly rainfall, rain days, sunshine hours, and humidity reflect typical long-term seasonal climatological patterns rather than short-term forecasts.',
          'Daylight duration is derived from each destination’s geographic latitude and monthly solar declination. Sea surface temperatures appear exclusively for coastal and island destinations.',
        ],
      },
      {
        h2: 'Crowd, Price & Budget Estimates',
        body: [
          'Crowd Index (1–100) and Price Index (1–100) indicate relative seasonal demand inside each destination—helping travelers spot shoulder-season windows where comfort remains high while pressure drops.',
          'Average daily USD budgets represent rough mid-range traveler benchmarks (lodging, local meals, ground transit, and key sights) for cross-destination comparison only; verify live airfare, hotel, and exchange rates before booking.',
        ],
      },
    ],
  },
  'editorial-policy': {
    title: 'Editorial Policy | Data Verification & Accuracy Standards',
    description:
      'Review the editorial standards, verification workflow, update cadence, and correction policy governing bestmonthtovisit.net travel climate guides.',
    heading: 'Editorial Policy & Review Process',
    sections: [
      {
        h2: 'Data Verification & Review Workflow',
        body: [
          'Each dataset update passes automated structural validation verifying slug uniqueness, 12-month completeness, numeric bounds (temperatures, rainfall, humidity, UV, daylight, crowd/price indexes), and metadata integrity before publication.',
          'Seasonal festival highlights, shoulder-season tags, and packing recommendations are reviewed against historical calendars and updated on a recurring maintenance cycle.',
        ],
      },
      {
        h2: 'No Fabricated Claims or Fake Reviews',
        body: [
          'bestmonthtovisit.net does not publish fabricated user ratings, fake review markup, or invented search statistics. Structured data reflects visible on-page facts, breadcrumbs, item lists, and genuine FAQs.',
          'We clearly distinguish historical seasonal averages from live meteorological forecasts and always advise checking official local weather advisories and travel guidance prior to departure.',
        ],
      },
      {
        h2: 'Corrections & Update Requests',
        body: [
          `If you identify a seasonal inaccuracy, moved festival date, or broken page, email ${CONTACT_EMAIL} with the page URL and supporting reference. Verified corrections are queued in our next dataset review.`,
        ],
      },
    ],
  },
  contact: {
    title: 'Contact bestmonthtovisit.net | Data Corrections & Feedback',
    description:
      'Submit destination suggestions, festival calendar updates, or climate data corrections to the bestmonthtovisit.net editorial team for review.',
    heading: 'Contact & Editorial Feedback',
    sections: [
      {
        h2: 'Reach the Editorial Team',
        body: [
          `Have a destination suggestion, festival date correction, or climate data question? Email us directly at ${CONTACT_EMAIL} or draft a structured note below to open in your email client.`,
        ],
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy | bestmonthtovisit.net Data Disclosures',
    description:
      'Understand how bestmonthtovisit.net manages browser preferences, cookies, analytics, and Google AdSense disclosures transparently with zero user accounts.',
    heading: 'Privacy Policy',
    sections: [
      {
        h2: 'Local Browser Storage',
        body: [
          'bestmonthtovisit.net requires no account sign-up and stores no personal profiles. Only lightweight preferences—such as your preferred temperature unit (°C or °F) and language banner dismissal—are stored locally inside your browser.',
        ],
      },
      {
        h2: 'Advertising & Third-Party Cookies',
        body: [
          'This website is configured to support Google AdSense (Publisher ID: pub-9048615701580913). Third-party advertising partners may use cookies to serve relevant ads where active. Policy, methodology, contact, and 404 error pages display zero ads.',
        ],
      },
      {
        h2: 'Analytics',
        body: [
          'When aggregate site measurement is enabled in a deployment, anonymized page-view metrics are used solely to evaluate guide quality, search visibility, and loading performance. No personal data is sold.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Use | bestmonthtovisit.net Planning Guidelines',
    description:
      'Review terms of use for bestmonthtovisit.net climate datasets, comparison tools, and seasonal travel guides. Free for personal trip planning worldwide.',
    heading: 'Terms of Use',
    sections: [
      {
        h2: 'Informational Use Only',
        body: [
          'All temperatures, rainfall amounts, sea temperatures, daylight hours, crowd indexes, and daily budgets represent historical typical patterns rather than real-time weather forecasts, flight quotes, or safety advisories.',
          'Always consult official national weather services, local authorities, and live booking providers before confirming travel arrangements.',
        ],
      },
      {
        h2: 'Content Accuracy & Updates',
        body: [
          'We aim to keep seasonal references accurate and clearly dated, and welcome correction notices via our Contact page. Use of this site constitutes acceptance of these informational limits.',
        ],
      },
    ],
  },
};

export const StaticPolicyPage: React.FC<StaticPolicyPageProps> = ({
  locale,
  pageKey,
  onNavigate,
}) => {
  const meta = STATIC_META[pageKey];
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [prepared, setPrepared] = useState(false);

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

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `bestmonthtovisit.net feedback from ${name || 'Reader'}`
  )}&body=${encodeURIComponent(message || 'Destination / correction note:')}`;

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
        <p className="mt-2 font-mono text-xs text-slate-500">
          Last verified: {LAST_VERIFIED_LABEL} · Editorial Team ({CONTACT_EMAIL})
        </p>

        <div className="mt-6 space-y-6">
          {meta.sections.map((section) => (
            <section key={section.h2}>
              <h2 className="font-editorial text-xl font-bold text-slate-900">{section.h2}</h2>
              <div className="mt-2 space-y-3 text-base leading-relaxed text-slate-700">
                {section.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {pageKey === 'contact' && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mb-5 inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-900 hover:bg-sky-100"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>

            {prepared ? (
              <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>Your note is ready to send via your email client. No form data is stored on our servers.</span>
                </div>
                <a
                  href={mailtoHref}
                  className="inline-flex w-fit items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800"
                >
                  Open in Email App
                </a>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPrepared(true);
                }}
                className="space-y-4"
              >
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Page URL and destination feedback or correction..."
                  aria-label="Feedback message"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  Prepare Email Message
                </button>
              </form>
            )}
          </div>
        )}
      </article>
    </div>
  );
};
