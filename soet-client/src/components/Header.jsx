import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Button from './Button';
import { openSearch } from './site/SiteSearch';
import { APPLY_URL, MAIN_PHONE } from '../constants/contacts';

const NAV = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/programs', label: 'Programmes' },
    { to: '/departments', label: 'Departments' },
    { to: '/admissions', label: 'Admissions' },
    { to: '/faculty', label: 'Faculty' },
    { to: '/facilities', label: 'Facilities' },
    { to: '/activities', label: 'Activities' },
    { to: '/placement-cell', label: 'Placements' },
    { to: '/contact', label: 'Contact' },
];

const UTILITY = [
    { to: '/announcements', label: 'Announcements' },
    { to: '/syllabus', label: 'Syllabus' },
    { to: '/login', label: 'Portal login' },
];

function Brand() {
    return (
        <Link to="/" className="so-brand" aria-label="SoET home">
            <img src="/assets/photos/seal.webp" alt="" width="279" height="224" />
            <span className="so-brand__name">
                <strong>School of Engineering &amp; Technology</strong>
                <span lang="hi">सम्राट विक्रमादित्य विश्वविद्यालय, उज्जैन</span>
            </span>
        </Link>
    );
}

export default function Header() {
    const menuRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const { pathname } = useLocation();

    // A native modal dialog gives us focus trapping, Escape and inert page content.
    useEffect(() => {
        const menu = menuRef.current;
        if (isOpen && !menu.open) menu.showModal();
        if (!isOpen && menu.open) menu.close();
        document.documentElement.classList.toggle('so-locked', isOpen);
        return () => document.documentElement.classList.remove('so-locked');
    }, [isOpen]);

    useEffect(() => setIsOpen(false), [pathname]);

    return (
        <>
            <div className="so-utility" role="region" aria-label="Quick links">
                <div className="so-wrap">
                    <div className="so-utility__contact">
                        <a href="tel:+919893295134">+91 98932 95134</a>
                        <a href="mailto:contact@soet.ac.in">contact@soet.ac.in</a>
                    </div>
                    <nav aria-label="Student links">
                        <button type="button" className="so-utility__search" aria-haspopup="dialog" onClick={openSearch}>Search</button>
                        {UTILITY.map(({ to, label }) => <NavLink key={to} to={to}>{label}</NavLink>)}
                        <a className="so-utility__call" href={`tel:${MAIN_PHONE.tel}`}>Call us</a>
                    </nav>
                </div>
            </div>

            <header className="so-masthead">
                <div className="so-wrap">
                    <Brand />
                    <ul className="so-badges" aria-label="Accreditation">
                        <li><strong>NAAC</strong><span>Accredited university</span></li>
                        <li><strong>AICTE</strong><span>Approved programmes</span></li>
                        <li><strong>Government</strong><span>State university, Ujjain</span></li>
                    </ul>
                </div>
            </header>

            <div className="so-header" role="region" aria-label="Main menu">
                <div className="so-wrap">
                    <Brand />
                    <nav className="so-nav" aria-label="Main">
                        {NAV.map(({ to, label }) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
                    </nav>
                    <Button href={APPLY_URL} target="_blank" size="small" className="so-header__apply">Apply now</Button>
                    <button type="button" className="so-menu-toggle" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)}>
                        Menu
                    </button>
                </div>
            </div>

            <dialog ref={menuRef} className="so-menu" aria-label="Site menu" onClose={() => setIsOpen(false)}>
                <div className="so-menu__top">
                    <Brand />
                    <button type="button" className="so-menu-toggle" onClick={() => setIsOpen(false)}>Close</button>
                </div>
                <button type="button" className="so-menu__search" onClick={() => { setIsOpen(false); openSearch(); }}>Search this site</button>
                <nav aria-label="Main">
                    {NAV.map(({ to, label }) => <NavLink key={to} to={to} onClick={() => setIsOpen(false)}>{label}</NavLink>)}
                </nav>
                <nav aria-label="Student links" className="so-menu__utility">
                    {UTILITY.map(({ to, label }) => <NavLink key={to} to={to} onClick={() => setIsOpen(false)}>{label}</NavLink>)}
                </nav>
                <div className="so-menu__actions">
                    <Button href={APPLY_URL} target="_blank">Apply now</Button>
                    <Button href={`tel:${MAIN_PHONE.tel}`} variant="secondary">Call {MAIN_PHONE.label}</Button>
                </div>
            </dialog>
        </>
    );
}
