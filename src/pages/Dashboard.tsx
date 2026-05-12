import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Users } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [userCount, setUserCount] = useState<number | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      const { data: userData, error: userErr } = await supabase.auth.getUser()
      if (!active) return
      if (userErr) {
        setLoadError(userErr.message)
        setLoading(false)
        return
      }
      setUser(userData.user)

      const { count, error: countErr } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })

      if (!active) return
      if (countErr) {
        setLoadError(countErr.message)
      } else {
        setUserCount(count ?? 0)
      }
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">HostDaddy</h1>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <section className="rounded-xl bg-white border border-slate-200 p-6">
          <h2 className="text-sm font-medium text-slate-500 mb-3">Signed in as</h2>
          {loading ? (
            <p className="text-slate-500 text-sm">Loading…</p>
          ) : user ? (
            <dl className="space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="text-slate-500 w-20">Email</dt>
                <dd className="text-slate-900">{user.email}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-slate-500 w-20">User ID</dt>
                <dd className="text-slate-900 font-mono text-xs">{user.id}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-slate-500 text-sm">No user.</p>
          )}
        </section>

        <section className="rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Users className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-medium text-slate-500">public.users row count</h2>
          </div>
          {loading ? (
            <p className="text-slate-500 text-sm">Loading…</p>
          ) : loadError ? (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {loadError}
            </div>
          ) : (
            <p className="text-3xl font-semibold text-slate-900">{userCount}</p>
          )}
        </section>
      </main>
    </div>
  )
}
