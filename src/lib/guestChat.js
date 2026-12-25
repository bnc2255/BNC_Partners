// Guests get a few free AI chat messages, then they have to log in.
export const GUEST_CHAT_LIMIT = 3;

const COUNT_KEY = 'bncGuestChatCount'; // stays after a refresh or a new visit
const CHAT_KEY = 'bncGuestChat'; // the conversation, handed over to the page after login

const isLoggedIn = () => {
  try { return Boolean(localStorage.getItem('partnerUser') || localStorage.getItem('adminUser')); } catch { return false; }
};
const used = () => {
  try { return Number(localStorage.getItem(COUNT_KEY)) || 0; } catch { return 0; }
};

export const isChatLocked = () => !isLoggedIn() && used() >= GUEST_CHAT_LIMIT;

// Counts one guest message. Returns a function that gives it back (used when the AI fails to answer).
export const countGuestMessage = () => {
  if (isLoggedIn()) return () => {};
  const add = (n) => {
    try { localStorage.setItem(COUNT_KEY, String(Math.max(0, used() + n))); } catch { /* storage unavailable */ }
  };
  add(1);
  return () => add(-1);
};

export const saveGuestChat = (messages) => {
  try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages)); } catch { /* storage unavailable */ }
};
export const loadGuestChat = () => {
  if (!isLoggedIn()) return [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
};
export const clearGuestChat = () => {
  try { sessionStorage.removeItem(CHAT_KEY); } catch { /* storage unavailable */ }
};
