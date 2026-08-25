import { siteContent } from '@/data/siteContent'

export function GlobalFooter() {
  const { footer, social } = siteContent

  return (
    <footer id="global-footer" className="border-t border-border pt-10 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <p className="text-text-primary text-[14px] font-semibold">{footer.name}</p>
        <ul className="flex flex-wrap gap-6 text-text-muted text-[13px] font-medium">
          {social.slice(0, 3).map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="hover:text-text-primary transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="footer-meta flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-10 text-text-muted text-[11px]">
        <p>{footer.credit}</p>
        <p>© {footer.year} {footer.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}
