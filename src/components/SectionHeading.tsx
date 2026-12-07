interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  subtitle?: string;
}

export function SectionHeading({ index, label, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading__meta">
        <span className="meta-label">
          {index} — {label}
        </span>
      </div>
      <div className="section-heading__main">
        <h2 className="section-heading__title">{title}</h2>
        {subtitle && <p className="section-heading__sub">{subtitle}</p>}
      </div>
    </div>
  );
}
