import React, { useEffect, useRef, useState } from 'react';

/** Sticky in-page navigation that tracks the section being read. */
export default function SubNav({ items = [], ariaLabel = 'On this page' }) {
    const [activeId, setActiveId] = useState(items[0]?.id || '');
    const listRef = useRef(null);

    useEffect(() => {
        const sections = items.map(({ id }) => document.getElementById(id)).filter(Boolean);
        if (!sections.length) return undefined;

        // The current section is the last one whose top has passed under the bar.
        let frame = 0;
        const update = () => {
            frame = 0;
            const line = 190;
            let current = sections[0].id;
            for (const el of sections) {
                if (el.getBoundingClientRect().top <= line) current = el.id;
            }
            setActiveId(current);
        };
        const onScroll = () => { frame ||= requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            cancelAnimationFrame(frame);
        };
    }, [items]);

    // Keep the active link visible when the bar itself scrolls sideways.
    useEffect(() => {
        const list = listRef.current;
        const link = list?.querySelector('[aria-current]');
        if (link) list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' });
    }, [activeId]);

    return (
        <nav className="so-subnav" aria-label={ariaLabel}>
            <ul className="so-wrap" ref={listRef}>
                {items.map(({ id, label }) => (
                    <li key={id}>
                        <a href={`#${id}`} aria-current={activeId === id ? 'location' : undefined}>{label}</a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
