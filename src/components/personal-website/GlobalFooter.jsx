import { useState } from 'react'
import { ArrowUp, Mail, Phone } from 'lucide-react'
import { siteContent } from '@/data/siteContent'

export function GlobalFooter() {
  const { footer, social } = siteContent

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer id="global-footer" className="relative mt-8 border-t border-border">
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className="absolute left-1/2 top-0 z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-text-primary cursor-pointer hover:bg-accent hover:text-text-on-light hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowUp size={16} strokeWidth={2} />
      </button>

      <div className="mx-auto max-w-[1200px] px-6 lg:px-[120px] pt-16 pb-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-text-primary text-[18px] font-semibold">{footer.name}</p>
            <p className="text-text-muted text-[13px] leading-relaxed mt-3 max-w-[260px]">
              {footer.bio}
            </p>
          </div>

          <div>
            <p className="text-text-primary text-[14px] font-semibold">Quick Links</p>
            <ul className="mt-4 space-y-2.5">
              {footer.links.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-text-muted text-[13px] hover:text-text-primary transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-text-primary text-[14px] font-semibold">Social</p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {social.map((item) => (
                <li key={item.label}>
                  <SocialIconLink item={item} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-meta flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-12 pt-8 border-t border-border text-text-muted text-[11px]">
          <p>{footer.credit}</p>
          <p>
            © {footer.year} {footer.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

function SocialIconLink({ item }) {
  const [copied, setCopied] = useState(false)
  const icon = <SocialGlyph name={item.icon} />

  const className =
    'flex size-10 items-center justify-center rounded-full bg-surface-elevated text-text-primary border-0 cursor-pointer hover:bg-accent hover:text-text-on-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'

  if (item.copy) {
    return (
      <button
        type="button"
        className={className}
        aria-label={copied ? `${item.label} copied` : `Copy ${item.label}`}
        title={copied ? '已复制' : item.copy}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(item.copy)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1600)
          } catch (error) {
            console.error('Copy failed', error)
          }
        }}
      >
        {icon}
      </button>
    )
  }

  return (
    <a
      href={item.href || '#'}
      target={item.href?.startsWith('http') ? '_blank' : undefined}
      rel={item.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
      aria-label={item.label}
      className={className}
    >
      {icon}
    </a>
  )
}

function SocialGlyph({ name }) {
  const iconProps = { size: 16, strokeWidth: 1.7 }

  if (name === 'mail') return <Mail {...iconProps} />
  if (name === 'phone') return <Phone {...iconProps} />
  if (name === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z" />
      </svg>
    )
  }
  if (name === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
        <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.61 23.09 24 18.1 24 12.07z" />
      </svg>
    )
  }
  if (name === 'x') {
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.725-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  }
  if (name === 'wechat') {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
        <path d="M8.42 3C4.5 3 1.25 5.78 1.25 9.2c0 1.92 1.05 3.64 2.7 4.82L3.1 16.7l2.92-1.47c.28.05.57.08.86.08.3 0 .6-.03.88-.08A5.7 5.7 0 0 1 8 13.05C8 9.3 11.58 6.25 16 6.25c.18 0 .36 0 .54.02C15.5 4.2 12.28 3 8.42 3zm11.33 4.5c-3.58 0-6.5 2.5-6.5 5.55s2.92 5.55 6.5 5.55c.5 0 .98-.06 1.44-.16l2.16 1.08-.5-1.88c1.22-.9 2.02-2.2 2.02-3.59 0-3.05-2.92-5.55-6.5-5.55zM7.7 6.85a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.1 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM14.7 11a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7zm3.7 0a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7z" />
      </svg>
    )
  }

  return null
}
