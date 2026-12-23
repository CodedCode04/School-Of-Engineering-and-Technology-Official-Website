import React from 'react';
import PageBanner from '../components/PageBanner';
import SEO from '../components/SEO';

export default function TermsConditions() {
    return (
        <>
            <SEO
                title="Terms & Conditions | SOET Samrat Vikramaditya University, Ujjain"
                description="Read the Terms and Conditions for using the School of Engineering and Technology, Samrat Vikramaditya University website."
                canonicalUrl="/terms-and-conditions"
            />
            <PageBanner
                title="Terms & Conditions"
                subtitle="Terms for using the SOET website and its information."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Terms & Conditions' }]}
            />
            <div className="so-section">
                <div className="so-wrap"><div className="so-prose">
                    <p className="so-meta">Last updated: June 11, 2026</p>
                    <h2>Using this website</h2>
                    <p>This website provides general information about the School of Engineering and Technology, Samrat Vikramaditya University, Ujjain, including programmes, facilities, activities, notices, and contact information. Please verify admission, fee, examination, and academic details through the official university or government portal where applicable.</p>
                    <h2>Accuracy and availability</h2>
                    <p>We aim to keep information accurate and current, but content may change without notice. SOET does not guarantee that the website or every item of content will always be available, complete, or free from errors.</p>
                    <h2>External links</h2>
                    <p>Links to external websites are provided for convenience. SOET is not responsible for the content, availability, or policies of third-party websites.</p>
                    <h2>Intellectual property</h2>
                    <p>Unless otherwise stated, website text, branding, and original materials are intended for institutional use. Do not reproduce or use them in a misleading way without appropriate permission.</p>
                    <h2>Contact</h2>
                    <p>Questions about these terms can be sent to <a href="mailto:soetvikramujn@gmail.com">soetvikramujn@gmail.com</a>.</p>
                </div></div>
            </div>
        </>
    );
}
