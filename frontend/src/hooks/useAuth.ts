import { useCallback, useEffect, useState } from 'react'
import { checkAuth, login as apiLogin, logout as apiLogout } from '../api/client'

export function useAuth() {
  const [isAuthed, setIsAuthed] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAuth()
      .then(setIsAuthed)
      .finally(() => setChecking(false))
  }, [])

  const login = useCallback(async (password: string) => {
    await apiLogin(password)
    setIsAuthed(true)
  }, [])

  const logout = useCallback(() => {
    apiLogout()
    setIsAuthed(false)
  }, [])

  return { isAuthed, checking, login, logout }
}
