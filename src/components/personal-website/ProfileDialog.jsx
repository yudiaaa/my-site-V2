import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Button, Card, Input } from '@/design-system'
import { useAuth } from '@/auth/AuthProvider'

const GENDER_OPTIONS = [
  { value: 0, label: '未知' },
  { value: 1, label: '男' },
  { value: 2, label: '女' },
]

const spring = {
  type: 'spring',
  stiffness: 280,
  damping: 24,
  mass: 0.9,
}

export function ProfileDialog({ open, onClose }) {
  const { user, profile, refreshProfile } = useAuth()
  const titleId = useId()
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const displayStatus = !open
    ? 'idle'
    : !user
      ? 'unauthenticated'
      : profile
        ? 'ready'
        : status === 'error'
          ? 'error'
          : 'loading'

  useEffect(() => {
    if (!open || !user) return undefined

    let cancelled = false
    if (!profile) setStatus('loading')
    setError('')

    refreshProfile()
      .then(() => {
        if (cancelled) return
        setStatus('ready')
      })
      .catch((requestError) => {
        if (cancelled) return
        setError(requestError?.message || '查询用户资料失败')
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [open, user?.id])

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="关闭资料"
            className="absolute inset-0 bg-bg/72 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-[420px] max-h-[min(88vh,720px)] overflow-y-auto"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={spring}
          >
            <Card variant="flat" animated={false} className="shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-accent text-[11px] font-medium tracking-[0.16em]">
                    PROFILE
                  </p>
                  <h2
                    id={titleId}
                    className="text-text-primary text-[22px] font-medium mt-2"
                  >
                    个人资料
                  </h2>
                </div>
                <Button variant="pill" size="sm" onClick={onClose}>
                  关闭
                </Button>
              </div>

              <div className="mt-6" aria-live="polite" aria-busy={displayStatus === 'loading'}>
                {displayStatus === 'unauthenticated' && (
                  <p className="text-text-muted text-[14px] leading-relaxed">
                    请先登录后再查看个人资料。
                  </p>
                )}

                {displayStatus === 'loading' && (
                  <p className="text-text-muted text-[13px] font-medium tracking-[0.16em]">
                    LOADING PROFILE
                  </p>
                )}

                {displayStatus === 'error' && (
                  <p className="text-orange text-[13px] leading-relaxed">{error}</p>
                )}

                {displayStatus === 'ready' && profile && (
                  <ProfileForm profile={profile} />
                )}
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  if (typeof document === 'undefined') return null
  return createPortal(dialog, document.body)
}

function ProfileForm({ profile }) {
  const { updateProfile } = useAuth()
  const [nickname, setNickname] = useState(profile.nickname ?? '')
  const [gender, setGender] = useState(Number(profile.gender ?? 0))
  const [avatar, setAvatar] = useState(profile.avatar ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setNickname(profile.nickname ?? '')
    setGender(Number(profile.gender ?? 0))
    setAvatar(profile.avatar ?? '')
  }, [profile])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)

    try {
      await updateProfile({
        nickname: nickname.trim(),
        gender,
        avatar: avatar.trim(),
      })
      setSaved(true)
    } catch (saveError) {
      setError(saveError?.message || '更新用户资料失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="flex flex-col items-center text-center">
        <div className="relative size-[96px] rounded-full overflow-hidden border border-white/15 shadow-[0_0_48px_rgba(184,242,31,0.12)] bg-surface-elevated">
          {avatar ? (
            <img
              src={avatar}
              alt={nickname || '头像'}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-text-primary text-[28px] font-semibold">
              {(nickname || '?').slice(0, 1)}
            </span>
          )}
        </div>
      </div>

      <Input
        label="昵称"
        name="nickname"
        size="sm"
        value={nickname}
        onChange={(event) => setNickname(event.target.value)}
        placeholder="给你自己起个名字"
        required
      />

      <div>
        <p className="text-text-muted text-[12px] font-medium mb-2">性别</p>
        <div className="flex flex-wrap gap-2">
          {GENDER_OPTIONS.map((option) => {
            const selected = gender === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setGender(option.value)}
                className={`h-9 px-4 rounded-full text-[13px] font-medium border transition-colors duration-200 ${
                  selected
                    ? 'bg-accent text-text-on-light border-accent'
                    : 'bg-surface-elevated text-text-primary border-border hover:text-accent'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <Input
        label="头像 URL"
        name="avatar"
        size="sm"
        value={avatar}
        onChange={(event) => setAvatar(event.target.value)}
        placeholder="https://"
      />

      <p className="text-text-muted text-[12px]">
        加入 {formatJoinedAt(profile.created_at)}
      </p>

      {error && (
        <p className="text-orange text-[13px] leading-relaxed">{error}</p>
      )}
      {saved && !error && (
        <p className="text-accent text-[13px] leading-relaxed">已保存</p>
      )}

      <Button
        type="submit"
        variant="primary"
        size="sm"
        fullWidth
        disabled={saving}
      >
        {saving ? '保存中…' : '保存资料'}
      </Button>
    </form>
  )
}

function formatJoinedAt(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
