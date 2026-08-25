import { tv } from 'tailwind-variants'
import { motion } from 'framer-motion'

const buttonStyles = tv({
  base: [
    'inline-flex items-center justify-center overflow-hidden',
    'font-medium text-[13px] leading-normal whitespace-nowrap',
    'transition-colors duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    variant: {
      pill: 'bg-surface-elevated text-text-primary rounded-[var(--radius-pill)] px-[18px] h-[42px]',
      primary:
        'bg-accent text-text-on-light rounded-[var(--radius-pill)] px-[18px] h-12',
      inverse:
        'bg-bg text-text-primary rounded-[var(--radius-pill)] px-[18px] h-[50px]',
      ghost:
        'bg-transparent text-text-muted hover:text-text-primary px-3 h-10',
    },
    size: {
      sm: 'h-[42px] text-[13px] px-[18px]',
      md: 'h-12 text-[13px] px-[18px]',
      lg: 'h-[50px] text-[13px] px-[18px]',
    },
    fullWidth: {
      true: 'w-full',
    },
  },
  defaultVariants: {
    variant: 'pill',
    size: 'sm',
  },
})

export function Button({
  variant,
  size,
  fullWidth,
  className,
  children,
  animated = true,
  ...props
}) {
  const classes = buttonStyles({ variant, size, fullWidth, className })

  if (animated && !props.disabled) {
    return (
      <motion.button
        type="button"
        className={classes}
        whileHover={{ scale: 0.98 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        {...props}
      >
        {children}
      </motion.button>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
