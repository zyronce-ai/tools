import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

/** Google Analytics 4 page views for a client-side routed app.
 *  The base tag in index.html sets send_page_view:false, so every view —
 *  including the first one — is sent from here exactly once.
 */
export function AnalyticsRouteTracker() {
  const location = useLocation();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    const path = `${location.pathname}${location.search}${location.hash}` || "/";
    // Skip the same URL being reported twice (React StrictMode double effects).
    if (lastSent.current === path) return;
    lastSent.current = path;

    if (typeof window.gtag !== "function") return;
    window.gtag("config", "G-ZN8YBQYLN3", {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      send_page_view: true,
    });
  }, [location]);

  return null;
}
