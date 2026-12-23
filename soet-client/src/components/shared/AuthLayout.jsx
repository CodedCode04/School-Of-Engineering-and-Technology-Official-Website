import React from 'react';
import { Link } from 'react-router-dom';
import Alert from './Alert';
import './shared.css';
import './auth-layout.css';

/** Login and registration shell: the campus photograph, beside the form. */
export default function AuthLayout({ title, subtitle, children, error, topAction, cardMaxWidth = '480px', className = '' }) {
    return (
        <div className={`soet-auth-root ${className}`.trim()}>
            <aside className="soet-auth-sky">
                <Link to="/" className="soet-auth-brand">
                    <img src="/assets/photos/seal.webp" alt="" />
                    <span>
                        <strong>School of Engineering &amp; Technology</strong>
                        <span lang="hi">सम्राट विक्रमादित्य विश्वविद्यालय, उज्जैन</span>
                    </span>
                </Link>
                <div className="soet-auth-home">{topAction || <Link to="/">Go to the website</Link>}</div>
                <img className="soet-auth-campus" src="/assets/photos/campus-front-1600.webp" alt="" />
            </aside>

            <main className="soet-auth-form-panel">
                <div className="soet-auth-card-container" style={{ maxWidth: cardMaxWidth }}>
                    {(title || subtitle) && (
                        <header className="soet-auth-card-header">
                            {title && <h1 className="soet-auth-h1">{title}</h1>}
                            {subtitle && <p className="soet-auth-subtitle">{subtitle}</p>}
                        </header>
                    )}
                    {error && <div className="soet-auth-error"><Alert variant="error">{error}</Alert></div>}
                    {children}
                </div>
            </main>
        </div>
    );
}
