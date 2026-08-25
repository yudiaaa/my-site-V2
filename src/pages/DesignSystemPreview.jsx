import { motion } from 'framer-motion'
import {
  Button,
  Input,
  Card,
  MetricCard,
  PrincipleCard,
  colors,
  fontSize,
  radius,
  useIsDesktop,
} from '@/design-system'

const colorSwatches = [
  { name: 'bg', value: colors.bg, label: 'Background' },
  { name: 'surface', value: colors.surface, label: 'Surface' },
  { name: 'surfaceElevated', value: colors.surfaceElevated, label: 'Elevated' },
  { name: 'cream', value: colors.cream, label: 'Cream' },
  { name: 'accent', value: colors.accent, label: 'Accent' },
  { name: 'textPrimary', value: colors.textPrimary, label: 'Text Primary' },
  { name: 'textMuted', value: colors.textMuted, label: 'Text Muted' },
  { name: 'border', value: colors.border, label: 'Border' },
  { name: 'purple', value: colors.purple, label: 'Purple' },
  { name: 'orange', value: colors.orange, label: 'Orange' },
]

const typographyScale = Object.entries(fontSize).map(([key, value]) => ({
  key,
  value,
}))

function Section({ title, number, children }) {
  return (
    <section className="mb-20">
      <div className="flex items-center justify-between text-text-muted text-[12px] font-medium h-[34px] mb-8 max-w-[200px]">
        <span>{number}</span>
        <span>{title}</span>
      </div>
      {children}
    </section>
  )
}

function Swatch({ name, value, label }) {
  const isLight = name === 'cream' || name === 'accent' || name === 'textPrimary'
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-16 rounded-[var(--radius-inner)] border border-border"
        style={{ backgroundColor: value }}
      />
      <p className="text-text-primary text-[13px] font-medium">{label}</p>
      <p className={isLight ? 'text-text-muted text-[11px]' : 'text-text-muted text-[11px]'}>
        {value}
      </p>
    </div>
  )
}

export function DesignSystemPreview() {
  const isDesktop = useIsDesktop()

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-[120px] py-12 lg:py-16">
        <motion.header
          className="mb-16 lg:mb-24"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-accent text-[13px] font-medium mb-6">
            DESIGN SYSTEM · RETOOL-INSPIRED
          </p>
          <h1 className="text-text-primary text-[42px] lg:text-[66px] font-semibold leading-tight max-w-[720px]">
            Personal Website
            <br />
            Motion System
          </h1>
          <p className="text-text-muted text-[16px] lg:text-[18px] mt-6 max-w-[600px]">
            Tokens and components extracted from Figma — dark editorial surfaces,
            lime accent, pill geometry, and gradient project cards.
          </p>
          <p className="text-text-muted text-[11px] mt-4">
            Viewport: {isDesktop ? 'Desktop (≥1024px)' : 'Mobile (<1024px)'}
          </p>
        </motion.header>

        <Section title="COLORS" number="01">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {colorSwatches.map((swatch) => (
              <Swatch key={swatch.name} {...swatch} />
            ))}
          </div>
        </Section>

        <Section title="TYPOGRAPHY" number="02">
          <div className="space-y-6 border border-border rounded-[var(--radius-card)] p-6 lg:p-8 bg-surface">
            {typographyScale.map(({ key, value }) => (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <span className="text-text-muted text-[11px] font-medium w-16 shrink-0">
                  {key}
                </span>
                <span className="text-text-muted text-[11px] w-20 shrink-0">{value}</span>
                <span
                  className="text-text-primary font-medium"
                  style={{ fontSize: value }}
                >
                  Inter — The quick brown fox
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="RADIUS" number="03">
          <div className="flex flex-wrap gap-6">
            {Object.entries(radius).map(([key, value]) => (
              <div key={key} className="flex flex-col items-center gap-3">
                <div
                  className="w-24 h-24 bg-surface-elevated border border-border"
                  style={{ borderRadius: value }}
                />
                <span className="text-text-muted text-[11px]">{key}</span>
                <span className="text-text-primary text-[13px]">{value}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="BUTTONS" number="04">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="pill">WORK</Button>
            <Button variant="pill">ABOUT</Button>
            <Button variant="primary">VIEW SELECTED WORK →</Button>
            <Button variant="inverse">START A CONVERSATION →</Button>
            <Button variant="ghost">Ghost link</Button>
          </div>
          <div className="mt-8 p-8 bg-cream rounded-[var(--radius-cta)] flex flex-wrap gap-4">
            <Button variant="inverse">On cream surface</Button>
            <Button variant="pill" className="!bg-bg/10 !text-text-on-light border border-border/20">
              Nav style
            </Button>
          </div>
        </Section>

        <Section title="INPUTS" number="05">
          <div className="grid sm:grid-cols-2 gap-6 max-w-[640px]">
            <Input label="Email" placeholder="you@example.com" type="email" />
            <Input
              label="Message"
              placeholder="Tell me about your idea…"
              variant="onLight"
              className="bg-cream/50"
            />
          </div>
          <div className="mt-6 p-8 bg-cream rounded-[var(--radius-card)] max-w-[640px]">
            <Input
              variant="onLight"
              label="On cream background"
              placeholder="Open to collaborations"
            />
          </div>
        </Section>

        <Section title="CARDS" number="06">
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Card
              title="Career Muse"
              meta="AI AGENT · PRODUCT DESIGN"
              gradient="purple"
              showArrow
              interactive
            />
            <Card
              title="English Growth Agent"
              meta="PERSONAL SYSTEM · VIBE CODING"
              gradient="green"
              showArrow
              interactive
            />
          </div>
          <Card
            className="mb-8"
            title="Build → Agent"
            meta="LLM PRODUCT · EVALUATION"
            gradient="orange"
            showArrow
            interactive
          />
          <div className="grid sm:grid-cols-3 gap-3 mb-8">
            <MetricCard index="01" label="DEFINE" />
            <MetricCard index="02" label="BUILD" />
            <MetricCard index="03" label="EVALUATE" />
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <PrincipleCard
              index="01"
              title="START WITH THE JOB"
              description="What is the user trying to finish?"
            />
            <PrincipleCard
              index="02"
              title="MAKE IT OBSERVABLE"
              description="Expose steps, states, and failure points."
            />
          </div>
        </Section>

        <footer className="border-t border-border pt-8 text-text-muted text-[11px]">
          Built with Figma → Cursor → React · Design tokens from Personal Website
          Motion System
        </footer>
      </div>
    </div>
  )
}
