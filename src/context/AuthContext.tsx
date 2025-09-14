import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../api/api'
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth'
import { Capacitor } from '@capacitor/core'

type AuthCtx = {
  user: any | null
  token: string | null
  login: (email: string, password: string, fcmToken: string) => Promise<boolean>
  googleLogin: (idToken: string, fcmToken: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthCtx | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const localUser = localStorage.getItem('user');
  // console.log("Local user from storage", localUser);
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

  const googleLogin = async (idToken: string, fcmToken: string) => {
    try {
      const res = await api.post('/auth/google', { idToken, fcmToken })
      const data = res.data;
      setUser(data.data.user)
      localStorage.setItem('user', JSON.stringify(data.data.user));
      setToken(data.data.token)
      return true
    } catch {
      return false
    }
  }

const logout = async () => {
  try {
    if (Capacitor.isNativePlatform()) {
      await GoogleAuth.signOut();
      console.log("Login out")
    }
  } catch (err) {
    console.warn('Google sign out failed:', err);
  }

  // clear app state
  setUser(null);
  setToken(null);
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('chatList');
};

  return <AuthContext.Provider value={{ user, token, login, googleLogin, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
