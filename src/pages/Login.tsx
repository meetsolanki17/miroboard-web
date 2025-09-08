import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initPush } from '../services/push'
import { Capacitor } from '@capacitor/core'
import { IonSpinner } from '@ionic/react'
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const auth = useAuth()
  const nav = useNavigate()

  const submit = async () => {
    if (loading || googleLoading) return // prevent double submit
    setError('')
    setLoading(true)
    try {
    if (Capacitor.isNativePlatform() && GoogleAuth) {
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

  async function handleGoogleLogin() {
    if (loading || googleLoading) return;
    setError('')
    setGoogleLoading(true)
    try {
      const googleUser = await GoogleAuth.signIn();
      const idToken = googleUser.authentication.idToken;
      console.log("Id token is generate : ", idToken)
      if (Capacitor.getPlatform() === 'android') {
        await initPush()
      }
      const fcmToken = localStorage.getItem('fcmToken')
      const ok = await auth.googleLogin(idToken, fcmToken || '');
      if (ok) {
        nav('/chats');
      } else {
        setError('Google login failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during Google login.');
    } finally {
      setGoogleLoading(false);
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
          disabled={loading || googleLoading}
          className={`w-full py-2 rounded text-white flex items-center justify-center ${
            (loading || googleLoading) ? 'bg-gray-700' : 'bg-black'
          }`}
        >
          {loading ? 
          <>
            <IonSpinner name='crescent' />&nbsp;Logging in...
          </>
          : 'Login'}
        </button>
        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="flex-shrink mx-4 text-gray-400">or</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        <button
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className={`w-full py-2 rounded text-white flex items-center justify-center bg-red-600 hover:bg-red-700 ${ (loading || googleLoading) ? 'opacity-50' : ''}`}
        >
          {googleLoading ? 
          <>
            <IonSpinner name='crescent' />&nbsp;Signing in...
          </>
          : 'Sign in with Google'}
        </button>
      </div>
    </div>
  )
}
