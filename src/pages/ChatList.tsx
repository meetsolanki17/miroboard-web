import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { IonIcon } from '@ionic/react';
import { logOutOutline, chatbubbleEllipsesOutline } from 'ionicons/icons';
import defaultUser from '/img/user_placeholder.png';

const ChatList: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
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

  const styles: { [key: string]: React.CSSProperties } = {
    container: {
      backgroundColor: '#F5F5F5',
      fontFamily: 'Inter, sans-serif',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px',
      backgroundColor: '#FFFFFF',
    },
    headerTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#000000',
    },
    headerIcons: {
      display: 'flex',
      alignItems: 'center',
    },
    icon: {
      fontSize: '24px',
      color: '#000000',
      marginLeft: '20px',
      cursor: 'pointer',
    },
    searchInput: {
      width: 'calc(100% - 40px)',
      margin: '20px 20px',
      padding: '10px 15px',
      fontSize: '16px',
      borderRadius: '12px',
      border: '1px solid #DDD',
      outline: 'none',
    },
    chatList: {
      padding: '0 20px 20px',
      flex: 1,
      overflowY: 'auto',
    },
    chatItem: {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      padding: '15px',
      marginBottom: '15px',
      cursor: 'pointer',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    },
    avatar: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      marginRight: '15px',
      objectFit: 'cover',
    },
    chatDetails: {
      flex: 1,
    },
    chatName: {
      fontSize: '16px',
      fontWeight: 'bold',
      color: '#000000',
      marginBottom: '5px',
    },
    chatPreview: {
      fontSize: '14px',
      color: '#9E9E9E',
    },
    fabContainer: {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
    },
    fab: {
      backgroundColor: '#007AFF',
      color: 'white',
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      border: 'none',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      boxShadow: '0 4px 12px rgba(0, 122, 255, 0.3)',
      cursor: 'pointer',
    },
    fabIcon: {
      fontSize: '30px',
    },
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Blink</h1>
        <div style={styles.headerIcons}>
          <IonIcon icon={logOutOutline} style={styles.icon} onClick={handleLogout} />
        </div>
      </header>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.searchInput}
      />

      <div style={styles.chatList}>
        {filteredList.map((u) => (
          <div
            key={u.id || u._id}
            onClick={() => openChat(u)}
            style={styles.chatItem}
          >
            <img src={u.avatar || defaultUser} alt={u.username || u.name} style={styles.avatar} />
            <div style={styles.chatDetails}>
              <p style={styles.chatName}>{u.username || u.name}</p>
              <p style={styles.chatPreview}>Hey, are we still on for lunch tomorrow?</p>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.fabContainer}>
        <button style={styles.fab}>
          <IonIcon icon={chatbubbleEllipsesOutline} style={styles.fabIcon} />
        </button>
      </div>
    </div>
  );
};

export default ChatList;
