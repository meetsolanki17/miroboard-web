import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ChatList from './pages/ChatList'
import ChatWindow from './pages/ChatWindow'
import { AuthProvider } from './context/AuthContext'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/chats' element={<ChatList />} />
        <Route path='/chat/:id' element={<ChatWindow />} />
        <Route path='*' element={<Navigate to='/' />} />
      </Routes>
    </AuthProvider>
  )
}
