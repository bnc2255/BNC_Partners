import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// /about: "About the Founders" (the BNC Global founders site, copied from the
// Universe One onboarding module into public/about-founders). It runs in an
// iframe so its own smooth scrolling, pinned sections and 3D globe keep working.
// Its closing "Continue" button opens /about/company.
// The founders page is a separate document, so the site's fluid base size (index.css,
// "Screen fit") does not reach it; scale the whole frame by the same amount instead.
function useScreenScale() {
  const read = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
  const [scale, setScale] = useState(read);
  useEffect(() => {
    const update = () => setScale(read());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return scale;
}

export default function AboutPage() {
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef(null);
  const scale = useScreenScale();
  const navigate = useNavigate();

  // show "Continue to About the Company"; "Mark as read" only applies inside onboarding
  function sync() {
    const win = frameRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ source: 'ob-shell', isRead: false, nextTitle: 'About the Company', hasNext: true }, window.location.origin);
    const read = win.document?.getElementById('obRead');
    if (read) read.style.display = 'none';
  }

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow || e.data?.source !== 'ob-founders') return;
      if (e.data.type === 'ready') sync();
      if (e.data.type === 'next') navigate('/about/company');
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigate]);

  return (
    <section aria-label="About the Founders" className="relative -mt-20 h-[100svh] w-full overflow-hidden bg-white">
      {!loaded ? (
        <div className="absolute inset-0 grid place-items-center">
          <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#1d1d1f] border-t-transparent" aria-label="Loading" />
        </div>
      ) : null}
      <iframe
        ref={frameRef}
        src="/about-founders/index.html"
        title="About the Founders"
        onLoad={() => { setLoaded(true); sync(); }}
        style={{ width: `${100 / scale}%`, height: `${100 / scale}%`, transform: scale === 1 ? undefined : `scale(${scale})` }}
        className={`block origin-top-left border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </section>
  );
}
