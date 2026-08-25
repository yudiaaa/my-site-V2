import { supabase } from '@/lib/supabase'

export async function invokeHelloWorld() {
  if (!supabase) {
    throw new Error('Supabase is not configured')
  }

  const { data, error } = await supabase.functions.invoke('hello-world')
  if (error) throw error
  return data
}

export function formatHelloWorldResult(data) {
  if (data == null) return 'hello-world 无返回内容'
  if (typeof data === 'string') return data
  if (data.message) return data.message
  if (data.error?.message) return data.error.message
  return JSON.stringify(data)
}

async function invokeProfilesFunction(method, body) {
  if (!supabase) {
    throw new Error('Supabase is not configured')
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session?.access_token) {
    throw new Error('请先登录')
  }

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  }
  if (body !== undefined) {
    options.body = body
  }

  const { data, error } = await supabase.functions.invoke('profiles', options)
  if (error) throw error
  if (data?.error?.message) throw new Error(data.error.message)

  const profile = data?.profile
  if (!profile?.user_id) {
    throw new Error('未返回用户资料')
  }

  return {
    profile,
    created: Boolean(data.created),
    updated: Boolean(data.updated),
  }
}

/** GET：查询当前登录用户资料；不存在时由云函数创建默认资料 */
export async function invokeProfiles() {
  return invokeProfilesFunction('GET')
}

/** PUT：更新当前登录用户资料，可传 nickname / gender / avatar */
export async function invokeUpdateProfile(patch) {
  return invokeProfilesFunction('PUT', patch ?? {})
}

function normalizeComment(comment) {
  const profile = comment?.author || comment?.profile || {}
  const nickname =
    (typeof profile.nickname === 'string' && profile.nickname.trim()) ||
    (typeof comment?.nickname === 'string' && comment.nickname.trim()) ||
    'yudia朋友'

  return {
    ...comment,
    nickname,
    avatar: profile.avatar || comment?.avatar || null,
    author: {
      user_id: profile.user_id || comment?.user_id || null,
      nickname,
      avatar: profile.avatar || comment?.avatar || null,
    },
  }
}

async function invokeCommentsFunction(method, body, { requireSession = true } = {}) {
  if (!supabase) {
    throw new Error('Supabase is not configured')
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (requireSession && !session?.access_token) {
    throw new Error('请先登录')
  }

  const options = {
    method,
    headers: {},
  }
  if (session?.access_token) {
    options.headers.Authorization = `Bearer ${session.access_token}`
  }
  if (body !== undefined) {
    options.body = body
  }

  const { data, error } = await supabase.functions.invoke('comments', options)
  if (error) throw error
  if (data?.error?.message) throw new Error(data.error.message)
  return data
}

/** GET：查询可见留言列表，游客也可调用 */
export async function invokeComments() {
  const data = await invokeCommentsFunction('GET', undefined, { requireSession: false })
  return {
    comments: Array.isArray(data?.comments) ? data.comments.map(normalizeComment) : [],
  }
}

/** POST：发表留言 */
export async function invokeCreateComment(content) {
  const data = await invokeCommentsFunction('POST', { content })
  if (!data?.comment?.id) {
    throw new Error('未返回留言')
  }
  return {
    comment: normalizeComment(data.comment),
    created: Boolean(data.created),
  }
}

/** DELETE：删除自己的留言（软删除） */
export async function invokeDeleteComment(id) {
  const data = await invokeCommentsFunction('DELETE', { id })
  if (!data?.comment?.id) {
    throw new Error('未返回留言')
  }
  return {
    comment: data.comment,
    deleted: Boolean(data.deleted),
  }
}
