/**
 * Lightweight, privacy-respecting Google Analytics 4 & Search Console hook.
 * Only activates when real env vars (VITE_GA_MEASUREMENT_ID / VITE_GSC_VERIFICATION)
 * are configured at build time — zero network calls and zero fake telemetry otherwise.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initAnalytics(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  const gscCode = (import.meta.env.VITE_GSC_VERIFICATION || '').trim();
  if (gscCode && !document.head.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = gscCode;
    document.head.appendChild(meta);
  }

  const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, {
    send_page_view: false,
    anonymize_ip: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);
}

export function trackPageView(pathname: string, title: string, locale: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: pathname,
    page_title: title,
    page_location: `${window.location.origin}${pathname}`,
    content_group: pathname.split('/').filter(Boolean)[1] || 'home',
    locale,
  });
}

export function isAnalyticsConfigured(): boolean {
  return Boolean((import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim());
}
