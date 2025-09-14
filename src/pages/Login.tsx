import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initPush } from '../services/push';
import { Capacitor } from '@capacitor/core';
import { IonSpinner } from '@ionic/react';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import logo from '/img/app_logo.png'

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const auth = useAuth();
  const nav = useNavigate();

  const handleLogin = async () => {
    if (loading || googleLoading) return;
    setError('');
    setLoading(true);
    try {
      if (Capacitor.isNativePlatform()) {
        await initPush();
      }
      const fcmToken = localStorage.getItem('fcmToken');
      const ok = await auth.login(email, password, fcmToken || '');
      if (ok) {
        nav('/chats');
      } else {
        setError('Invalid email or password.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  async function handleGoogleLogin() {
    if (loading || googleLoading) return;
    setError('');
    setGoogleLoading(true);
    try {
      const googleUser = await GoogleAuth.signIn();
      const idToken = googleUser.authentication.idToken;
      if (Capacitor.getPlatform() === 'android') {
        await initPush();
      }
      const fcmToken = localStorage.getItem('fcmToken');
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

  const styles: { 
    [key: string]: React.CSSProperties 
  } = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: 'var(--background-color)',
      fontFamily: 'var(--font-family)',
    },
    card: {
      backgroundColor: 'var(--secondary-color)',
      borderRadius: 'var(--border-radius)',
      padding: '40px',
      width: '360px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      textAlign: 'center' as const,   // ✅ fix for textAlign
    },
    title: {
      fontSize: '24px',
      color: 'var(--text-color)',
      marginBottom: '20px',
    },
    logoContainer: {
      marginBottom: '30px',
            borderRadius: '50%',

    },
    logo: {
      width: '100px',
      height: '100px',
      // backgroundColor: '#E0E0E0',
      borderRadius: '50%',
      margin: '0 auto',
      // backgroundImage: 'url(https://i.imgur.com/3oE8C0g.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    },
    input: {
      width: '100%',
      padding: '12px 20px',
      margin: '10px 0',
      display: 'inline-block',
      border: '1px solid var(--input-border-color)',
      borderRadius: 'var(--border-radius)',
      boxSizing: 'border-box',
      backgroundColor: 'var(--input-background)',
      color: 'var(--text-color)',
    },
    button: {
      width: '100%',
      backgroundColor: 'var(--primary-color)',
      color: 'var(--secondary-color)',
      padding: '14px 20px',
      margin: '20px 0 0 0',
      border: 'none',
      borderRadius: 'var(--border-radius)',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: 'bold',
    },
    googleButton: {
      width: '100%',
      backgroundColor: 'var(--secondary-color)',
      color: 'var(--primary-color)',
      padding: '14px 20px',
      margin: '10px 0 0 0',
      border: '1px solid var(--input-border-color)',
      borderRadius: 'var(--border-radius)',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: 'bold',
    },
    dividerContainer: {
      display: 'flex',
      alignItems: 'center',
      margin: '20px 0',
    },
    divider: {
      flex: 1,
      height: '1px',
      backgroundColor: 'var(--input-border-color)',
    },
    dividerText: {
      margin: '0 10px',
      color: 'var(--placeholder-color)',
    },
    error: {
      color: 'red',
      marginTop: '10px',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome to <b>Blink</b></h1>
        <div style={styles.logoContainer}>
          <div style={styles.logo}>
            <img src={logo} alt="Logo" />
          </div>
        </div>
        <input
          style={styles.input}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          style={styles.input}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.button} onClick={handleLogin} disabled={loading || googleLoading}>
          {loading ? <IonSpinner name="crescent" /> : 'Log In'}
        </button>
        <div style={styles.dividerContainer}>
          <div style={styles.divider}></div>
          <span style={styles.dividerText}>or</span>
          <div style={styles.divider}></div>
        </div>
        <button style={styles.googleButton} onClick={handleGoogleLogin} disabled={loading || googleLoading}>
          {googleLoading ? <IonSpinner name="crescent" /> : 
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <img src="/img/google_logo.svg" alt="Google" style={{width: '20px', height: '20px', marginRight: '10px'}}/>
            Sign in with Google
            </div>}
        </button>
      </div>
    </div>
  );
};

export default Login;
