// src/services/push.ts
// import api from './api'; // your axios instance
import { PushNotifications, Token, PushNotification, ActionPerformed } from '@capacitor/push-notifications';
// import { Platform } from '@ionic/react';

export async function initPush() {
  // request permission (handles Android 13 POST_NOTIFICATIONS)
  const perm = await PushNotifications.requestPermissions();
  if (perm.receive !== 'granted') return false;

  await PushNotifications.register();

  // registration token event
  PushNotifications.addListener('registration', async (token: Token) => {
    console.log('FCM token New--------', token.value);
    localStorage.setItem('fcmToken', token.value);
    // send token to backend, associate with user
    // if (authToken) {
    //   await api.post('/api/device-tokens', { token: token.value }, {
    //     headers: { Authorization: `Bearer ${authToken}` }
    //   });
    // }
  });

  PushNotifications.addListener('registrationError', (err) => {
    console.error('Push reg error', err);
  });

  PushNotifications.addListener('pushNotificationReceived', (notif: PushNotification) => {
    // foreground notification received
    console.log('Push received', notif);
    // update UI / local store
  });

  PushNotifications.addListener('pushNotificationActionPerformed', (action: ActionPerformed) => {
    // user tapped the notification (background or closed state)
    console.log('Action performed', action);
    // route to chat screen etc.
  });

  return true;
}
