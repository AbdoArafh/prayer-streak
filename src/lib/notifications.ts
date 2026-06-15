import { getPrayerTimes, PRAYER_NAMES } from "./prayer";

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  const permission = await Notification.requestPermission();
  
  if (permission === "granted") {
    registerServiceWorker();
  }
  return permission === "granted";
};

const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch (error) {
      console.error('SW registration failed:', error);
    }
  }
};

export const schedulePrayerNotifications = async () => {
  if (Notification.permission !== "granted") return;
  
  const registration = await navigator.serviceWorker.ready;
  const times = getPrayerTimes();
  const now = new Date();

  PRAYER_NAMES.forEach((name) => {
    const time = times[name];
    if (time > now) {
      const delay = time.getTime() - now.getTime();
      
      // Send message to Service Worker to handle the notification
      registration.active?.postMessage({
        type: 'SCHEDULE_NOTIFICATION',
        title: `Time for ${name}`,
        options: {
          body: `It's time for ${name} prayer in Alexandria.`,
          icon: "/favicon.svg",
          badge: "/favicon.svg",
          tag: `prayer-${name}-${format(now)}`,
        },
        delay
      });
    }
  });
};

// Simple format helper since we removed date-fns import to avoid build bloat in this file
function format(date: Date) {
  return date.toISOString().split('T')[0];
}
