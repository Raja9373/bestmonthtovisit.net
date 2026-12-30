import React from 'react';

interface QuickAnswerBoxProps {
  label?: string;
  text: string;
}

export const QuickAnswerBox: React.FC<QuickAnswerBoxProps> = ({ label = 'Quick Answer', text }) => {
  return (
    <section
      aria-label={label}
      className="my-5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-slate-900"
    >
      <p className="mb-1 font-sans text-xs font-semibold uppercase tracking-wider text-amber-900">
        {label}
      </p>
      <p className="text-sm leading-relaxed text-slate-800 sm:text-[15px]">{text}</p>
    </section>
  );
};
