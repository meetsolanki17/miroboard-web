import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { initPush } from '../../services/push';
import { Capacitor } from '@capacitor/core';
import { IonSpinner } from '@ionic/react';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import logo from '/img/app_logo.png'
import styles from './Login.module.css';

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

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome to <b>Blink</b></h1>
        <div className={styles.logoContainer}>
          <div className={styles.logo}>
            <img src={logo} alt="Logo" />
          </div>
        </div>
        <input
          className={styles.input}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={styles.input}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className={styles.error}>{error}</p>}
        <button className={styles.button} onClick={handleLogin} disabled={loading || googleLoading}>
          {loading ? <div className={styles.loadingContainer}><IonSpinner name="crescent" /> Signing in</div> : 'Sign In'}
        </button>
        <div className={styles.dividerContainer}>
          <div className={styles.divider}></div>
          <span className={styles.dividerText}>or</span>
          <div className={styles.divider}></div>
        </div>
        <button className={styles.googleButton} onClick={handleGoogleLogin} disabled={loading || googleLoading}>
          {googleLoading ? <><IonSpinner name="crescent" /></> : 
          <div className={styles.googleButtonContent}>
            <img src="/img/google_logo.svg" alt="Google" className={styles.googleLogo}/>
            Sign in with Google
            </div>}
        </button>
      </div>
    </div>
  );
};

export default Login;
