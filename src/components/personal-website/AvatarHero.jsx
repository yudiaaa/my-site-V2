import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react'
import { Card } from '@/design-system'
import { getCurrentWeather, getOnThisDay } from '@/network'
import avatarImg from '@/assets/avatar.jpg'
import Galaxy from '@/effect/Galaxy'
import { siteContent } from '@/data/siteContent'

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
}

const fadeSwap = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
}

const FALLBACK_COORDS = { latitude: 31.2304, longitude: 121.4737 }

export function AvatarHero() {
  const { profile } = siteContent
  const weather = useWeather()
  const history = useOnThisDay()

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

        <motion.div
          className="mt-8 w-full max-w-[720px] grid gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          {...fadeUp}
          transition={{ delay: 0.28, duration: 0.5 }}
        >
          <WeatherCard state={weather} />
          <HistoryCard state={history} />
        </motion.div>
      </div>
    </section>
  )
}

function useWeather() {
  const [state, setState] = useState({ status: 'loading', data: null })

  useEffect(() => {
    let cancelled = false

    readCoords()
      .then(getCurrentWeather)
      .then((data) => {
        if (!cancelled) setState({ status: 'ready', data })
      })
      .catch((error) => {
        console.error('Weather request failed', error)
        if (!cancelled) setState({ status: 'error', data: null })
      })

    return () => {
      cancelled = true
    }
  }, [])

  return state
}

function useOnThisDay() {
  const [state, setState] = useState({ status: 'loading', data: null })

  useEffect(() => {
    let cancelled = false

    getOnThisDay()
      .then((data) => {
        if (!cancelled) setState({ status: 'ready', data })
      })
      .catch((error) => {
        console.error('History request failed', error)
        if (!cancelled) setState({ status: 'error', data: null })
      })

    return () => {
      cancelled = true
    }
  }, [])

  return state
}

function readCoords() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(FALLBACK_COORDS)
      return
    }

    const timer = window.setTimeout(() => resolve(FALLBACK_COORDS), 3500)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        window.clearTimeout(timer)
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      () => {
        window.clearTimeout(timer)
        resolve(FALLBACK_COORDS)
      },
      {
        enableHighAccuracy: false,
        maximumAge: 30 * 60 * 1000,
        timeout: 3000,
      },
    )
  })
}

function WeatherCard({ state }) {
  return (
    <Card variant="flat" animated={false} className="h-full min-h-[148px] text-left">
      <p className="text-accent text-[11px] font-medium tracking-[0.16em]">
        WEATHER
      </p>
      <div className="mt-4" aria-live="polite" aria-busy={state.status === 'loading'}>
        <AnimatePresence mode="wait">
          {state.status === 'loading' && (
            <InsightSkeleton key="weather-loading" lines={2} />
          )}
          {state.status === 'error' && (
            <motion.p
              key="weather-error"
              className="text-text-muted text-[13px]"
              {...fadeSwap}
              transition={{ duration: 0.35 }}
            >
              Weather is unavailable right now.
            </motion.p>
          )}
          {state.status === 'ready' && state.data && (
            <motion.div
              key="weather-ready"
              className="flex items-start gap-3"
              {...fadeSwap}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-accent">
                <WeatherIcon
                  code={state.data.weatherCode}
                  isDay={state.data.isDay}
                />
              </span>
              <div>
                <p className="text-text-primary text-[28px] font-semibold leading-none">
                  {state.data.temperatureC}°
                </p>
                <p className="text-text-primary text-[14px] font-medium mt-2">
                  {state.data.label}
                </p>
                <p className="text-text-muted text-[12px] font-medium mt-1">
                  Feels {state.data.apparentC}° · {state.data.humidity}% humidity
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}

function HistoryCard({ state }) {
  return (
    <Card variant="flat" animated={false} className="h-full min-h-[148px] text-left">
      <p className="text-accent text-[11px] font-medium tracking-[0.16em]">
        ON THIS DAY
      </p>
      <div className="mt-4" aria-live="polite" aria-busy={state.status === 'loading'}>
        <AnimatePresence mode="wait">
          {state.status === 'loading' && (
            <InsightSkeleton key="history-loading" lines={3} />
          )}
          {state.status === 'error' && (
            <motion.p
              key="history-error"
              className="text-text-muted text-[13px]"
              {...fadeSwap}
              transition={{ duration: 0.35 }}
            >
              History is unavailable right now.
            </motion.p>
          )}
          {state.status === 'ready' && state.data && (
            <motion.a
              key="history-ready"
              href={state.data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
              {...fadeSwap}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <p className="text-text-primary text-[28px] font-semibold leading-none">
                {state.data.year}
              </p>
              <p className="text-text-muted text-[13px] leading-relaxed mt-3 line-clamp-3 group-hover:text-text-primary transition-colors">
                {state.data.text}
              </p>
            </motion.a>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}

function InsightSkeleton({ lines }) {
  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <ShimmerBar className="h-7 w-20 rounded-[var(--radius-inner)]" />
      {Array.from({ length: lines }, (_, index) => (
        <ShimmerBar
          key={index}
          className={`h-3 rounded-full ${index === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </motion.div>
  )
}

function ShimmerBar({ className }) {
  return (
    <div className={`relative overflow-hidden bg-surface-elevated ${className}`}>
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        initial={{ x: '-120%' }}
        animate={{ x: '220%' }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function WeatherIcon({ code, isDay }) {
  const iconProps = { size: 18, strokeWidth: 1.7 }

  if (code === 0) return isDay ? <Sun {...iconProps} /> : <Moon {...iconProps} />
  if (code <= 2) return isDay ? <CloudSun {...iconProps} /> : <CloudMoon {...iconProps} />
  if (code === 3) return <Cloud {...iconProps} />
  if (code === 45 || code === 48) return <CloudFog {...iconProps} />
  if (code >= 51 && code <= 57) return <CloudDrizzle {...iconProps} />
  if (code >= 71 && code <= 86) return <CloudSnow {...iconProps} />
  if (code >= 95) return <CloudLightning {...iconProps} />
  return <CloudRain {...iconProps} />
}
