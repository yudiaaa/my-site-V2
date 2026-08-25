import { motion } from 'framer-motion'
import avatarImg from '@/assets/avatar.jpg'
import Galaxy from '@/effect/Galaxy'
import { siteContent } from '@/data/siteContent'

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

export function AvatarHero() {
  const { profile } = siteContent

  function scrollToNext() {
    document.getElementById('social-strip')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <section
      id="avatar-hero"
      className="relative mb-16 lg:mb-24 overflow-hidden"
    >
      {/* Soft galaxy wash behind the profile stack */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] sm:h-[480px] opacity-90">
        <div className="absolute inset-0 overflow-hidden">
          <Galaxy
            mouseInteraction={false}
            mouseRepulsion={false}
            density={1}
            glowIntensity={0.3}
            saturation={0}
            hueShift={140}
            twinkleIntensity={0.3}
            rotationSpeed={0.1}
            repulsionStrength={2}
            autoCenterRepulsion={0}
            starSpeed={0.5}
            speed={1}
            transparent
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/40 to-bg"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center pt-10 sm:pt-14 pb-4">
        {/* Avatar */}
        <motion.div
          className="avatar-img relative size-[120px] sm:size-[148px] rounded-full overflow-hidden border border-white/15 shadow-[0_0_80px_rgba(255,255,255,0.08)]"
          {...fadeUp}
          transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <img
            src={avatarImg}
            alt={profile.name}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Status + SCROLL cue */}
        <motion.button
          type="button"
          onClick={scrollToNext}
          className="mt-5 flex flex-col items-center gap-2 group cursor-pointer bg-transparent border-0 p-0"
          {...fadeUp}
          transition={{ delay: 0.08, duration: 0.5 }}
          aria-label="Scroll to next section"
        >
          <span className="size-2.5 rounded-full bg-accent shadow-[0_0_12px_rgba(184,242,31,0.7)]" />
          <span className="text-text-primary text-[11px] font-medium tracking-[0.2em] group-hover:text-accent transition-colors">
            SCROLL
          </span>
          <span className="w-px h-7 bg-text-primary/70 group-hover:bg-accent transition-colors" />
        </motion.button>

        {/* Name */}
        <motion.h1
          className="display-name mt-10 sm:mt-12 text-text-primary text-[40px] sm:text-[52px] lg:text-[64px] font-semibold tracking-tight leading-none"
          {...fadeUp}
          transition={{ delay: 0.12, duration: 0.55 }}
        >
          {profile.name}
        </motion.h1>

        {/* Role badge */}
        <motion.div
          className="mt-5 inline-flex items-center rounded-full border border-border bg-surface/80 px-4 py-2"
          {...fadeUp}
          transition={{ delay: 0.16, duration: 0.5 }}
        >
          <span className="text-text-primary text-[11px] sm:text-[12px] font-medium tracking-[0.14em]">
            {profile.badge}
          </span>
        </motion.div>

        {/* Bio */}
        <motion.p
          className="tagline mt-6 max-w-[540px] text-text-muted text-[15px] sm:text-[16px] leading-relaxed px-2"
          {...fadeUp}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {profile.bio}
        </motion.p>

        {/* Tag pills */}
        <motion.ul
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5 max-w-[720px]"
          {...fadeUp}
          transition={{ delay: 0.24, duration: 0.5 }}
        >
          {profile.tags.map((tag) => (
            <li key={tag}>
              <span className="inline-flex items-center h-9 px-4 rounded-full bg-surface-elevated text-text-primary text-[13px] font-medium">
                {tag}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
