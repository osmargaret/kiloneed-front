import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { toast } from "sonner";

/**
 * Listens for the Android hardware back button and navigates strictly
 * to the previous in-app page/view instead of exiting the app.
 * Only minimizes after pressing Back twice within 2 seconds at the root with no prior page.
 */
export function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const historyStackRef = useRef<string[]>([location.pathname + location.search]);
  const isPoppingRef = useRef(false);
  const lastBackPressRef = useRef<number>(0);

  // Track every in-app route change in an explicit stack
  useEffect(() => {
    const current = location.pathname + location.search;
    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }
    const stack = historyStackRef.current;
    if (stack[stack.length - 1] !== current) {
      stack.push(current);
      if (stack.length > 50) stack.shift();
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handler = App.addListener("backButton", () => {
      // 1. Let active pages/modals with sub-views (e.g. Messages conversation, Group view) handle Back first
      const backEvent = new CustomEvent("kiloneed-hardware-back", { cancelable: true });
      window.dispatchEvent(backEvent);
      if (backEvent.defaultPrevented) {
        return;
      }

      // 2. If there is a previous page in our in-app history stack, go back to it
      const stack = historyStackRef.current;
      if (stack.length > 1) {
        stack.pop();
        isPoppingRef.current = true;
        navigate(-1);
        return;
      }

      // 3. If no previous page in stack and not on /feed, return to /feed instead of exiting
      if (location.pathname !== "/feed" && location.pathname !== "/") {
        navigate("/feed", { replace: true });
        return;
      }

      // 4. At root with no previous page: require double-press within 2s to minimize so users never exit by accident
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        App.minimizeApp();
      } else {
        lastBackPressRef.current = now;
        toast.info("Press back again to exit");
      }
    });

    return () => {
      handler.then((h) => h.remove());
    };
  }, [navigate, location.pathname]);

  return null;
}
