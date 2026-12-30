import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FAQItem } from '../types/travel.ts';

interface FAQSectionProps {
  heading: string;
  items: FAQItem[];
}

export function FAQSection({ heading, items }: FAQSectionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section aria-labelledby="faq-heading" className="mt-14 pt-10 border-t border-slate-200">
      <h2 id="faq-heading" className="text-2xl font-semibold text-slate-900">
        {heading}
      </h2>
      <div className="mt-6 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600 max-w-3xl">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
