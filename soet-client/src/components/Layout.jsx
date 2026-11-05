import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';

export default function Layout({ children }) {
    return (
        <div className="app-container">
            <ScrollToTop />
            <Header />
            <main id="main-content">
                {children || <Outlet />}
            </main>
            <a
                className="whatsapp-floating-cta"
                href="https://wa.me/919685583102?text=Hello%20SOET%20Admissions%2C%20I%20would%20like%20more%20information."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp SOET Admissions"
            >
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                <span>WhatsApp Admissions</span>
            </a>
            <Footer />
        </div>
    );
}
