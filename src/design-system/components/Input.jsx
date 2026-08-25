import { tv } from 'tailwind-variants'

const inputStyles = tv({
  base: [
    'w-full bg-surface border border-border rounded-[var(--radius-inner)]',
    'px-4 py-3 text-text-primary text-[14px] leading-normal',
    'placeholder:text-text-muted',
    'transition-colors duration-200',
    'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    variant: {
      default: 'bg-surface text-text-primary',
      onLight: 'bg-cream/30 text-text-on-light border-border/40 placeholder:text-text-muted-on-light',
    },
    size: {
      sm: 'h-10 text-[13px] px-3',
      md: 'h-12 text-[14px] px-4',
      lg: 'h-14 text-[16px] px-5',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
})

const labelStyles = tv({
  base: 'block text-text-muted text-[12px] font-medium mb-2',
  variants: {
    variant: {
      default: 'text-text-muted',
      onLight: 'text-text-muted-on-light',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export function Input({
  variant,
  size,
  className,
  label,
  id,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className={labelStyles({ variant })}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={inputStyles({ variant, size, className })}
        {...props}
      />
    </div>
  )
}
