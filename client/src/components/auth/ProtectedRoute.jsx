import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { apiRequest, TOKEN_KEY, clearSession } from '../../auth'

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking')
  const location = useLocation()

  useEffect(() => {
    let active = true
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setStatus('signed-out')
      return () => { active = false }
    }
    apiRequest('/auth/me', { token })
      .then(() => active && setStatus('signed-in'))
      .catch(() => {
        clearSession()
        if (active) setStatus('signed-out')
      })
    return () => { active = false }
  }, [])

  if (status === 'checking') return <div className="route-loading">Checking your session…</div>
  if (status === 'signed-out') return <Navigate to="/" replace state={{ from: location }} />
  return children
}
