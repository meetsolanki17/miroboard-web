import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { connectSocket, getSocket } from '../services/socket';
import { IonIcon } from '@ionic/react';
import { arrowBack, send as sendIcon } from 'ionicons/icons';
import { Keyboard } from '@capacitor/keyboard';
import { Capacitor } from '@capacitor/core';
import defaultUser from '/img/user_placeholder.png';

const ChatWindow: React.FC = () => {
  const location = useLocation();
  const nav = useNavigate();
  const { user } = location.state || {};

  if (!user) {
    nav('/');
    return null;
  }

  const id = user.id || user._id;
  const auth = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const loggedInUsername = auth.user?.username || auth.user?.name || 'User';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // useEffect(() => {
  //   if (Capacitor.getPlatform() === 'android') {
  //     Keyboard.show();
  //   }
  // }, []);

  const getCachedMessages = (userId: string) => {
    const cached = localStorage.getItem(`chat_messages_${userId}`);
    return cached ? JSON.parse(cached) : [];
  };

  // Helper to update localStorage
  const updateCachedMessages = (userId: string, msgs: any[]) => {
    localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(msgs));
  };

  useEffect(() => {
    // Load cached messages first
    setMessages(getCachedMessages(id));

    // Fetch from API and merge with cache
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${id}`, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        const fetched = res.data.data || res.data;

        // Merge fetched messages with cached, avoid duplicates by ID or timestamp
        const cached = getCachedMessages(id);
        const merged = [...cached, ...fetched.filter((f:any) => !cached.some((c:any) => c.id === f.id || c.createdAt === f.createdAt))];

        setMessages(fetched);
        updateCachedMessages(id, merged);
      } catch (err) {
        console.error(err);
      }
    };

    fetchMessages();
  }, [id, auth.token]);

  useEffect(() => {
    if (!auth.token) return;
    const socket = connectSocket(auth.token);
    socket.connect();
    socket.emit('join', { conversationWith: id });

    socket.on('chat:receive', (msg: any) => {
      setMessages(prev => {
        const updated = [...prev, msg];
        updateCachedMessages(id, updated);
        return updated;
      });
    });

    return () => {
      socket.off('chat:receive');
    };
  }, [auth.token, id]);

  const sendMessage = () => {
    if (!text.trim()) return;
    const socket = getSocket();
    if (!socket || !socket.connected) return;

    const msg = {
      body: text,
      sender: auth.user?.id || auth.user?._id,
      receiver: id,
      createdAt: new Date(),
    };

    setMessages(prev => {
      const updated = [...prev, msg];
      updateCachedMessages(id, updated);
      return updated;
    });

    socket.emit('chat:send', {
      toUserId: id,
      body: text,
      senderName: loggedInUsername,
    });

    setText('');
    inputRef.current?.focus();
  };

  // ✅ Strongly type styles
  const styles: { [key: string]: React.CSSProperties } = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      backgroundColor: 'var(--background-color)',
      fontFamily: 'var(--font-family)',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      padding: '20px',
      backgroundColor: 'var(--secondary-color)',
      borderBottom: '1px solid var(--input-border-color)',
    },
    backIcon: {
      fontSize: '24px',
      cursor: 'pointer',
      marginRight: '15px',
    },
    avatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      marginRight: '15px',
      objectFit: 'cover',
    },
    headerTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: 'var(--text-color)',
    },
    messageContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '20px',
    },
    messageWrapper: {
      display: 'flex',
      marginBottom: '15px',
    },
    messageBubble: {
      maxWidth: '70%',
      padding: '10px 15px',
      borderRadius: '20px',
    },
    sentBubble: {
      backgroundColor: 'var(--primary-color)',
      color: 'var(--secondary-color)',
      borderBottomRightRadius: '5px',
    },
    receivedBubble: {
      backgroundColor: 'var(--secondary-color)',
      color: 'var(--text-color)',
      borderBottomLeftRadius: '5px',
    },
    messageText: {
      margin: 0,
      fontSize: '16px',
    },
    messageTime: {
      margin: '5px 0 0 0',
      fontSize: '12px',
      textAlign: 'right',
      opacity: 0.7,
    },
    inputContainer: {
      display: 'flex',
      alignItems: 'center',
      padding: '10px 20px',
      borderTop: '1px solid var(--input-border-color)',
      backgroundColor: 'var(--secondary-color)',
    },
    input: {
      flex: 1,
      border: 'none',
      padding: '12px',
      borderRadius: 'var(--border-radius)',
      backgroundColor: 'var(--input-background)',
      color: 'var(--text-color)',
      marginRight: '10px',
    },
    sendButton: {
      background: 'var(--primary-color)',
      border: 'none',
      borderRadius: '50%',
      width: '44px',
      height: '44px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
    },
    sendIcon: {
      color: 'var(--secondary-color)',
      fontSize: '22px',
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <IonIcon icon={arrowBack} style={styles.backIcon} onClick={() => nav('/')} />
        <img src={user.avatar || defaultUser} alt={user.username || user.name} style={styles.avatar} />
        <h1 style={styles.headerTitle}>{user?.name || user?.username || 'Chat'}</h1>
      </header>

      <div style={styles.messageContainer} className='hide-scrollbar'>
        {messages.map((m, i) => {
          const isSender =
            m.from === (auth.user?.id || auth.user?._id) ||
            m.sender === (auth.user?.id || auth.user?._id);
          return (
            <div
              key={i}
              style={{
                ...styles.messageWrapper,
                justifyContent: isSender ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={
                  isSender
                    ? { ...styles.messageBubble, ...styles.sentBubble }
                    : { ...styles.messageBubble, ...styles.receivedBubble }
                }
              >
                <p style={styles.messageText}>{m.body || m.text}</p>
                <p style={styles.messageTime}>
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputContainer}>
        <input
          ref={inputRef}
          value={text}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'Return') {
              e.preventDefault();
              sendMessage();
            }
          }}
          onChange={e => setText(e.target.value)}
          placeholder='Type a message...'
          style={styles.input}
          className='no-outline'
        />
        <button onClick={sendMessage} style={styles.sendButton}>
          <IonIcon icon={sendIcon} style={styles.sendIcon}/>
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
