self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('/')
  );
});

// Listener for scheduling messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_NOTIFICATION') {
    const { title, options, delay } = event.data;
    
    // We use a simple timeout here, but for true "all the time" reliability 
    // in a production PWA, you would typically use a Push API server.
    // For a local-only approach, the SW will try to keep this alive.
    setTimeout(() => {
      self.registration.showNotification(title, options);
    }, delay);
  }
});
