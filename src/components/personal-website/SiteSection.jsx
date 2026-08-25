import { motion } from 'framer-motion'
import { SectionLabel } from './SectionLabel'

const motionProps = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] },
}

export function SiteSection({
  id,
  number,
  title,
  children,
  className = '',
  animate = true,
}) {
  const section = (
    <section id={id} className={`mb-20 lg:mb-28 ${className}`}>
      {number && title && <SectionLabel number={number} title={title} />}
      {children}
    </section>
  )

  if (!animate) return section

  return (
    <motion.div {...motionProps}>
      {section}
    </motion.div>
  )
}
