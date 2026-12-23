import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { PushNotifications } from "@capacitor/push-notifications";
import { api, getAuthToken } from "@/services/apiClient";

const FCM_TOKEN_KEY = "kiloneed_fcm_token";

let permissionRequested = false;
let channelReady = false;
let pushInitialized = false;
let lastTapHandler: ((route: string) => void) | undefined;
const recentNotifMap = new Map<string, number>();

export async function syncPushTokenWithBackend(explicitToken?: string) {
  const authToken = getAuthToken();
  const fcmToken = explicitToken || localStorage.getItem(FCM_TOKEN_KEY);
  if (!authToken || !fcmToken) return;

  try {
    await api.post("/device-tokens", {
      token: fcmToken,
      platform: Capacitor.getPlatform() || "android",
    });
  } catch {
    // Non-fatal; will retry on next app open or login
  }
}

export async function unregisterPushToken() {
  const authToken = getAuthToken();
  const fcmToken = localStorage.getItem(FCM_TOKEN_KEY);
  if (!authToken || !fcmToken) return;

  try {
    await api.delete("/device-tokens", { token: fcmToken } as any);
  } catch {
    // ignore errors on logout
  }
}

export async function initDeviceNotifications(onTapRoute?: (route: string) => void) {
  if (onTapRoute) {
    lastTapHandler = onTapRoute;
  }

  if (Capacitor.isNativePlatform()) {
    try {
      if (!channelReady) {
        channelReady = true;
        LocalNotifications.deleteChannel({ id: "kiloneed_messages" }).catch(() => {});
        await LocalNotifications.createChannel({
          id: "kiloneed_messages_v2",
          name: "Messages & Alerts",
          description: "Real-time Kiloneed messages and notifications",
          importance: 5,
          visibility: 1,
          vibration: true,
          sound: "kiloneed_drop",
        });
      }

      if (!permissionRequested) {
        permissionRequested = true;
        const localStatus = await LocalNotifications.checkPermissions();
        if (localStatus.display !== "granted") {
          await LocalNotifications.requestPermissions();
        }
      }

      if (!pushInitialized) {
        pushInitialized = true;

        LocalNotifications.addListener("localNotificationActionPerformed", (action) => {
          const route = action.notification?.extra?.route || "/messages";
          lastTapHandler?.(route);
        });

        try {
          let pushStatus = await PushNotifications.checkPermissions();
          if (pushStatus.receive === "prompt" || pushStatus.receive === "prompt-with-rationale") {
            pushStatus = await PushNotifications.requestPermissions();
          }

          if (pushStatus.receive === "granted") {
            PushNotifications.addListener("registration", (token) => {
              if (token?.value) {
                localStorage.setItem(FCM_TOKEN_KEY, token.value);
                syncPushTokenWithBackend(token.value);
              }
            });

            PushNotifications.addListener("registrationError", (err) => {
              console.warn("FCM registration failed:", err);
            });

            PushNotifications.addListener("pushNotificationReceived", (notification) => {
              // Refresh live unread counters whenever a push arrives in foreground
              window.dispatchEvent(new Event("kiloneed-notifications-updated"));
              const title = notification.title || "Kiloneed";
              const body = notification.body || "";
              const route = (notification.data?.route as string) || "/messages";
              if (body) {
                showDeviceNotification({ title, body, route });
              }
            });

            PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
              const route = (action.notification?.data?.route as string) || "/messages";
              window.dispatchEvent(new Event("kiloneed-notifications-updated"));
              lastTapHandler?.(route);
            });

            await PushNotifications.register();
          }
        } catch (err) {
          console.warn("PushNotifications init warning:", err);
        }
      }

      // If we already have a stored FCM token and a signed-in user, ensure it's linked on the backend
      syncPushTokenWithBackend();
    } catch {
      // ignore on unsupported platforms
    }
    return;
  }

  // Web / PWA browser notifications
  if (typeof window !== "undefined" && "Notification" in window && !permissionRequested) {
    permissionRequested = true;
    if (Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }
}

export async function showDeviceNotification(opts: {
  id?: number;
  title: string;
  body: string;
  route?: string;
}) {
  // Deduplicate identical notifications arriving simultaneously via Pusher + FCM + polling
  const dedupeKey = `${opts.title}::${opts.body}`;
  const now = Date.now();
  const prevAt = recentNotifMap.get(dedupeKey);
  if (prevAt && now - prevAt < 8000) {
    return;
  }
  recentNotifMap.set(dedupeKey, now);
  if (recentNotifMap.size > 50) {
    const cutoff = now - 15000;
    for (const [k, ts] of recentNotifMap.entries()) {
      if (ts < cutoff) recentNotifMap.delete(k);
    }
  }

  const notifId = opts.id || Math.floor(now % 2147483000);
  const route = opts.route || "/messages";

  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: opts.title,
            body: opts.body,
            channelId: "kiloneed_messages_v2",
            sound: "kiloneed_drop",
            extra: { route },
            schedule: { at: new Date(Date.now() + 50) },
          },
        ],
      });
    } catch {
      // ignore scheduling failures
    }
    return;
  }

  // Play soft water-drop tone on web
  try {
    const audio = new Audio("/sounds/kiloneed_drop.wav");
    audio.volume = 0.85;
    audio.play().catch(() => {});
  } catch {
    // ignore autoplay restriction
  }

  // Web browser OS notification (fires especially when tab/browser is in background)
  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    try {
      const n = new Notification(opts.title, {
        body: opts.body,
        icon: "/logo.png",
        tag: `kn-${notifId}`,
      });
      n.onclick = () => {
        window.focus();
        if (route) window.location.href = route;
        n.close();
      };
    } catch {
      // ignore browser restriction
    }
  }
}
