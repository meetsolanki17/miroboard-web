import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ChatList from './pages/ChatList'
import ChatWindow from './pages/ChatWindow'
import { AuthProvider } from './context/AuthContext'
import { initPush } from './services/push'
import { Capacitor } from '@capacitor/core'
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth'

export default function App() {
  useEffect(() => {
    if (Capacitor.getPlatform() === 'android') {
      initPush();
    }
  }, []);

  useEffect(() => {
    GoogleAuth.initialize({
      // clientId: import.meta.env.VITE_FIREBASE_GOOGLE_WEB_CLIENT_ID,
      clientId: "409785011512-u5mlb2vqb279mho8phmq91i1vefb20r7.apps.googleusercontent.com",
      scopes: ["profile", "email"],
      grantOfflineAccess: true,
    });
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path='/' element={<Navigate to='/chats' replace />} />
        <Route path='/login' element={<Login />} />
        <Route path='/chats' element={<ChatList />} />
        <Route path='/chat/:id' element={<ChatWindow />} />
        <Route path='*' element={<Navigate to='/chats' replace />} />
      </Routes>
    </AuthProvider>
  )
}
