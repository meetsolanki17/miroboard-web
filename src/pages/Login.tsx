import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initPush } from '../services/push'
import { Capacitor } from '@capacitor/core'
import { IonSpinner } from '@ionic/react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const auth = useAuth()
  const nav = useNavigate()

  const submit = async () => {
    if (loading) return // prevent double submit
    setError('')
    setLoading(true)
    try {
      if (Capacitor.getPlatform() === 'android') {
        await initPush()
      }
      const fcmToken = localStorage.getItem('fcmToken')
      const ok = await auth.login(email, password, fcmToken || '')
      if (ok) {
        nav('/chats')
      } else {
        setError('Invalid email or password.')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-900'>
      <div className='w-80 bg-white rounded-2xl p-6 shadow-md'>
        <div className='text-center mb-6'>
          <h1 className='text-2xl font-bold'>Miroboard</h1>
        </div>
        <input
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder='Email'
          className='w-full p-2 rounded border mb-3'
        />
        <input
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder='Password'
          type='password'
          className='w-full p-2 rounded border mb-4'
        />

        {error && (
          <div className='text-red-600 text-sm mb-3'>{error}</div>
        )}

        <button
          onClick={submit}
          disabled={loading}
          className={`w-full py-2 rounded text-white flex items-center justify-center ${
            loading ? 'bg-gray-700' : 'bg-black'
          }`}
        >
          {loading ? 
          <>
            <IonSpinner name='crescent' /> Login 
          </>
          : 'Login'}
        </button>
      </div>
    </div>
  )
}
