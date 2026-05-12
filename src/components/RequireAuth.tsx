import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type AuthState = 'loading' | 'authed' | 'anon'

export default function RequireAuth({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>('loading')

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setState(data.session ? 'authed' : 'anon')
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setState(session ? 'authed' : 'anon')
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (state === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    )
  }

  if (state === 'anon') return <Navigate to="/login" replace />

  return <>{children}</>
}
