import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { IonIcon, IonPage } from '@ionic/react';
import { logOutOutline, chatbubbleEllipsesOutline, menuOutline } from 'ionicons/icons';
import defaultUser from '/img/user_placeholder.png';
import styles from './ChatList.module.css';
import logo from '/img/app_logo.png'

const ChatList: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const nav = useNavigate();
  const auth = useAuth();

useEffect(() => {
  const fetchUsers = async () => {
    try {
      // Check if cached list exists
      const cached = localStorage.getItem('chatList');
      if (cached) {
        setList(JSON.parse(cached));
      }

      // Fetch from API
      const res = await api.get('/users', {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      const users = res.data.data || res.data;

      // Update state and localStorage
      setList(users);
      localStorage.setItem('chatList', JSON.stringify(users));
    } catch (err) {
      console.error(err);
    }
  };

  fetchUsers();
}, [auth.token]);

  const handleLogout = async () => {
    await auth.logout();
    nav('/login');
  };

  const openChat = (user: any) => {
    nav('/chat', { state: { user } });
  };

  const filteredList = list.filter((user) => {
    const username = user.username || user.name || '';
    return username.toLowerCase().includes(search.toLowerCase());
  });

  const handleMenu = () => {
    console.log('Menu');
  };

  return (
    <IonPage className={styles.container}>
      <header className={styles.header}>
        {/* <IonIcon icon={menuOutline} className={styles.icon} onClick={handleMenu} /> */}
        <div className={styles.logoContainer}>
          <img src={logo} alt="Logo" className={styles.logo} />
          <h1 className={styles.headerTitle}>Blink</h1>
        </div>
        <div className={styles.headerIcons}>
          <IonIcon icon={logOutOutline} className={styles.icon} onClick={handleLogout} />
        </div>
      </header>

      {/* Search Input */}
      <input
        type="text"
        className={styles.searchInput}
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className={styles.chatList}>
        {filteredList.map((u) => (
          <div
            key={u.id || u._id}
            onClick={() => openChat(u)}
              className={styles.chatItem}
          >
            <img src={u.avatar || defaultUser} alt={u.username || u.name} className={styles.avatar} />
            <div className={styles.chatDetails}>
              <p className={styles.chatName}>{u.username || u.name}</p>
              <p className={styles.chatPreview}>
                {u.lastMessage
                  ? `${u.lastMessage.text.slice(0, 30)}${u.lastMessage.text.length > 30 ? '...' : ''}`
                  : 'No messages yet'}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.fabContainer}>
        <button className={styles.fab}>
          <IonIcon icon={chatbubbleEllipsesOutline} className={styles.fabIcon} />
        </button>
      </div>
    </IonPage>
  );
};

export default ChatList;
