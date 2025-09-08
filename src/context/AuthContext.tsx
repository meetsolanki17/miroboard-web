import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../api/api'

type AuthCtx = {
  user: any | null
  token: string | null
  login: (email: string, password: string, fcmToken: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthCtx | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const localUser = localStorage.getItem('user');
  console.log("Local user from storage", localUser);
  const [user, setUser] = useState<any | null>(localUser ? JSON.parse(localUser) : null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  const login = async (email: string, password: string, fcmToken: string) => {
    try {
      const res = await api.post('/auth/login', { email, password, fcmToken })
      const data = res.data;
      setUser(data.data.user)
      localStorage.setItem('user', JSON.stringify(data.data.user));
      setToken(data.data.token)
      return true
    } catch {
      return false
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('user')
  }

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
