import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquare } from 'lucide-react'
import { Button, Card, Input } from '@/design-system'
import { useAuth } from '@/auth/AuthProvider'
import { invokeComments, invokeCreateComment, invokeDeleteComment } from '@/network'

const spring = {
  type: 'spring',
  stiffness: 280,
  damping: 22,
  mass: 0.9,
}

export function GuestBoard() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed top-0 left-0 z-[100] pt-3 sm:pt-4 pl-4 sm:pl-6"
    >
      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label="留言板"
          aria-expanded={open}
          className={`flex size-[42px] items-center justify-center rounded-[var(--radius-pill)] border-0 backdrop-blur-md cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            open
              ? 'bg-accent text-text-on-light'
              : 'bg-surface/90 text-text-primary hover:bg-surface-elevated'
          }`}
        >
          <MessageSquare size={18} strokeWidth={1.8} />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              className="absolute top-full left-0 mt-2 w-[min(340px,calc(100vw-32px))]"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={spring}
            >
              <GuestBoardPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function GuestBoardPanel() {
  const { user, profile } = useAuth()
  const [comments, setComments] = useState([])
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    setError('')

    invokeComments()
      .then((data) => {
        if (cancelled) return
        setComments(data.comments)
        setStatus('ready')
      })
      .catch((requestError) => {
        if (cancelled) return
        setError(requestError?.message || '加载留言失败')
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    const nextContent = content.trim()
    if (!nextContent || submitting) return

    setSubmitting(true)
    setError('')

    try {
      const { comment } = await invokeCreateComment(nextContent)
      const withProfile = {
        ...comment,
        author: {
          user_id: comment.author?.user_id || user?.id,
          nickname: comment.author?.nickname || profile?.nickname || 'yudia朋友',
          avatar: comment.author?.avatar || profile?.avatar || null,
        },
      }
      setComments((current) => [withProfile, ...current])
      setContent('')
      setStatus('ready')
    } catch (requestError) {
      setError(requestError?.message || '发表留言失败')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    try {
      await invokeDeleteComment(id)
      setComments((current) => current.filter((item) => item.id !== id))
    } catch (requestError) {
      setError(requestError?.message || '删除留言失败')
    }
  }

  return (
    <Card
      variant="flat"
      animated={false}
      className="bg-surface/95 backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.32)]"
    >
      <div>
        <p className="text-accent text-[11px] font-medium tracking-[0.16em]">
          GUESTBOOK
        </p>
        <h2 className="text-text-primary text-[16px] font-medium mt-1">留言板</h2>
      </div>

      <div className="mt-4 max-h-[240px] overflow-y-auto pr-1 space-y-3" aria-live="polite">
        {status === 'loading' && (
          <p className="text-text-muted text-[12px] font-medium tracking-[0.14em]">
            LOADING
          </p>
        )}
        {status === 'ready' && comments.length === 0 && (
          <p className="text-text-muted text-[13px] leading-relaxed">
            {user ? '还没有留言，来做第一个吧。' : '还没有留言。'}
          </p>
        )}
        <AnimatePresence initial={false}>
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isOwner={user?.id === comment.user_id}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
      </div>

      {user ? (
        <form className="mt-4 space-y-2.5" onSubmit={handleSubmit}>
          <p className="text-text-muted text-[12px]">
            以 <span className="text-accent font-medium">{profile?.nickname || '加载中…'}</span> 留言
          </p>
          <Input
            name="comment"
            size="sm"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="写一句给雨蝶…"
            maxLength={2000}
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            fullWidth
            disabled={submitting || !content.trim()}
          >
            {submitting ? '发送中…' : '发送留言'}
          </Button>
        </form>
      ) : (
        <p className="text-text-muted text-[13px] leading-relaxed mt-4">
          登录后才能发布留言。
        </p>
      )}

      {error && (
        <p className="text-orange text-[12px] leading-relaxed mt-3">{error}</p>
      )}
    </Card>
  )
}

function CommentItem({ comment, isOwner, onDelete }) {
  const nickname =
    comment.author?.nickname || comment.profile?.nickname || comment.nickname || 'yudia朋友'
  const avatar = comment.author?.avatar || comment.profile?.avatar || comment.avatar

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="rounded-[var(--radius-inner)] bg-surface-elevated px-3 py-2.5 text-left"
    >
      <div className="flex items-start gap-2.5">
        <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-surface border border-white/10">
          {avatar ? (
            <img src={avatar} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-text-muted text-[11px]">
              {nickname.slice(0, 1)}
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-accent text-[13px] font-medium">{nickname}</p>
            <time className="shrink-0 text-text-muted text-[11px]">
              {formatCommentTime(comment.created_at)}
            </time>
          </div>
          <p className="text-text-muted text-[13px] leading-relaxed mt-1 whitespace-pre-wrap break-words">
            {comment.content}
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={() => onDelete(comment.id)}
              className="mt-1.5 bg-transparent border-0 p-0 text-text-muted text-[11px] hover:text-orange cursor-pointer"
            >
              删除
            </button>
          )}
        </div>
      </div>
    </motion.article>
  )
}

function formatCommentTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
