export function SectionLabel({ number, title, className = '' }) {
  return (
    <div
      className={`flex items-center justify-between text-text-muted text-[12px] font-medium h-[34px] mb-8 max-w-[220px] ${className}`}
    >
      <span>{number}</span>
      <span>{title}</span>
    </div>
  )
}
