// Client-side event tracking. Fires to Google (gtag + GTM dataLayer) and Meta
// Pixel for the standard dashboards, and beacons to our own /api/track/event
// so the Telegram /stats funnel (visits → CTA clicks → leads) stays live.
type Params = Record<string, string | number | boolean>;

export function trackEvent(name: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  // Preview deployments: test taps must not reach the real GA / Meta reports
  // (our own endpoint drops them on the server).
  if (window.location.hostname.endsWith('.vercel.app')) return;
  const w = window as unknown as {
    gtag?: (...a: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...a: unknown[]) => void;
  };
  try {
    w.gtag?.('event', name, params);
    w.dataLayer?.push({ event: name, ...params });
    if (name.startsWith('cta_')) w.fbq?.('trackCustom', name, params);
  } catch {}
  try {
    navigator.sendBeacon?.(
      '/api/track/event',
      JSON.stringify({ name, page: window.location.pathname }),
    );
  } catch {}
}

/** Fires the event at most once per browser tab session — for funnel steps,
 *  where a reload or going back and forward must not count the same visitor
 *  twice. Falls back to a plain trackEvent when sessionStorage is unavailable. */
export function trackEventOnce(name: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  const key = `bx_ev_${name}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {}
  trackEvent(name, params);
}
