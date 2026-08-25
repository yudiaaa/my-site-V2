import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { siteContent } from '@/data/siteContent'
import { SiteSection } from './SiteSection'

const cardMotion = {
  hidden: { opacity: 0, y: 28 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.12,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
}

function PortfolioCard({ title, meta, span = 'half', index = 0 }) {
  return (
    <motion.article
      custom={index}
      variants={cardMotion}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6, scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={`portfolio-card group relative overflow-hidden border border-border bg-surface rounded-[var(--radius-card)] cursor-pointer ${
        span === 'full' ? 'lg:col-span-2' : ''
      }`}
    >
      <motion.div
        className={`m-3 rounded-[var(--radius-inner)] border border-border/50 bg-surface-elevated/70 overflow-hidden ${
          span === 'full' ? 'h-[220px] lg:h-[320px]' : 'h-[200px] lg:h-[280px]'
        }`}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <motion.div
          className="w-full h-full bg-gradient-to-br from-surface-elevated via-border/30 to-surface-elevated"
          animate={{ opacity: [0.7, 0.9, 0.7] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        />
      </motion.div>

      <div className="px-6 pb-6 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-text-primary text-[22px] lg:text-[28px] font-medium leading-normal group-hover:text-accent transition-colors duration-300">
            {title}
          </h3>
          <p className="text-text-muted text-[12px] font-medium mt-2">{meta}</p>
        </div>
        <motion.span
          className="text-text-primary shrink-0 mt-1 opacity-60"
          whileHover={{ x: 2, y: -2, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        >
          <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
        </motion.span>
      </div>
    </motion.article>
  )
}

export function PortfolioGallery() {
  return (
    <SiteSection id="portfolio-gallery" number="04" title="SELECTED WORK">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
        <h2 className="text-text-primary text-[32px] lg:text-[58px] font-semibold leading-tight max-w-[420px]">
          Selected work,
          <br />
          built in public.
        </h2>
        <p className="text-text-muted text-[14px] lg:text-[16px] max-w-[500px] lg:text-right">
          Retool-inspired editorial cards: thick visual hierarchy, quiet metadata,
          and motion that reveals depth instead of decoration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {siteContent.portfolio.map((project, index) => (
          <PortfolioCard
            key={project.id}
            index={index}
            title={project.title}
            meta={project.meta}
            span={project.span}
          />
        ))}
      </div>
    </SiteSection>
  )
}
