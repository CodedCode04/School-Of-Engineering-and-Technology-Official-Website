import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APPROVED_PROGRAMS } from '../../constants/programs';
import { DEPARTMENTS } from '../../constants/departments';
import { FACULTY } from '../../constants/faculty';

// [title, address, what it is, extra words people might type]
const PAGES = [
    ['Admissions', '/admissions', 'Eligibility, steps, documents', 'apply eligibility counselling dte jee gate documents lateral'],
    ['Fees', '/admissions#fees', 'Admissions', 'fee payment mponline tfw scholarship ews'],
    ['Programmes', '/programs', 'B.Tech, M.Tech and diploma', 'courses branches seats intake'],
    ['Departments', '/departments', 'Six departments', ''],
    ['Faculty directory', '/faculty', 'Names and phone numbers', 'teachers staff professors'],
    ['Syllabus', '/syllabus', 'PDF downloads', 'scheme semester'],
    ['Placement cell', '/placement-cell', 'Recruiters and graduates', 'jobs tpo companies internship'],
    ['Facilities', '/facilities', 'Labs, library, hostel, sports', 'campus auditorium wifi'],
    ['Activities', '/activities', 'Events and clubs', 'sports cultural nss fest code society'],
    ['Announcements', '/announcements', 'Latest notices', 'news exam circular'],
    ['Contact', '/contact', 'Phone, email, directions', 'address map enquiry hours'],
    ['About SoET', '/about', 'History and leadership', 'director vision mission'],
    ['Alumni stories', '/success-stories', 'Graduates', ''],
    ['Portal login', '/login', 'Students, faculty and alumni', 'sign in register password'],
];

const INDEX = [
    ...PAGES.map(([title, to, kind, words]) => ({ title, to, kind, words })),
    ...DEPARTMENTS.map((d) => ({ title: d.name, to: `/departments/${d.slug}`, kind: 'Department', words: d.summary })),
    ...APPROVED_PROGRAMS.map((p) => {
        const dept = DEPARTMENTS.find((d) => d.codes.includes(p.code));
        return {
            title: p.name.replace(' (WP)', ''),
            to: dept ? `/departments/${dept.slug}` : '/programs#btech-programs',
            kind: `${p.program}, ${p.intake} seats`,
            words: p.code,
        };
    }),
    ...FACULTY.map((m) => ({ title: m.name, to: `/faculty?q=${encodeURIComponent(m.name)}#faculty`, kind: m.department, words: m.designation || 'faculty' })),
];

function search(query) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return INDEX
        .map((item) => {
            const title = item.title.toLowerCase();
            const all = `${title} ${item.kind} ${item.words}`.toLowerCase();
            if (!terms.every((t) => all.includes(t))) return null;
            return { ...item, score: terms.filter((t) => title.includes(t)).length };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
}

/** Whole-site search in a dialog. Opens with Ctrl+K, "/" or the "so-search" event. */
export default function SiteSearch() {
    const ref = useRef(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const location = useLocation();
    const results = useMemo(() => (query.trim() ? search(query) : INDEX.slice(0, 6)), [query]);

    useEffect(() => {
        const show = () => { setQuery(''); setOpen(true); };
        const onKey = (e) => {
            const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
            if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
                e.preventDefault();
                show();
            }
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('so-search', show);
        return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('so-search', show); };
    }, []);

    useEffect(() => {
        const dialog = ref.current;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    useEffect(() => setOpen(false), [location.key]);

    // Arrow keys move between the box and the results.
    const onKeyDown = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const stops = [...ref.current.querySelectorAll('input, ul a')];
        const next = stops.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
        stops[(next + stops.length) % stops.length].focus();
    };

    return (
        <dialog
            ref={ref}
            className="so-finder"
            aria-label="Search this site"
            onClose={() => setOpen(false)}
            onKeyDown={onKeyDown}
            onClick={(e) => e.target === ref.current && setOpen(false)}
        >
            {open && (
                <div className="so-finder__panel">
                    <form
                        onSubmit={(e) => { e.preventDefault(); ref.current.querySelector('ul a')?.click(); }}
                    >
                        <input
                            type="search"
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Try “civil”, “fees” or a name"
                            aria-label="Search this site"
                        />
                        <button type="button" onClick={() => setOpen(false)}>Close</button>
                    </form>
                    <p className="so-sr" role="status">{results.length} results</p>
                    {results.length ? (
                        <ul>
                            {results.map((r) => (
                                <li key={`${r.title}${r.kind}`}>
                                    <Link to={r.to} onClick={() => setOpen(false)}><strong>{r.title}</strong><span>{r.kind}</span></Link>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="so-finder__empty">Nothing matches. Call us on <a href="tel:+919893295134">98932 95134</a>.</p>}
                </div>
            )}
        </dialog>
    );
}
export const openSearch = () => window.dispatchEvent(new Event('so-search'));
