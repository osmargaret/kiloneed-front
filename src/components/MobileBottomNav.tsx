import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, ShoppingBag, MessageCircle, Users, UsersRound } from "lucide-react";
import {
  getAuthToken,
  messagesApiService,
  connectionsApiService,
  notificationsApiService,
} from "@/services/apiClient";
import { getEcho } from "@/services/echo";

const navItems = [
  { label: "Feed", icon: Home, path: "/feed" },
  { label: "Market", icon: ShoppingBag, path: "/marketplace" },
  { label: "Messages", icon: MessageCircle, path: "/messages" },
  { label: "Connect", icon: Users, path: "/connections" },
  { label: "Groups", icon: UsersRound, path: "/groups" },
];

export function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [pendingConnections, setPendingConnections] = useState(0);

  useEffect(() => {
    if (!getAuthToken()) {
      setUnreadMessages(0);
      setPendingConnections(0);
      return;
    }

    const fetchBadges = () => {
      // Count unread message threads + unread message notifications for maximum accuracy
      Promise.all([
        messagesApiService.getConversations().catch(() => []),
        notificationsApiService.getNotifications().catch(() => []),
      ]).then(([convs, notifs]) => {
        const unreadThreads = Array.isArray(convs)
          ? convs.filter((c: any) => Boolean(c.unread)).length
          : 0;
        const unreadMsgNotifs = Array.isArray(notifs)
          ? notifs.filter(
              (n: any) =>
                !n.read &&
                !n.is_read &&
                (n.type === "message" || n.type === "unread_message" || n.type === "response")
            ).length
          : 0;
        setUnreadMessages(Math.max(unreadThreads, unreadMsgNotifs));
      });

      connectionsApiService
        .getPending()
        .then((pending: any[]) => {
          if (Array.isArray(pending)) setPendingConnections(pending.length);
        })
        .catch(() => {});
    };

    fetchBadges();
    const iv = setInterval(() => {
      if (!document.hidden) fetchBadges();
    }, 15000);
    window.addEventListener("kiloneed-notifications-updated", fetchBadges);

    const echo = getEcho();
    let channel: any = null;
    if (echo) {
      channel = echo.channel("chat-global");
      channel.listen(".message.sent", fetchBadges);
      channel.listen(".notification.created", fetchBadges);
    }

    return () => {
      clearInterval(iv);
      window.removeEventListener("kiloneed-notifications-updated", fetchBadges);
      if (channel) {
        channel.stopListening(".message.sent");
        channel.stopListening(".notification.created");
      }
    };
  }, [location.pathname]);

  return (
    <nav className="mobile-bottom-nav">
      {navItems.map((item) => {
        const active = location.pathname === item.path;
        const badgeCount =
          item.path === "/messages"
            ? unreadMessages
            : item.path === "/connections"
            ? pendingConnections
            : 0;

        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`mobile-nav-item ${active ? "active" : ""}`}
            aria-label={item.label}
          >
            <div className="relative flex items-center justify-center">
              <item.icon
                className={`mobile-nav-icon ${active ? "text-primary" : "text-muted-foreground"}`}
              />
              {badgeCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm ring-2 ring-background">
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              )}
            </div>
            <span
              className={`mobile-nav-label ${
                active ? "text-primary font-semibold" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </span>
            {active && <span className="mobile-nav-dot" />}
          </button>
        );
      })}
    </nav>
  );
}
