import React, { useEffect, useState, useRef } from 'react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { connectSocket, getSocket } from '../../services/socket';
import { IonIcon, IonPage } from '@ionic/react';
import { arrowBack, send as sendIcon } from 'ionicons/icons';
import defaultUser from '/img/user_placeholder.png';
import styles from './ChatWindow.module.css';
import { useLocation, useNavigate } from 'react-router-dom';

interface ChatWindowProps {
  onClose?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = () => {
  const location = useLocation();
  const nav = useNavigate();
  const user = location.state?.user;
  if (!user) {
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


  useEffect(() => {
    // Fetch from API and merge with cache
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${id}`, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        const fetched = res.data.data || res.data;


        setMessages(fetched);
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


  return (
    <IonPage className={styles.container}>
      <header className={styles.header}>
        <IonIcon icon={arrowBack} className={styles.backIcon} onClick={() => nav('/chats')} />
        <img src={user.avatar || defaultUser} alt={user.username || user.name} className={styles.avatar} />
        <h1 className={styles.headerTitle}>{user?.name || user?.username || 'Chat'}</h1>
      </header>

      <div className={styles.messageContainer + ' hide-scrollbar'}>
        {messages.map((m, i) => {
          const isSender =
            m.from === (auth.user?.id || auth.user?._id) ||
            m.sender === (auth.user?.id || auth.user?._id);
          return (
            <div
              key={i}
              className={styles.messageWrapper}
              style={{
                justifyContent: isSender ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                className={`${styles.messageBubble} ${isSender ? styles.sentBubble : styles.receivedBubble}`}
              >
                <p className={styles.messageText}>{m.body || m.text}</p>
                <p className={styles.messageTime}>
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

      <div className={styles.inputContainer}>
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
          className={styles.input + ' no-outline'}
        />
        <button onClick={sendMessage} className={styles.sendButton}>
          <IonIcon icon={sendIcon} className={styles.sendIcon}/>
        </button>
      </div>
    </IonPage>
  );
};

export default ChatWindow;
