import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ChatList from './pages/ChatList'
import ChatWindow from './pages/ChatWindow'
import { AuthProvider } from './context/AuthContext'
import { initPush } from './services/push'
import { Capacitor } from '@capacitor/core'

export default function App() {
  useEffect(() => {
    if (Capacitor.getPlatform() === 'android') {
      initPush();
    }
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
