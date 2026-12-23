import React from 'react';
import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import SEO from '../components/SEO';

export default function PrivacyPolicy() {
    return (
        <>
            <SEO
                title="Privacy Policy | SOET Samrat Vikramaditya University, Ujjain"
                description="Read the Privacy Policy for the School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
                canonicalUrl="/privacy-policy"
            />
            <PageBanner
                title="Privacy Policy"
                subtitle="How SOET handles information shared through this website."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]}
            />
            <div className="so-section">
                <div className="so-wrap"><div className="so-prose">
                    <p className="so-meta">Last updated: June 11, 2026</p>
                    <h2>Information we collect</h2>
                    <p>When you contact SOET through this website, we may receive the information you choose to provide, such as your name, email address, phone number, and message. We use this information to respond to enquiries and provide relevant academic or admissions assistance.</p>
                    <h2>How we use information</h2>
                    <p>Information is used for communication, enquiry handling, admissions support, website administration, and improving our services. We do not sell personal information submitted through this website.</p>
                    <h2>Sharing and protection</h2>
                    <p>Information may be shared with authorised university or SOET personnel when necessary to respond to your request. We take reasonable administrative and technical measures to protect submitted information, but no internet transmission can be guaranteed to be completely secure.</p>
                    <h2>Third-party services</h2>
                    <p>This website may link to university, government, payment, social media, or other third-party websites. Their privacy practices are governed by their own policies, which we recommend reviewing before submitting information.</p>
                    <h2>Contact</h2>
                    <p>For privacy questions, contact <a href="mailto:soetvikramujn@gmail.com">soetvikramujn@gmail.com</a> or visit the <Link to="/contact">Contact page</Link>.</p>
                </div></div>
            </div>
        </>
    );
}
