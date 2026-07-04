function colorFor(value: number) {
  if (value >= 75) return "#3ED9A4"; // mint - pass
  if (value >= 45) return "#F0A83E"; // amber - borderline
  return "#E8677A"; // rose - weak
}

export default function ScoreMeter({
  label,
  value,
  suffix = "%",
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  const color = colorFor(value);
  const segments = 20;
  const filled = Math.round((value / 100) * segments);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-xs text-fog uppercase tracking-wide font-mono">{label}</span>
        <span className="font-mono font-bold text-sm" style={{ color }}>
          {value}
          {suffix}
        </span>
      </div>
      <div className="flex gap-[3px]">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className="h-2 flex-1 rounded-[1px] transition-colors duration-500"
            style={{
              backgroundColor: i < filled ? color : "#2A353B",
            }}
          />
        ))}
      </div>
    </div>
  );
}
