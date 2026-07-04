import clsx from "clsx";

export default function Panel({
  children,
  className,
  title,
  eyebrow,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  eyebrow?: string;
}) {
  return (
    <div className={clsx("bg-panel border border-line rounded-xl p-6", className)}>
      {(title || eyebrow) && (
        <div className="mb-4">
          {eyebrow && <div className="text-[11px] font-mono text-fog tracking-widest uppercase">{eyebrow}</div>}
          {title && <h2 className="font-display font-bold text-ice text-lg mt-1">{title}</h2>}
        </div>
      )}
      {children}
    </div>
  );
}
