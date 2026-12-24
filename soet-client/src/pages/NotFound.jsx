import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';

const SUGGESTIONS = [
    ['/programs', 'Programmes', 'All 27 courses, with seats and duration'],
    ['/admissions', 'Admissions', 'Eligibility and how to apply'],
    ['/announcements', 'Announcements', 'Notices, results and events'],
    ['/contact', 'Contact', 'Phone numbers, email and directions'],
];

export default function NotFound() {
    return (
        <>
            <SEO title="Page not found | SOET Ujjain" description="This page does not exist on the SOET website." canonicalUrl="/404" />
            <PageBanner title="This page doesn’t exist" subtitle="The link may be old, or the address may have a typing mistake. One of these may help." />
            <div className="so-section">
                <div className="so-wrap">
                    <ul className="so-services">
                        {SUGGESTIONS.map(([to, title, text]) => (
                            <li key={to}><Link to={to}><strong>{title}</strong><span>{text}</span></Link></li>
                        ))}
                    </ul>
                </div>
            </div>
        </>
    );
}
