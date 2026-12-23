import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

let permissionRequested = false;
let channelReady = false;

export async function initDeviceNotifications(onTapRoute?: (route: string) => void) {
  if (Capacitor.isNativePlatform()) {
    try {
      if (!permissionRequested) {
        permissionRequested = true;
        const status = await LocalNotifications.checkPermissions();
        if (status.display !== "granted") {
          await LocalNotifications.requestPermissions();
        }
      }
      if (!channelReady) {
        channelReady = true;
        await LocalNotifications.createChannel({
          id: "kiloneed_messages",
          name: "Messages & Alerts",
          description: "Real-time Kiloneed messages and notifications",
          importance: 5,
          visibility: 1,
          vibration: true,
        });
      }
      if (onTapRoute) {
        LocalNotifications.removeAllListeners().catch(() => {});
        LocalNotifications.addListener("localNotificationActionPerformed", (action) => {
          const route = action.notification?.extra?.route || "/messages";
          onTapRoute(route);
        });
      }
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
  const notifId = opts.id || Math.floor(Date.now() % 2147483000);
  const route = opts.route || "/messages";

  if (Capacitor.isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: opts.title,
            body: opts.body,
            channelId: "kiloneed_messages",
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
