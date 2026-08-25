import { siteContent } from '@/data/siteContent'
import { SiteSection } from './SiteSection'

export function ResumeTimeline() {
  return (
    <SiteSection id="resume-timeline" number="03" title="EXPERIENCE">
      <div className="max-w-[880px] mb-10">
        <h2 className="text-text-primary text-[32px] lg:text-[52px] font-semibold leading-tight">
          A timeline of
          <br />
          learning by shipping.
        </h2>
      </div>

      <ul className="timeline border-t border-border">
        {siteContent.timeline.map((item) => (
          <li
            key={item.year}
            className="timeline-item grid grid-cols-1 sm:grid-cols-[80px_1fr_1fr] gap-3 sm:gap-8 py-7 border-b border-border items-start"
          >
            <span className="text-text-muted text-[12px] font-medium">{item.year}</span>
            <span className="text-text-primary text-[18px] lg:text-[20px] font-medium">
              {item.title}
            </span>
            <span className="text-text-muted text-[14px] sm:text-right">
              {item.description}
            </span>
          </li>
        ))}
      </ul>
    </SiteSection>
  )
}
