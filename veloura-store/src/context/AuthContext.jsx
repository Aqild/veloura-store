import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, TOKEN_KEY } from '../api'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return setReady(true)
    api('/auth/me').then(setCustomer).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setReady(true))
  }, [])

  const finish = useCallback(({ token, customer }) => { localStorage.setItem(TOKEN_KEY, token); setCustomer(customer); return customer }, [])
  const login = (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }).then(finish)
  const register = (form) => api('/auth/register', { method: 'POST', body: form }).then(finish)
  const logout = () => { localStorage.removeItem(TOKEN_KEY); setCustomer(null) }

  return <Ctx.Provider value={{ customer, ready, login, register, logout }}>{children}</Ctx.Provider>
}
