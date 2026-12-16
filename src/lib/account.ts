import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import { supabase } from './supabase'
import type { AppRole } from './types'

/** Roles of the signed-in user (from user_roles). */
export function useRoles() {
  const { session } = useAuth()
  const [roles, setRoles] = useState<AppRole[] | null>(null)
  useEffect(() => {
    if (!supabase || !session) return
    supabase.from('user_roles').select('role').eq('user_id', session.user.id)
      .then(({ data }) => setRoles((data ?? []).map((r) => r.role as AppRole)))
  }, [session])
  return session ? roles : []
}

export const isStaffRole = (roles: AppRole[] | null) => !!roles?.some((r) => r === 'admin' || r === 'content_manager')

export async function callFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('Supabase is not connected.')
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (error) {
    let msg = error.message
    try {
      const ctx = (error as { context?: Response }).context
      const parsed = ctx ? await ctx.json() : null
      if (parsed?.error) msg = parsed.error
    } catch {
      // keep the original message
    }
    throw new Error(msg)
  }
  return data as T
}

export const money = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
