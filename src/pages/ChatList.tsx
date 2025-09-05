import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function ChatList() {
  const [list, setList] = useState<any[]>([])
  const nav = useNavigate()
  const auth = useAuth()

  useEffect(()=>{
    const fetch = async ()=>{
      try{
        const res = await api.get('/users', { headers: { Authorization: `Bearer ${auth.token}` } })
        setList(res.data.data || res.data)
      }catch(err){
        console.error(err)
      }
    }
    fetch()
  },[auth.token])

  return (
    <div className='min-h-screen p-4 bg-gray-900'>
      <h2 className='text-xl font-semibold mb-4'>Chats</h2>
      {list.map((u)=>(
        <div key={u.id || u._id} onClick={()=>nav(`/chat/${u.id || u._id}`)} className='bg-white p-4 rounded-xl mb-3 shadow cursor-pointer flex items-center'>
          <div className='flex-1'>
            <div className='font-semibold'>{u.username || u.name}</div>
            <div className='text-sm text-gray-500'>Tap to open chat</div>
          </div>
        </div>
      ))}
    </div>
  )
}
