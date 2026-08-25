import { siteContent } from '@/data/siteContent'
import { SiteSection } from './SiteSection'

export function SocialStrip() {
  return (
    <SiteSection id="social-strip" number="02" title="SOCIAL">
      <ul className="social-icons flex flex-wrap justify-center gap-3">
        {siteContent.social.map((item) => (
          <li key={item.label}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-[42px] px-[18px] rounded-[var(--radius-pill)] bg-surface-elevated border border-border text-text-primary text-[13px] font-medium transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </SiteSection>
  )
}
