import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import SiteSearch from './site/SiteSearch';
import { WHATSAPP_URL } from '../constants/contacts';
import '../styles/site.css';

export default function Layout({ children }) {
    return (
        <div className="so-site">
            <a className="so-skip" href="#main-content">Skip to content</a>
            <ScrollToTop />
            <Header />
            <main id="main-content" tabIndex={-1}>
                <Suspense fallback={<div className="so-loading" role="status">Loading page</div>}>
                    {children || <Outlet />}
                </Suspense>
            </main>
            <Footer />
            <SiteSearch />
            <aside aria-label="Admissions help">
                <a className="so-whatsapp" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Ask admissions on WhatsApp (opens in a new tab)">
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                <span>Ask admissions</span>
            </a>
            </aside>
        </div>
    );
}
