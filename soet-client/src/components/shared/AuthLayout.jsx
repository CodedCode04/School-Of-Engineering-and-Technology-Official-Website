import React from 'react';
import { Link } from 'react-router-dom';
import Card from './Card';
import Alert from './Alert';
import './auth-layout.css';

/**
 * Shared AuthLayout Component
 * Specs:
 * - Two-column split on lg and above:
 *   - Left panel: Indigo-950 to Indigo-900 gradient, blueprint grid 4-6%,
 *     Samrat Vikramaditya University, Ujjain logo asset, bold "SoET" lockup, full college name in white / cream-200.
 *     Showcases college campus image below college name.
 *   - Right panel: Cream-50 background, vertically centered form Card (max-width 560px, padding 40px desktop / 24px mobile).
 * - Mobile (< 1024px): Left panel collapses into 72px branded top bar.
 * - Card header: h1 in indigo-900, helper sentence in muted text.
 */
export default function AuthLayout({
    title,
    subtitle,
    children,
    error,
    topAction,
    cardMaxWidth = '560px',
    padding = 'form',
    className = '',
    showCollegeImage = true,
    collegeImageSrc = '/assets/images/College Pics/College/IMG-20241226-WA0011.jpg',
    collegeImageAlt = 'School of Engineering and Technology, Vikram University Campus Building'
}) {
    return (
        <div className={`soet-auth-root ${className}`.trim()}>
            {/* 1. LEFT BRANDING PANEL (Collapses to 72px top bar on mobile) */}
            <aside className="soet-auth-brand-panel" aria-label="Institutional Branding">
                <div className="soet-auth-grid-pattern" aria-hidden="true"></div>

                <div className="soet-auth-brand-content">
                    <Link to="/" className="soet-auth-logo-row" aria-label="SoET Home">
                        <img
                            src="/assets/images/Vikram-university_Logo.png"
                            alt="SOET Samrat Vikramaditya University logo"
                            className="soet-auth-logo-img"
                            width="56"
                            height="56"
                        />
                        <div className="soet-auth-lockup-text">
                            <span className="soet-auth-brand-acronym">SoET</span>
                        </div>
                    </Link>

                    <div>
                        <div className="soet-auth-brand-divider" aria-hidden="true"></div>
                        <div className="soet-auth-college-name">
                            School of Engineering &amp; Technology
                        </div>
                        <div className="soet-auth-univ-name">
                            Samrat Vikramaditya Vishwavidyalaya, Ujjain
                        </div>
                    </div>

                    {showCollegeImage && (
                        <div className="soet-auth-campus-card" aria-label={collegeImageAlt}>
                            <div className="soet-auth-campus-media">
                                <img
                                    src={collegeImageSrc}
                                    alt={collegeImageAlt}
                                    className="soet-auth-campus-img"
                                    loading="lazy"
                                />
                                <div className="soet-auth-campus-badge">
                                    <i className="fas fa-university" aria-hidden="true"></i>
                                    <span>Main Campus</span>
                                </div>
                            </div>
                            <div className="soet-auth-campus-body">
                                <div className="soet-auth-campus-title">
                                    Engineering &amp; Technology Block
                                </div>
                                <div className="soet-auth-campus-meta">
                                    <span className="soet-auth-campus-chip">
                                        <i className="fas fa-microchip" aria-hidden="true"></i> Advanced Labs
                                    </span>
                                    <span className="soet-auth-campus-chip">
                                        <i className="fas fa-graduation-cap" aria-hidden="true"></i> AICTE Approved
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="soet-auth-brand-footer">
                    {topAction ? (
                        topAction
                    ) : (
                        <Link to="/" className="soet-auth-back-link">
                            <i className="fas fa-arrow-left" aria-hidden="true"></i>
                            <span>Back to Homepage</span>
                        </Link>
                    )}
                </div>
            </aside>

            {/* 2. RIGHT FORM PANEL */}
            <main className="soet-auth-form-panel" role="main">
                <div className="soet-auth-card-container" style={{ maxWidth: cardMaxWidth }}>
                    <Card padding={padding} data-card="" style={{ width: '100%' }}>
                        {(title || subtitle) && (
                            <header className="soet-auth-card-header">
                                {title && <h1 className="soet-auth-h1">{title}</h1>}
                                {subtitle && <p className="soet-auth-subtitle">{subtitle}</p>}
                            </header>
                        )}

                        {error && (
                            <div style={{ marginBottom: '20px' }}>
                                <Alert variant="error">
                                    {error}
                                </Alert>
                            </div>
                        )}

                        {children}
                    </Card>
                </div>
            </main>
        </div>
    );
}
