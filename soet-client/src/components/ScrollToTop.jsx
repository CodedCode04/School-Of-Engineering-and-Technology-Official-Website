import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Routes that share a page but are about one part of it.
const ROUTE_SECTIONS = { '/faculty': 'faculty' };

const STORE = 'so-scroll';
const positions = (() => {
    try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; }
})();

/** Starts new pages at the top (or their section) and returns Back and Forward to where the reader was. */
export default function ScrollToTop() {
    const { pathname, hash, key } = useLocation();
    const navigation = useNavigationType();
    const current = useRef(key);

    useEffect(() => {
        const previous = window.history.scrollRestoration;
        window.history.scrollRestoration = 'manual';
        const remember = () => { positions[current.current] = window.scrollY; };
        const persist = () => {
            try { sessionStorage.setItem(STORE, JSON.stringify(positions)); } catch { /* storage is off */ }
        };
        window.addEventListener('scroll', remember, { passive: true });
        window.addEventListener('pagehide', persist);
        return () => {
            window.history.scrollRestoration = previous;
            window.removeEventListener('scroll', remember);
            window.removeEventListener('pagehide', persist);
        };
    }, []);

    useLayoutEffect(() => {
        const saved = navigation === 'POP' ? positions[key] : undefined;
        current.current = key;
        const id = hash ? decodeURIComponent(hash.slice(1)) : ROUTE_SECTIONS[pathname];

        // Pages load lazily, so keep trying until the content is there.
        let tries = 0;
        let timer;
        const seek = () => {
            let done = true;
            if (saved !== undefined) {
                window.scrollTo({ top: saved, behavior: 'instant' });
                done = Math.abs(window.scrollY - saved) < 2;
            } else if (id) {
                const el = document.getElementById(id);
                el?.scrollIntoView({ behavior: 'instant', block: 'start' });
                done = Boolean(el);
            } else {
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
            if (!done && tries++ < 40) timer = setTimeout(seek, 50);
        };
        seek();
        const stop = () => clearTimeout(timer);
        window.addEventListener('wheel', stop, { passive: true, once: true });
        window.addEventListener('touchstart', stop, { passive: true, once: true });
        return () => {
            stop();
            window.removeEventListener('wheel', stop);
            window.removeEventListener('touchstart', stop);
        };
    }, [key, pathname, hash, navigation]);

    return null;
}
