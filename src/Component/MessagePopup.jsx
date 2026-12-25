import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { POPUP_MESSAGES } from '../data/popupMessages';

const FIRST_DELAY = 3000; // after the page opens
const GUEST_FIRST_DELAY = 4500; // guests get the role chooser at 3s; let it open first
const RETRY = 1500; // something else is open: look again
const VISIBLE_FOR = 12000;
const HIDDEN_FOR = 5000;
const CLOSED_KEY = 'bncMessagesClosed'; // × hides them for the rest of the visit

// not on forms, chat or admin; the partner dashboard does show them
const PRIVATE_PAGES = /^\/(login|reset-password|complete-profile|admin-dashboard|start-chatting)(\/|$)/;
// pages that show the "Ask BNC AI" button in the same corner (they render Hero)
const HERO_PAGES = /^\/(partner-form|become-a-partner|book-a-consultation)?\/?$/;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const wasClosed = () => {
  try { return sessionStorage.getItem(CLOSED_KEY) === '1'; } catch { return false; }
};
// Wait while the tab is in the background, a dialog has locked the page, or the AI chat is open.
// (centre-of-screen check: catches the full-screen dialogs that do neither)
const isCovered = () =>
  document.body.style.overflow === 'hidden' || Boolean(document.querySelector('[data-ai-chat], [aria-modal="true"]')) ||
  Boolean(document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('.fixed.inset-0'));
const isGuest = () => {
  try { return !localStorage.getItem('partnerUser') && !localStorage.getItem('adminUser'); } catch { return true; }
};
const isBusy = () => document.hidden || isCovered();

function shuffle(list, lastId) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  // a new round never opens with the message that was just shown
  if (out.length > 1 && out[0].id === lastId) out.push(out.shift());
  return out;
}

const MessagePopup = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [message, setMessage] = useState(null);
  const [closed, setClosed] = useState(wasClosed);
  const queue = useRef([]);
  const lastId = useRef(null);
  const timer = useRef(0);

  const enabled = !closed && !PRIVATE_PAGES.test(pathname) && !window.__PRERENDER__;
  const isRtl = i18n.language === 'ar';

  const showAfter = useCallback(function schedule(delay) {
    clearTimeout(timer.current);
    if (!queue.current.length) {
      queue.current = shuffle(POPUP_MESSAGES.filter((m) => !m.until || today() < m.until), lastId.current);
    }
    const next = queue.current[0];
    if (!next) return;
    new Image().src = `/popups/${next.photo}.webp`; // ready before the card slides in
    timer.current = setTimeout(() => {
      if (isBusy()) { schedule(RETRY); return; }
      queue.current.shift();
      lastId.current = next.id;
      setMessage(next);
    }, delay);
  }, []);

  const hideAfter = useCallback((delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setMessage(null); showAfter(HIDDEN_FOR); }, delay);
  }, [showAfter]);

  useEffect(() => {
    if (!enabled) return undefined;
    showAfter(isGuest() ? GUEST_FIRST_DELAY : FIRST_DELAY);
    return () => { clearTimeout(timer.current); setMessage(null); };
  }, [enabled, showAfter]);

  useEffect(() => {
    if (!message) return undefined;
    hideAfter(VISIBLE_FOR);
    document.documentElement.dataset.msgPopup = '';
    // a dialog or the AI chat opened over the card: step aside and come back later
    const watch = setInterval(() => {
      if (isCovered()) { setMessage(null); showAfter(RETRY); }
    }, 250);
    return () => { clearInterval(watch); delete document.documentElement.dataset.msgPopup; };
  }, [message, hideAfter, showAfter]);

  const hold = () => clearTimeout(timer.current);
  const release = () => { if (message) hideAfter(3000); };

  const close = () => {
    clearTimeout(timer.current);
    try { sessionStorage.setItem(CLOSED_KEY, '1'); } catch { /* storage unavailable */ }
    setMessage(null);
    setClosed(true);
  };
  const follow = () => {
    setMessage(null);
    showAfter(HIDDEN_FOR);
  };

  const copy = message && (isRtl ? message.ar : message.en);
  const bottom = HERO_PAGES.test(pathname) ? 'bottom-[84px]' : 'bottom-5 sm:bottom-6';

  return (
    <AnimatePresence>
      {enabled && message && (
        <motion.aside
          key={message.id}
          dir={isRtl ? 'rtl' : 'ltr'}
          aria-label={copy.label}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.97 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98, transition: { duration: 0.35, ease: 'easeIn' } }}
          transition={{ duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}
          onPointerEnter={hold}
          // touch "leaves" as soon as the finger lifts: give a full reading time again
          onPointerLeave={(e) => (e.pointerType === 'touch' ? hideAfter(VISIBLE_FOR) : release())}
          onFocus={hold}
          onBlur={release}
          className={`lg-msg fixed ${bottom} ${isRtl ? 'left-5 sm:left-6' : 'right-5 sm:right-6'} z-[45] w-[min(290px,calc(100vw-40px))] overflow-hidden rounded-[24px] bg-white text-start shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_10px_24px_-12px_rgba(0,0,0,0.18),0_36px_72px_-28px_rgba(0,0,0,0.42)] sm:w-[340px]`}
        >
          <div className="relative h-[104px] overflow-hidden sm:h-[158px]">
            <img src={`/popups/${message.photo}.webp`} alt="" className="lg-msg-photo h-full w-full object-cover" />
            <div className="absolute inset-x-0 -bottom-px top-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.16)_0%,transparent_35%,transparent_48%,rgba(255,255,255,0.75)_84%,#fff_100%)]" />
          </div>
          <div className="relative px-5 pb-4 sm:px-6 sm:pb-5">
            <p className="flex items-center gap-2 text-[12px] font-semibold text-[#dc2626]">
              <span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-[#dc2626]" />
              {copy.label}
            </p>
            <p className="mt-2 text-[16px] font-semibold leading-[1.28] tracking-[-0.02em] text-[#1d1d1f] sm:text-[19px]">
              {/* the link covers the whole card */}
              <Link to={message.to} onClick={follow} className="after:absolute after:inset-x-0 after:bottom-0 after:-top-[160px] after:content-['']">
                {copy.title}
              </Link>
            </p>
            <p className="mt-2 text-[13px] leading-[1.5] text-[#6e6e73] sm:text-[14px]">{copy.text}</p>
            <p className="mt-3.5 text-[12.5px] text-[#6e6e73]">BNC Global</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={isRtl ? 'إغلاق الرسائل' : 'Close messages'}
            className="absolute end-3 top-3 z-10 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/85 text-[#1d1d1f] shadow-[0_2px_8px_rgba(0,0,0,0.18)] backdrop-blur-md transition-colors hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default MessagePopup;
