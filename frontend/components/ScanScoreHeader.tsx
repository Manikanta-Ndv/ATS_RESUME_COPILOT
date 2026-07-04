function verdict(score: number) {
  if (score >= 75) return { label: "LIKELY TO PASS", color: "#3ED9A4" };
  if (score >= 45) return { label: "BORDERLINE", color: "#F0A83E" };
  return { label: "LIKELY REJECTED", color: "#E8677A" };
}

export default function ScanScoreHeader({ score }: { score: number }) {
  const v = verdict(score);

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-panel2 p-8 flex items-center gap-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan"
        style={{
          background: `linear-gradient(to bottom, transparent, ${v.color}22, transparent)`,
        }}
      />
      <div className="relative">
        <div className="text-[11px] font-mono text-fog uppercase tracking-widest mb-1">Final ATS Score</div>
        <div className="font-mono font-bold text-6xl leading-none tabular-nums" style={{ color: v.color }}>
          {score}
          <span className="text-2xl text-fog">%</span>
        </div>
      </div>
      <div className="relative border-l border-line pl-8">
        <span
          className="inline-block px-2.5 py-1 rounded-full text-[11px] font-mono tracking-widest border"
          style={{ color: v.color, borderColor: v.color }}
        >
          {v.label}
        </span>
        <p className="text-sm text-fog mt-3 max-w-xs">
          This blends keyword overlap, semantic fit, experience, education, and formatting -
          the same signals a real ATS checks before a human ever sees this resume.
        </p>
      </div>
    </div>
  );
}
