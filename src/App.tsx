import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login/Login'
import ChatList from './pages/ChatList/ChatList'
import Profile from './pages/Profile'
import { AuthProvider } from './context/AuthContext'
import { initPush } from './services/push'
import { Capacitor } from '@capacitor/core'
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth'
import PrivateRoute from './PrivateRoute'
import ChatWindow from './pages/ChatWindow/ChatWindow'

export default function App() {
  useEffect(() => {
    if (Capacitor.getPlatform() === 'android') {
      initPush();
      GoogleAuth.initialize({
        // clientId: import.meta.env.VITE_FIREBASE_GOOGLE_WEB_CLIENT_ID,
        clientId: "409785011512-u5mlb2vqb279mho8phmq91i1vefb20r7.apps.googleusercontent.com",
        scopes: ["profile", "email"],
        grantOfflineAccess: true,
      });
    }
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path='/' element={<Navigate to='/chats' replace />} />
        <Route path='/login' element={<Login />} />
        <Route path='/chats' element={<PrivateRoute><ChatList /></PrivateRoute>} />
        <Route path='/chat' element={<PrivateRoute><ChatWindow  /></PrivateRoute>} />
        <Route path='/profile' element={<PrivateRoute><Profile /></PrivateRoute>} />

        <Route path='*' element={<Navigate to='/chats' replace />} />
      </Routes>
    </AuthProvider>
  )
}
