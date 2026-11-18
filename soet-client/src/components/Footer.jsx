import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
    const [visitorCount, setVisitorCount] = useState(12345);
    const [showBackToTop, setShowBackToTop] = useState(false);

    useEffect(() => {
        // Mocking a visitor count increment
        setVisitorCount(prev => prev + Math.floor(Math.random() * 5));
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 400) {
                setShowBackToTop(true);
            } else {
                setShowBackToTop(false);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    };

    return (
        <footer className="footer-root" role="contentinfo">
            <div className="container">
                <div className="footer-main-grid">
                    {/* Brand Column (1.5fr) */}
                    <div className="footer-col footer-col-brand">
                        <div className="footer-brand-logos">
                            <img 
                                src="/assets/images/Vikram-university_Logo.png" 
                                alt="SOET Samrat Vikramaditya University logo"
                                className="footer-brand-logo"
                                loading="lazy"
                            />
                            <div className="footer-brand-divider" aria-hidden="true"></div>
                            <a href="https://www.codedcode.tech/society" target="_blank" rel="noopener noreferrer" title="Code_d_Code Society">
                                <img 
                                    src="/assets/images/Code_D_Code Logo.png" 
                                    alt="Code_d_Code Society logo at SOET Samrat Vikramaditya University"
                                    className="footer-brand-logo"
                                    loading="lazy"
                                />
                            </a>
                        </div>
                        <h3 className="footer-brand-heading">School of Engineering &amp; Technology</h3>
                        <p className="footer-brand-desc">
                            Samrat Vikramaditya Vishwavidyalaya, Ujjain. Premier engineering institution committed to technical excellence, research, and holistic student development.
                        </p>
                        <div className="footer-social-links" aria-label="Official Social Media Links">
                            <a 
                                href="https://www.instagram.com/soet.vikram/?hl=en" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="Instagram (opens in new tab)"
                                className="footer-social-btn"
                            >
                                <i className="fab fa-instagram" aria-hidden="true"></i>
                            </a>
                            <a 
                                href="https://www.youtube.com/@SoETVikramUniversity" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="YouTube (opens in new tab)"
                                className="footer-social-btn"
                            >
                                <i className="fab fa-youtube" aria-hidden="true"></i>
                            </a>
                            <a 
                                href="https://www.facebook.com/share/12J7Pi4TL3T/" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="Facebook (opens in new tab)"
                                className="footer-social-btn"
                            >
                                <i className="fab fa-facebook-f" aria-hidden="true"></i>
                            </a>
                            <a 
                                href="https://x.com/vuujjain" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="X / Twitter (opens in new tab)"
                                className="footer-social-btn"
                            >
                                <i className="fab fa-twitter" aria-hidden="true"></i>
                            </a>
                            <a 
                                href="https://www.linkedin.com/company/vikramuniversity/" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                aria-label="LinkedIn (opens in new tab)"
                                className="footer-social-btn"
                            >
                                <i className="fab fa-linkedin-in" aria-hidden="true"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links Column (1fr) */}
                    <div className="footer-col">
                        <h4 className="footer-col-title">Quick Links</h4>
                        <ul className="footer-nav-list">
                            <li><Link to="/faculty">Faculty</Link></li>
                            <li><Link to="/programs">B.Tech Courses in Ujjain</Link></li>
                            <li><Link to="/programs#mtech-programs">M.Tech AI &amp; Data Science</Link></li>
                            <li><Link to="/admissions">SOET Admissions</Link></li>
                            <li><Link to="/departments">Departments</Link></li>
                            <li><Link to="/contact">Contact</Link></li>
                            <li><Link to="/facilities">Campus Facilities</Link></li>
                            <li><Link to="/activities">Training &amp; Placement</Link></li>
                        </ul>
                    </div>

                    {/* Important Links Column (1fr) */}
                    <div className="footer-col">
                        <h4 className="footer-col-title">Important Links</h4>
                        <ul className="footer-nav-list">
                            <li><a href="https://vikramuniv.ac.in/" target="_blank" rel="noopener noreferrer">University Portal <i className="fas fa-external-link-alt" aria-hidden="true"></i></a></li>
                            <li><a href="https://vikram.mponline.gov.in/Portal/Services/VIKRAM/Semfee/SemFeeSubmissionUTD.aspx" target="_blank" rel="noopener noreferrer">Semester Fee Payment <i className="fas fa-external-link-alt" aria-hidden="true"></i></a></li>
                            <li><a href="https://btechresults.vikramuniv.ac.in/public/index.php" target="_blank" rel="noopener noreferrer">Examination Results <i className="fas fa-external-link-alt" aria-hidden="true"></i></a></li>
                            <li><a href="https://vikramuniv.ac.in/academic-calendar/" target="_blank" rel="noopener noreferrer">Academic Calendar <i className="fas fa-external-link-alt" aria-hidden="true"></i></a></li>
                            <li><a href="https://www.aicte.gov.in/" target="_blank" rel="noopener noreferrer">AICTE Official Portal <i className="fas fa-external-link-alt" aria-hidden="true"></i></a></li>
                            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                            <li><Link to="/terms-and-conditions">Terms &amp; Conditions</Link></li>
                            <li><Link to="/refund-and-payment-policy">Refund &amp; Payment Policy</Link></li>
                            <li><Link to="/sitemap">Website Sitemap</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info Column (1.5fr) */}
                    <div className="footer-col footer-col-contact">
                        <h4 className="footer-col-title">Contact Info</h4>
                        <ul className="footer-contact-list">
                            <li>
                                <div className="footer-contact-icon-wrap" aria-hidden="true">
                                    <i className="fas fa-map-marker-alt"></i>
                                </div>
                                <address>
                                    <strong>School of Engineering and Technology (SOET)</strong><br />
                                    Samrat Vikramaditya University Campus, University Road<br />
                                    Ujjain, Madhya Pradesh - 456010
                                </address>
                            </li>
                            <li>
                                <div className="footer-contact-icon-wrap" aria-hidden="true">
                                    <i className="fas fa-envelope"></i>
                                </div>
                                <span>
                                    <a href="mailto:contact@soet.ac.in">General: contact@soet.ac.in</a><br />
                                    <a href="mailto:tpo@soet.ac.in">Placement &amp; internships: tpo@soet.ac.in</a><br />
                                    <a href="mailto:admin@soet.ac.in">Results &amp; verification: admin@soet.ac.in</a><br />
                                    <a href="mailto:soetvikramujn@gmail.com">Additional support: soetvikramujn@gmail.com</a>
                                </span>
                            </li>
                            <li>
                                <div className="footer-contact-icon-wrap" aria-hidden="true">
                                    <i className="fas fa-phone-alt"></i>
                                </div>
                                <address>
                                    <a href="tel:+919893295134">+91 9893295134</a>,{' '}
                                    <a href="tel:+918770122362">8770122362</a>
                                </address>
                            </li>
                            <li>
                                <div className="footer-contact-icon-wrap" aria-hidden="true">
                                    <i className="fas fa-clock"></i>
                                </div>
                                <span>Mon – Sat: 10:00 AM – 5:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Footer Bottom Bar */}
                <div className="footer-bottom-bar">
                    <p className="footer-copyright">
                        &copy; 2026 School of Engineering &amp; Technology, SVVU Ujjain. All rights reserved.
                    </p>
                    <div className="footer-credit">
                        <a href="https://www.codedcode.tech/society" target="_blank" rel="noopener noreferrer" className="footer-credit-link">
                            Crafted with care by <span className="footer-credit-highlight">Code_d_Code Society</span>
                        </a>
                    </div>
                    <div className="footer-meta">
                        <span>Visitors: <strong id="visitor-count">{visitorCount.toLocaleString()}</strong></span>
                        <span className="footer-meta-sep" aria-hidden="true">•</span>
                        <span>Updated: November 5, 2026</span>
                    </div>
                </div>
            </div>

            {/* Back to top floating button */}
            <button
                type="button"
                className={`back-to-top-btn ${showBackToTop ? 'is-visible' : ''}`}
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                tabIndex={showBackToTop ? 0 : -1}
            >
                <i className="fas fa-chevron-up" aria-hidden="true"></i>
            </button>
        </footer>
    );
}
