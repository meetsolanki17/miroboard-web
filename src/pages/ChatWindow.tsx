import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { connectSocket, getSocket } from '../services/socket'
import { IonIcon } from '@ionic/react'
import { arrowBack } from 'ionicons/icons'
import { Keyboard } from '@capacitor/keyboard'
import { Capacitor } from '@capacitor/core'

export default function ChatWindow() {
  const { id } = useParams<{ id: string }>()
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [messages, setMessages] = useState<any[]>([])
  const [text, setText] = useState('')
  const [otherUser, setOtherUser] = useState<any>(location.state?.user || null)
  const loggedInUsername = auth.user?.username || auth.user?.name || 'User'
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages]);
  
  useEffect(() => {
    if (Capacitor.getPlatform() === 'android') {
      Keyboard.show()
    }
  }, [])

  useEffect(() => {
    if (auth.token) {
      const socket = connectSocket(auth.token)
      socket.connect()
      socket.emit('join', { conversationWith: id })

      socket.on('chat:receive', (msg: any) => {
        console.log("Message received", msg)
        setMessages(prev => [...prev, msg])
      })
      return () => {
        socket.off('chat:receive')
      }
    }
  }, [auth.token, id])

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${id}`, { headers: { Authorization: `Bearer ${auth.token}` } })
        setMessages(res.data.data || res.data)
      } catch (err) { console.error(err) }
    }
    fetchMessages()

    if (!otherUser) {
      const fetchUser = async () => {
        try {
          const res = await api.get(`/users/${id}`, { headers: { Authorization: `Bearer ${auth.token}` } })
          setOtherUser(res.data.data || res.data)
        } catch (err) {
          console.error(err)
        }
      }
      fetchUser()
    }
  }, [id, auth.token, otherUser])

  const send = async () => {
    if (!text.trim()) return
    try {
      const socket = getSocket()
      const msg = { body: text, sender: auth.user?.id || auth.user?._id, receiver: id, createdAt: new Date() }
      setMessages(prev => [...prev, msg])
      socket?.emit('chat:send', { toUserId: id, body: text, senderName: loggedInUsername }, (ack: any) => {
        // handle ack
      })
      setText('')
      inputRef.current?.focus()
    } catch (err) { console.error(err) }
  }

  return (
    <div className='h-screen flex flex-col bg-gray-900 text-white'>
      <header className='flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700'>
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className='mr-6'>
            <IonIcon icon={arrowBack} className='w-8 h-6 mt-3'/>
          </button>
          <h1 className='text-xl font-bold'>{otherUser?.name || otherUser?.username || 'Chat'}</h1>
        </div>
      </header>
      <div className='flex-1 p-4 overflow-y-auto'>
        {messages.map((m, i) => {
          const isSender = m.from === (auth.user?.id || auth.user?._id) || m.sender === (auth.user?.id || auth.user?._id);
          return (
            <div key={i} className={`w-full flex mb-3 ${isSender ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-sm p-3 rounded-2xl ${isSender ? 'bg-[#041275] text-white' : 'bg-gray-700 text-white'}`}>
                {m.body || m.text}
                <div className='text-xs text-gray-400 mt-1'>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>
      <div className='p-3 border-t border-gray-700 flex items-center bg-gray-800 '>
        <input ref={inputRef} value={text} onKeyDown={(e) => e.key === 'Enter' ? send() : null} onChange={e => setText(e.target.value)} placeholder='Type a message...' className='flex-1 p-2 rounded bg-gray-700 border-gray-600 text-white mr-2' />
        <button onClick={send} className='px-4 py-2 bg-blue-600 text-white rounded'>Moklo</button>
      </div>
    </div>
  )
}