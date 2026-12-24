import React from 'react';
import PageBanner from '../components/PageBanner';
import SEO from '../components/SEO';

export default function RefundPaymentPolicy() {
    return (
        <>
            <SEO
                title="Refund & Payment Policy | SOET Samrat Vikramaditya University, Ujjain"
                description="Read the Refund and Payment Policy information for School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
                canonicalUrl="/refund-and-payment-policy"
            />
            <PageBanner
                title="Refund & Payment Policy"
                subtitle="Important information about fees, payments, and refunds."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Refund & Payment Policy' }]}
            />
            <div className="so-section">
                <div className="so-wrap"><div className="so-prose">
                    <p className="so-meta">Last updated: June 11, 2026</p>
                    <h2>Official payment channels</h2>
                    <p>Use only payment instructions and links published by Samrat Vikramaditya University, SOET, or an authorised government admission portal. Before paying, confirm the academic session, fee type, beneficiary details, and amount shown on the official payment page.</p>
                    <h2>Fee rules</h2>
                    <p>Admission, tuition, examination, hostel, and other fees are governed by the applicable university, government, and counselling rules for the relevant programme and session. The applicable official notice or receipt takes precedence over general website information.</p>
                    <h2>Refund requests</h2>
                    <p>Refund eligibility, deductions, deadlines, and processing timelines depend on the applicable university and regulatory rules. Submit refund requests with the original transaction or receipt details to the office or portal specified in the relevant official notice.</p>
                    <h2>Payment support</h2>
                    <p>For payment-related assistance, contact SOET at <a href="tel:+919893295134">+91 9893295134</a> or <a href="mailto:soetvikramujn@gmail.com">soetvikramujn@gmail.com</a>. Never share passwords, one-time passwords, or card PINs with anyone claiming to represent SOET.</p>
                </div></div>
            </div>
        </>
    );
}
