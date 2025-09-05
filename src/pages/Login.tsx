import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const auth = useAuth()
  const nav = useNavigate()

  const submit = async () => {
    const ok = await auth.login(email, password)
    if (ok) nav('/chats')
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-900'>
      <div className='w-80 bg-white rounded-2xl p-6 shadow-md'>
        <div className='text-center mb-6'>
          <h1 className='text-2xl font-bold'>ChatLux</h1>
        </div>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' className='w-full p-2 rounded border mb-3'/>
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder='Password' type='password' className='w-full p-2 rounded border mb-4'/>
        <button onClick={submit} className='w-full py-2 bg-black text-white rounded'>Login</button>
      </div>
    </div>
  )
}
