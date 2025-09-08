import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { IonIcon } from '@ionic/react';
import { logOutOutline } from 'ionicons/icons';

export default function ChatList() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const nav = useNavigate();
  const auth = useAuth();

  const loggedInUsername = auth.user?.username || auth.user?.name || 'User';

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/users', {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        setList(res.data.data || res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, [auth.token]);

  const handleLogout = async() => {
    await auth.logout();
    nav('/login');
  };

  const filteredList = list.filter((user) => {
    const username = user.username || user.name || '';
    return username.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className='min-h-screen p-4 bg-gray-900'>
      <header className="flex items-center justify-between mb-6 text-white">
        <div>
          <h1 className="text-2xl font-semibold text-white">Hello, {loggedInUsername}!</h1>
          <p className="text-gray-400">Start chatting with someone</p>
        </div>
        <button onClick={handleLogout} className='p-2 rounded-full hover:bg-gray-700'>
          <IonIcon icon={logOutOutline} className='w-6 h-5'/>
        </button>
      </header>
      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-2 mb-4 rounded bg-gray-800 text-white"
      />
      {filteredList.map((u) => (
        <div
          key={u.id || u._id} onClick={() => nav(`/chat/${u.id || u._id}`, { state: { user: u } })} className='bg-gray-800 my-2 p-4 rounded-xl hover:bg-gray-700 transition-colors cursor-pointer flex items-center'>
          <div className='flex-1 min-w-0'>
            <div className='font-semibold text-white truncate'>{u.username || u.name}</div>
            <div className='text-sm text-gray-500 truncate'>Tap to open chat</div>
          </div>
        </div>
      ))}
    </div>
  );
}
