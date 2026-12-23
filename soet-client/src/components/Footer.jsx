import React from 'react';
import { Link } from 'react-router-dom';

const SITE_LINKS = [
    ['/about', 'About SoET'], ['/programs', 'Programmes'], ['/departments', 'Departments'], ['/admissions', 'Admissions'], ['/faculty', 'Faculty'], ['/facilities', 'Facilities'],
    ['/placement-cell', 'Placement cell'], ['/syllabus', 'Syllabus'], ['/announcements', 'Announcements'],
    ['/success-stories', 'Alumni stories'], ['/contact', 'Contact'],
];

const UNIVERSITY_LINKS = [
    ['https://vikramuniv.ac.in/', 'University website'],
    ['https://vikram.mponline.gov.in/', 'Fees and enrolment (MPOnline)'],
    ['https://btechresults.vikramuniv.ac.in/public/index.php', 'Exam results'],
    ['https://vikramuniv.ac.in/page/admission', 'Admission notices'],
    ['https://www.aicte.gov.in/', 'AICTE'],
];

const EMAILS = [
    ['contact@soet.ac.in', 'General enquiries'],
    ['tpo@soet.ac.in', 'Placements and internships'],
    ['admin@soet.ac.in', 'Results and verification'],
    ['soetvikramujn@gmail.com', 'Other support'],
];

const SOCIAL = [
    ['https://www.instagram.com/soet.vikram/?hl=en', 'Instagram', 'fa-instagram'],
    ['https://www.youtube.com/@SoETVikramUniversity', 'YouTube', 'fa-youtube'],
    ['https://www.facebook.com/share/12J7Pi4TL3T/', 'Facebook', 'fa-facebook-f'],
    ['https://x.com/vuujjain', 'X', 'fa-twitter'],
    ['https://www.linkedin.com/company/vikramuniversity/', 'LinkedIn', 'fa-linkedin-in'],
];

const LEGAL_LINKS = [
    ['/privacy-policy', 'Privacy policy'], ['/terms-and-conditions', 'Terms and conditions'],
    ['/refund-and-payment-policy', 'Refunds and payments'], ['/sitemap', 'Sitemap'],
];

export default function Footer() {
    return (
        <footer className="so-footer">
            <div className="so-wrap so-footer__grid">
                <div className="so-footer__about">
                    <p className="so-footer__name">School of Engineering &amp; Technology</p>
                    <p className="so-footer__hindi" lang="hi">स्कूल ऑफ इंजीनियरिंग एण्ड टेक्नोलॉजी</p>
                    <address>
                        Samrat Vikramaditya University Campus,<br />
                        University Road, Ujjain,<br />
                        Madhya Pradesh 456010
                    </address>
                    <p>
                        <a href="tel:+919893295134">+91 98932 95134</a><br />
                        <a href="tel:+918770122362">+91 87701 22362</a>
                    </p>
                    <ul className="so-social">
                        {SOCIAL.map(([href, label, icon]) => (
                            <li key={label}>
                                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
                                    <i className={`fab ${icon}`} aria-hidden="true"></i>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <nav aria-labelledby="footer-site">
                    <h2 id="footer-site">On this site</h2>
                    <ul>{SITE_LINKS.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
                </nav>
                <nav aria-labelledby="footer-university">
                    <h2 id="footer-university">University services</h2>
                    <ul>
                        {UNIVERSITY_LINKS.map(([href, label]) => (
                            <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="so-sr"> (opens in a new tab)</span></a></li>
                        ))}
                    </ul>
                </nav>
                <div>
                    <h2>Email us</h2>
                    <ul>
                        {EMAILS.map(([email, label]) => (
                            <li key={email}><span>{label}</span><br /><a href={`mailto:${email}`}>{email}</a></li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="so-wrap so-footer__base">
                <p>&copy; {new Date().getFullYear()} School of Engineering &amp; Technology, Ujjain. Site updated {__BUILD_DATE__}.</p>
                <ul>{LEGAL_LINKS.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
                <p>Built by the <a href="https://www.codedcode.tech/society" target="_blank" rel="noopener noreferrer">Code_d_Code Society</a></p>
            </div>
        </footer>
    );
}
