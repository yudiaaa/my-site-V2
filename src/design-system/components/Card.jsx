import { tv } from 'tailwind-variants'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { gradients } from '../tokens/colors'

const cardStyles = tv({
  base: [
    'relative overflow-hidden border border-border',
    'bg-surface rounded-[var(--radius-card)]',
  ],
  variants: {
    variant: {
      default: 'p-0',
      metric: 'p-4 h-[108px]',
      principle: 'p-5 h-[190px]',
      flat: 'p-6',
    },
    interactive: {
      true: 'cursor-pointer',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    interactive: false,
  },
})

const gradientMap = {
  purple: gradients.cardPurple,
  green: gradients.cardGreen,
  orange: gradients.cardOrange,
  portrait: gradients.portrait,
}

export function Card({
  variant = 'default',
  interactive = false,
  className,
  children,
  title,
  meta,
  gradient = 'purple',
  showArrow = false,
  onClick,
  animated = true,
  ...props
}) {
  const classes = cardStyles({ variant, interactive, className })
  const isProjectCard = variant === 'default' && title

  const content = isProjectCard ? (
    <>
      <div
        className="m-3 rounded-[var(--radius-inner)] h-[358px] max-h-[50vh]"
        style={{ background: gradientMap[gradient] ?? gradientMap.purple }}
      />
      <div className="px-6 pb-6 flex items-start justify-between gap-4">
        <div>
          {title && (
            <h3 className="text-text-primary text-[28px] font-medium leading-normal">
              {title}
            </h3>
          )}
          {meta && (
            <p className="text-text-muted text-[12px] font-medium mt-2">
              {meta}
            </p>
          )}
        </div>
        {showArrow && (
          <ArrowUpRight
            className="text-text-primary shrink-0 mt-1"
            size={22}
            strokeWidth={1.5}
          />
        )}
      </div>
    </>
  ) : (
    children
  )

  if (animated && interactive) {
    return (
      <motion.div
        className={classes}
        onClick={onClick}
        whileHover={{ y: -4, scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        {...props}
      >
        {content}
      </motion.div>
    )
  }

  return (
    <div className={classes} onClick={onClick} {...props}>
      {content}
    </div>
  )
}

export function MetricCard({ index, label, className, ...props }) {
  return (
    <Card variant="metric" className={className} {...props}>
      <p className="text-text-primary text-[28px] font-semibold">{index}</p>
      <p className="text-text-muted text-[11px] font-medium mt-6">{label}</p>
    </Card>
  )
}

export function PrincipleCard({ index, title, description, className, ...props }) {
  return (
    <Card variant="principle" className={className} {...props}>
      <p className="text-accent text-[12px] font-medium">{index}</p>
      <h3 className="text-text-primary text-[22px] font-medium mt-5">{title}</h3>
      <p className="text-text-muted text-[14px] mt-4">{description}</p>
    </Card>
  )
}
