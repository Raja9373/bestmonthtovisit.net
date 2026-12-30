interface QuickAnswerBoxProps {
  label: string;
  summary: string;
}

export function QuickAnswerBox({ label, summary }: QuickAnswerBoxProps) {
  return (
    <section
      aria-label={label}
      className="mt-5 rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="text-xs font-semibold tracking-wider text-[#1E3A5F]">
        {label}
      </div>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-slate-800">
        {summary}
      </p>
    </section>
  );
}
