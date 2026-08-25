import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button, Input } from '@/design-system'
import { useAuth } from '@/auth/AuthProvider'

const spring = {
  type: 'spring',
  stiffness: 280,
  damping: 22,
  mass: 0.9,
}

export function SiteAuth() {
  const { user, signOut } = useAuth()

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-0 z-[100] flex pt-3 sm:pt-4 ${
        user ? 'justify-end pr-4 sm:pr-6' : 'justify-center'
      }`}
    >
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div
            key="session"
            className="pointer-events-auto flex items-center gap-2"
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={spring}
          >
            <span className="hidden sm:inline max-w-[180px] truncate rounded-[var(--radius-pill)] bg-surface/90 px-3 py-2 text-text-muted text-[12px] backdrop-blur-md">
              {user.email}
            </span>
            <Button variant="pill" onClick={() => signOut()}>
              退出
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="login"
            className="pointer-events-auto w-[min(340px,calc(100%-24px))]"
            initial={{ y: -28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ ...spring, delay: 0.12 }}
          >
            <LoginForm />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function LoginForm() {
  const { signIn, signUp } = useAuth()
  const titleId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      try {
        await signIn(email, password)
      } catch {
        await signUp(email, password)
      }
    } catch (authError) {
      setError(authError?.message || '登录失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      className="bg-surface/90 border border-border/80 rounded-[20px] px-4 py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-md"
    >
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 id={titleId} className="text-text-primary text-[14px] font-semibold">
          登录
        </h2>
        <p className="text-text-muted text-[11px]">失败会自动注册</p>
      </div>

      <form className="space-y-2.5" onSubmit={handleSubmit}>
        <Input
          name="email"
          type="email"
          size="sm"
          autoComplete="email"
          placeholder="邮箱"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoFocus
        />
        <Input
          name="password"
          type="password"
          size="sm"
          autoComplete="current-password"
          placeholder="密码（至少 6 位）"
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && (
          <p className="text-orange text-[12px] leading-relaxed">{error}</p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="sm"
          fullWidth
          disabled={submitting}
        >
          {submitting ? '请稍候…' : '进入'}
        </Button>
      </form>
    </div>
  )
}
