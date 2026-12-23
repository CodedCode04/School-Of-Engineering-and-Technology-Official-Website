import React from 'react';
import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import SEO from '../components/SEO';

const PUBLIC_PAGES = [
    ['Home', '/', 'Overview of SOET, Samrat Vikramaditya University, Ujjain, its programmes, facilities, and student opportunities.'],
    ['About SOET', '/about', 'Institutional background, faculty, departments, and academic leadership.'],
    ['Engineering Programs', '/programs', 'Every B.Tech, M.Tech and diploma programme, with seats and duration.'],
    ['Departments', '/departments', 'Programmes, staff, laboratory and syllabus for each department.'],
    ['Admissions', '/admissions', 'Eligibility, application steps, documents, fees and admission contacts.'],
    ['Activities & Student Clubs', '/activities', 'Events, training, placement activities, and student communities.'],
    ['Placement Cell', '/placement-cell', 'Training, internships, campus recruitment, notable placements, and recruiting partners.'],
    ['Announcements', '/announcements', 'Current notices and important updates for the SOET community.'],
    ['Contact SOET', '/contact', 'Address, phone numbers, emails, office hours, map, and enquiry form.'],
    ['Campus Facilities', '/facilities', 'Laboratories, library, infrastructure, safety, and campus facilities.'],
    ['Syllabus', '/syllabus', 'Academic syllabus and related information.'],
    ['Privacy Policy', '/privacy-policy', 'Information handling and privacy practices.'],
    ['Terms & Conditions', '/terms-and-conditions', 'Terms for using this website.'],
    ['Refund & Payment Policy', '/refund-and-payment-policy', 'Payment and refund guidance.'],
];

export default function Sitemap() {
    return (
        <>
            <SEO
                title="HTML Sitemap | SOET Samrat Vikramaditya University, Ujjain"
                description="Browse all public pages of the School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
                canonicalUrl="/sitemap"
                schemaData={{
                    '@context': 'https://schema.org',
                    '@type': 'WebPage',
                    name: 'SOET HTML Sitemap',
                    url: 'https://soet.ac.in/sitemap',
                }}
            />
            <PageBanner
                title="Sitemap"
                subtitle="Every public page on this site."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Sitemap' }]}
            />
            <div className="so-section">
                <div className="so-wrap">
                    <ul className="so-services so-services--three">
                        {PUBLIC_PAGES.map(([label, path, description]) => (
                            <li key={path}><Link to={path}><strong>{label}</strong><span>{description}</span></Link></li>
                        ))}
                    </ul>
                </div>
            </div>
        </>
    );
}
