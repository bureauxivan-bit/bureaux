'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname, usePathname } from '@/i18n/navigation';
import { POPUP_ANSWERS } from '@/lib/popup-answers';
import { trackEvent } from '@/lib/track';

// One-tap question shown once per session when a visitor is about to leave:
// "what brought you here?". No contact fields. The answers, split by channel and
// campaign, show which traffic brings people who actually plan a project.

const SEEN_KEY = 'bx_popup_seen';         // once per tab session
const DISMISS_KEY = 'bx_popup_dismissed'; // cooldown after a manual close
const ANSWERED_KEY = 'bx_popup_answered'; // one answer per visitor, never ask again
const DONE_KEY = 'bx_lead_done';          // never nag someone who converted
const DISMISS_DAYS = 3;
const ELIGIBLE_MS = 25_000;   // "engaged enough to ask" threshold
const HARD_MS = 50_000;       // fallback if no exit signal fires

export function LeadPopup() {
  const t = useTranslations('leadPopup');
  const locale = useLocale();
  // i18n usePathname returns the internal (unprefixed) pathname, so the
  // suppression check below works for both / and /en URLs.
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const eligible = useRef(false);
  const shownRef = useRef(false);

  const show = useCallback(() => {
    if (shownRef.current) return;
    shownRef.current = true;
    setVisible(true);
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch {}
    trackEvent('popup_shown');
  }, []);

  // Don't show on conversion-adjacent pages.
  const suppressed = pathname === '/thank-you' || pathname.startsWith('/kontakty');

  useEffect(() => {
    if (suppressed) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      if (localStorage.getItem(DONE_KEY)) return;
      if (localStorage.getItem(ANSWERED_KEY)) return;
      const dismissed = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (dismissed && Date.now() - dismissed < DISMISS_DAYS * 864e5) return;
    } catch {}

    const markEligible = () => { eligible.current = true; };
    const eligTimer = setTimeout(markEligible, ELIGIBLE_MS);
    const hardTimer = setTimeout(show, HARD_MS);

    const onScroll = () => {
      const doc = document.documentElement;
      const pct = (window.scrollY / (doc.scrollHeight - window.innerHeight)) * 100;
      if (pct > 40) markEligible();
      // mobile exit intent: eligible + scrolling back up toward the top
      if (eligible.current && window.scrollY < lastY.current - 8 && window.scrollY < 600) show();
      lastY.current = window.scrollY;
    };
    const lastY = { current: window.scrollY };
    const onMouseOut = (e: MouseEvent) => {
      if (eligible.current && e.clientY <= 0) show();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onMouseOut);
    return () => {
      clearTimeout(eligTimer);
      clearTimeout(hardTimer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onMouseOut);
    };
  }, [suppressed, show]);

  useEffect(() => {
    if (visible) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('keydown', onKey);
        document.body.style.overflow = '';
      };
    }
  });

  const close = () => {
    setVisible(false);
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
  };

  // The quiz exists in Ukrainian only, so English visitors go to the contact page.
  const planHref = locale === 'en' ? getPathname({ href: '/kontakty', locale: 'en' }) : '/quiz';

  const answer = (event: string) => {
    trackEvent(event);
    try { localStorage.setItem(ANSWERED_KEY, '1'); } catch {}
    setVisible(false);
  };

  const option =
    'block w-full border border-ink/15 px-4 py-3.5 text-left text-sm text-ink transition-colors [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-paper';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={close} />
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="popup-question"
            className="relative w-full max-w-md bg-paper p-7 shadow-2xl sm:p-9"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          >
            <button
              onClick={close} aria-label={t('close')}
              className="absolute right-5 top-5 text-2xl leading-none text-muted transition-colors hover:text-ink"
            >
              ×
            </button>

            <p className="eyebrow mb-3">BUREAUX</p>
            <h3 id="popup-question" className="display-xl mb-6 text-2xl leading-tight">
              {t('question')}
            </h3>
            <div className="space-y-2.5">
              {POPUP_ANSWERS.map((a) =>
                a.key === 'plan' ? (
                  <a key={a.key} href={planHref} onClick={() => answer(a.event)} className={option}>
                    {t(`answers.${a.key}`)}
                  </a>
                ) : (
                  <button key={a.key} type="button" onClick={() => answer(a.event)} className={option}>
                    {t(`answers.${a.key}`)}
                  </button>
                ),
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
