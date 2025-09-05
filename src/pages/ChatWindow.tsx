import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { connectSocket, getSocket } from '../services/socket'

export default function ChatWindow(){
  const { id } = useParams()
  const auth = useAuth()
  const [messages, setMessages] = useState<any[]>([])
  const [text, setText] = useState('')

  useEffect(()=>{
    if(auth.token){
      const socket = connectSocket(auth.token)
      socket.connect()
      socket.emit('join', { conversationWith: id })
      socket.on('chat:receive', (msg:any)=>{
        console.log("Message received", msg)
        console.log("sender id", auth.user?.id || auth.user?._id)
        console.log(msg.sender === (auth.user?.id||auth.user?._id))
        setMessages(prev=>[...prev, msg])
      })
      return ()=>{
        socket.off('chat:receive')
      }
    }
  },[auth.token,id])

  useEffect(()=>{
    const fetch = async ()=>{
      try{
        const res = await api.get(`/messages/${id}`, { headers: { Authorization: `Bearer ${auth.token}` } })
        setMessages(res.data.data || res.data)
      }catch(err){ console.error(err) }
    }
    fetch()
  },[id,auth.token])

  const send = async ()=>{
    if(!text.trim()) return
    try{
      const socket = getSocket()
      // optimistic UI
      const msg = { body: text, sender: auth.user?.id || auth.user?._id, receiver: id, createdAt: new Date() }
      setMessages(prev=>[...prev, msg])
      socket?.emit('chat:send', { toUserId: id, body: text }, (ack:any)=>{
        // handle ack
      })
      setText('')
    }catch(err){ console.error(err) }
  }

  return (
    <div className='min-h-screen flex flex-col bg-gray-900'>
      <div className='flex-1 p-4 overflow-y-auto'>
        {messages.map((m,i)=>(
          <div key={i} className={`mb-3 max-w-sm p-3 rounded-2xl ${m.sender === (auth.user?.id||auth.user?._id) ? 'ml-auto bg-black text-white' : 'bg-gray-200 text-black'}`}>
            {m.body || m.text}
            <div className='text-xs text-gray-400 mt-2'>{new Date(m.createdAt).toLocaleTimeString()}</div>
          </div>
        ))}
      </div>
      <div className='p-3 border-t flex items-center'>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder='Type a message...' className='flex-1 p-2 rounded border mr-2'/>
        <button onClick={send} className='px-4 py-2 bg-black text-white rounded'>Send</button>
      </div>
    </div>
  )
}
