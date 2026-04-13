const defaultClickUrl = '/';
const notificationIcon = '/pwa-192.png';

self.addEventListener('notificationclick', (event) => {
  const clickAction = event.notification?.data?.clickAction || defaultClickUrl;
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client && clickAction && clickAction !== 'OPEN_APP') {
            return client.navigate(clickAction);
          }
          return client;
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(
          clickAction && clickAction !== 'OPEN_APP' ? clickAction : defaultClickUrl,
        );
      }

      return undefined;
    }),
  );
});

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

const params = new URL(self.location.href).searchParams;

firebase.initializeApp({
  apiKey: params.get('apiKey') || '',
  authDomain: params.get('authDomain') || '',
  projectId: params.get('projectId') || '',
  storageBucket: params.get('storageBucket') || '',
  messagingSenderId: params.get('messagingSenderId') || '',
  appId: params.get('appId') || '',
});

const messaging = firebase.messaging();

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function pickNotification(payload) {
  const notification = payload?.notification || {};
  const data = payload?.data || {};

  return {
    title: notification.title || data.title || 'To To 알림',
    body: notification.body || data.body || '',
    clickAction: data.click_action || defaultClickUrl,
  };
}

messaging.onBackgroundMessage(async (payload) => {
  const { title, body, clickAction } = pickNotification(payload);
  console.log('[FCM SW] Background message received:', payload);

  await self.registration.showNotification(title, {
    body,
    icon: notificationIcon,
    data: {
      clickAction,
    },
  });
});
