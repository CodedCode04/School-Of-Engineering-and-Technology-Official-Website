import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Turnstile } from '@marsidev/react-turnstile';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import Button from '../components/Button';
import Section from '../components/site/Section';
import { MAIN_PHONE, WHATSAPP_URL } from '../constants/contacts';

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'Contact' }];

const PHONES = [
    ['Placements', 'Mr. Chetan Gurjar', '9179246393'],
    ['Electronics and computer science', 'Mr. Ashish Suryavanshi', '8770122362'],
    ['Electronics and communication', 'Mr. Yogesh Patidar', '7566806353'],
    ['Electrical engineering', 'Mr. Raghunandan Singh Baghel', '8839593759'],
    ['SoET', null, '8319453662'],
    ['SoET', null, '8770746596'],
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED = ['firstName', 'lastName', 'email', 'inquiryType', 'subject', 'message'];

const EMAILS = [
    ['General enquiries', 'contact@soet.ac.in'],
    ['Placements and internships', 'tpo@soet.ac.in'],
    ['Results and verification', 'admin@soet.ac.in'],
    ['Other support', 'soetvikramujn@gmail.com'],
];

const HOURS = [
    ['Monday to Friday', '9:00 am to 5:00 pm'],
    ['Saturday', '9:00 am to 1:00 pm'],
    ['Sunday', 'Closed'],
    ['Admission season', 'Extended hours'],
];

const DEPARTMENTS = [
    ['Computer Science Engineering', '734-2514275', 'cse.hod@vikramuniv.ac.in'],
    ['Electronics & Communication', '734-2514276', 'ece.hod@vikramuniv.ac.in'],
    ['Mechanical Engineering', '734-2514277', 'me.hod@vikramuniv.ac.in'],
    ['Electrical Engineering', '734-2514278', 'ee.hod@vikramuniv.ac.in'],
    ['Civil Engineering', '734-2514279', 'ce.hod@vikramuniv.ac.in'],
    ['Agricultural Engineering', '734-2514280', 'ag.hod@vikramuniv.ac.in'],
];

const ROUTES = [
    ['By air', 'Devi Ahilya Bai Holkar Airport in Indore is 55 km away. Taxis and buses run from there.'],
    ['By train', 'Ujjain Junction is 8 km away. Take an auto-rickshaw or bus from the station.'],
    ['By bus', 'Ujjain bus stand is 6 km away, with regular services from major cities and local transport to campus.'],
    ['By car', 'The campus is on Dewas Road and has parking.'],
];

const MAP_QUERY = encodeURIComponent('Samrat Vikramaditya Vishwavidyalaya, Dewas Road, Ujjain, MP 456010');

function Field({ name, label, required, error, children }) {
    return (
        <div className="so-field">
            <label htmlFor={name}>{label}{!required && <small> (optional)</small>}</label>
            {children}
            {error && <span id={`${name}-error`} className="so-field__error" role="alert">{error}</span>}
        </div>
    );
}

export default function Contact() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        inquiryType: '',
        subject: '',
        message: '',
        newsletter: false
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState('');
    const [touched, setTouched] = useState({});
    const turnstileRef = useRef(null);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
    };

    const isInvalid = (name, required = false) => {
        if (!touched[name]) return false;
        const val = formData[name];
        if (required && (!val || (typeof val === 'string' && !val.trim()))) return true;
        if (name === 'email' && val && !EMAIL_PATTERN.test(val.trim())) return true;
        return false;
    };

    const submitWithRetry = async (payload, retryCount = 1) => {
        try {
            return await axios.post(`${import.meta.env.VITE_API_BASE_URL || ''}/api/enquiries`, payload, {
                timeout: 10000 // 10 seconds timeout
            });
        } catch (error) {
            if (retryCount > 0 && error.code === 'ECONNABORTED') {
                setStatus({ type: 'info', message: 'The server is starting up. This can take a few seconds.' });
                // wait 2 seconds before retry
                await new Promise(resolve => setTimeout(resolve, 2000));
                return submitWithRetry(payload, retryCount - 1);
            }
            throw error;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const invalid = REQUIRED.filter((name) => !formData[name].trim() || (name === 'email' && !EMAIL_PATTERN.test(formData.email.trim())));
        if (invalid.length > 0) {
            setTouched((prev) => ({ ...prev, ...Object.fromEntries(REQUIRED.map((name) => [name, true])) }));
            setStatus({
                type: 'error',
                message: invalid.length === 1 ? 'Fix the field marked above, then send again.' : `Fix the ${invalid.length} fields marked above, then send again.`,
            });
            document.getElementById(invalid[0])?.focus();
            return;
        }

        if (!turnstileToken) {
            setStatus({ type: 'error', message: 'Complete the security check above the button, then send again.' });
            return;
        }

        setIsLoading(true);
        setStatus({ type: 'info', message: 'Sending your message' });

        try {
            const payload = { ...formData, turnstileToken };
            await submitWithRetry(payload);
            
            setStatus({ type: 'success', message: 'Message sent. We typically reply within one working day.' });
            setFormData({
                firstName: '', lastName: '', email: '', phone: '',
                inquiryType: '', subject: '', message: '', newsletter: false
            });
            setTouched({});
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.error || 'Your message was not sent. Check your connection and send it again.' });
        } finally {
            setIsLoading(false);
            setTurnstileToken('');
            if (turnstileRef.current) {
                turnstileRef.current.reset();
            }
        }
    };

    // Shared props for every control: value, handlers and error wiring.
    const control = (name, required = false) => ({
        id: name,
        name,
        required,
        value: formData[name],
        onChange: handleInputChange,
        onBlur: handleBlur,
        'aria-invalid': isInvalid(name, required),
        'aria-describedby': isInvalid(name, required) ? `${name}-error` : undefined,
    });
    const errorFor = (name, message) => (isInvalid(name, true) ? message : null);

    return (
        <>
            <SEO
                title="Contact SOET Samrat Vikramaditya University | Engineering College Campus in Ujjain"
                description="Get the official address, phone, email, directions, and enquiry details for SOET Samrat Vikramaditya University in Ujjain."
                keywords="contact SOET Ujjain, Samrat Vikramaditya University address, engineering college Ujjain contact"
                canonicalUrl="/contact"
                schemaData={[
                    {
                        '@context': 'https://schema.org',
                        '@type': 'ContactPage',
                        name: 'Contact SOET Ujjain',
                        url: 'https://soet.ac.in/contact',
                    },
                    {
                        '@context': 'https://schema.org',
                        '@type': 'LocalBusiness',
                        '@id': 'https://soet.ac.in/#localbusiness',
                        name: 'School of Engineering and Technology (SOET), Samrat Vikramaditya University',
                        url: 'https://soet.ac.in/contact',
                        telephone: '+91-9893295134',
                        email: 'contact@soet.ac.in',
                        contactPoint: [
                            {
                                '@type': 'ContactPoint',
                                contactType: 'general enquiries',
                                email: 'contact@soet.ac.in',
                            },
                            {
                                '@type': 'ContactPoint',
                                contactType: 'placements and internships',
                                email: 'tpo@soet.ac.in',
                            },
                            {
                                '@type': 'ContactPoint',
                                contactType: 'results and verification',
                                email: 'admin@soet.ac.in',
                            },
                        ],
                        address: {
                            '@type': 'PostalAddress',
                            streetAddress: 'Samrat Vikramaditya University Campus, Dewas Road',
                            addressLocality: 'Ujjain',
                            addressRegion: 'Madhya Pradesh',
                            postalCode: '456010',
                            addressCountry: 'IN',
                        },
                        openingHoursSpecification: [
                            {
                                '@type': 'OpeningHoursSpecification',
                                dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                                opens: '09:00',
                                closes: '17:00',
                            },
                            {
                                '@type': 'OpeningHoursSpecification',
                                dayOfWeek: 'Saturday',
                                opens: '09:00',
                                closes: '13:00',
                            },
                        ],
                        areaServed: [
                            { '@type': 'City', name: 'Ujjain' },
                            { '@type': 'AdministrativeArea', name: 'Madhya Pradesh' },
                        ],
                        sameAs: [
                            'https://www.instagram.com/soet.vikram/',
                            'https://www.youtube.com/@SoETVikramUniversity',
                            'https://www.facebook.com/share/12J7Pi4TL3T/',
                            'https://x.com/vuujjain',
                            'https://www.linkedin.com/company/vikramuniversity/',
                        ],
                    },
                ]}
            />
            <PageBanner
                title="Contact SoET"
                subtitle="Ask about admissions, programmes or anything else. We typically reply within one working day."
                breadcrumbs={BREADCRUMBS}
            >
                <Button href="#send-message">Send a message</Button>
                <Button href={`tel:${MAIN_PHONE.tel}`} variant="light">Call {MAIN_PHONE.label}</Button>
            </PageBanner>

            <section className="so-reach" aria-label="Quick ways to reach us">
                <ul className="so-wrap">
                    <li>
                        <i className="fas fa-phone" aria-hidden="true"></i>
                        <h2>Call</h2>
                        <a href={`tel:${MAIN_PHONE.tel}`}>{MAIN_PHONE.label}</a>
                        <p>Admissions and general enquiries</p>
                    </li>
                    <li>
                        <i className="fab fa-whatsapp" aria-hidden="true"></i>
                        <h2>WhatsApp</h2>
                        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Start a chat<span className="so-sr"> (opens in a new tab)</span></a>
                        <p>Ask about admission</p>
                    </li>
                    <li>
                        <i className="fas fa-envelope" aria-hidden="true"></i>
                        <h2>Email</h2>
                        <a href={`mailto:${EMAILS[0][1]}`}>{EMAILS[0][1]}</a>
                        <p>{EMAILS[0][0]}</p>
                    </li>
                    <li>
                        <i className="fas fa-location-dot" aria-hidden="true"></i>
                        <h2>Visit</h2>
                        <a href="#location-directions">Dewas Road, Ujjain</a>
                        <p>Monday to Saturday</p>
                    </li>
                </ul>
            </section>

            <section id="get-in-touch" className="so-section so-section--tint" aria-labelledby="send-message">
                <div className="so-wrap so-contact">
                    <div className="so-card">
                        <h2 id="send-message" className="so-form__title">Send a message</h2>
                        <form className="so-form" onSubmit={handleSubmit} noValidate>
                            <div className="so-form__row">
                                <Field name="firstName" label="First name" required error={errorFor('firstName', 'Enter your first name')}>
                                    <input type="text" autoComplete="given-name" {...control('firstName', true)} />
                                </Field>
                                <Field name="lastName" label="Last name" required error={errorFor('lastName', 'Enter your last name')}>
                                    <input type="text" autoComplete="family-name" {...control('lastName', true)} />
                                </Field>
                            </div>
                            <div className="so-form__row">
                                <Field name="email" label="Email" required error={errorFor('email', 'Enter an email address like rahul@example.com')}>
                                    <input type="email" autoComplete="email" {...control('email', true)} />
                                </Field>
                                <Field name="phone" label="Phone">
                                    <input type="tel" autoComplete="tel" {...control('phone')} />
                                </Field>
                            </div>
                            <Field name="inquiryType" label="What is it about?" required error={errorFor('inquiryType', 'Choose a topic')}>
                                <select {...control('inquiryType', true)}>
                                    <option value="">Choose a topic</option>
                                    <option value="admission">Admission information</option>
                                    <option value="academic">Academic programmes</option>
                                    <option value="placement">Placement and career</option>
                                    <option value="facilities">Facilities and infrastructure</option>
                                    <option value="research">Research opportunities</option>
                                    <option value="general">General information</option>
                                    <option value="other">Other</option>
                                </select>
                            </Field>
                            <Field name="subject" label="Subject" required error={errorFor('subject', 'Enter a subject')}>
                                <input type="text" {...control('subject', true)} />
                            </Field>
                            <Field name="message" label="Message" required error={errorFor('message', 'Write your message')}>
                                <textarea rows="6" {...control('message', true)} />
                            </Field>
                            <label className="so-check">
                                <input type="checkbox" name="newsletter" checked={formData.newsletter} onChange={handleInputChange} />
                                Email me SoET news and announcements
                            </label>
                            <Turnstile
                                ref={turnstileRef}
                                siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
                                onSuccess={(token) => setTurnstileToken(token)}
                                onError={() => setStatus({ type: 'error', message: 'The security check did not load. Refresh the page to try again.' })}
                                onExpire={() => {
                                    setTurnstileToken('');
                                    setStatus({ type: 'error', message: 'The security check expired. Complete it again.' });
                                }}
                            />
                            {status.message && (
                                <p className={`so-status so-status--${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</p>
                            )}
                            {/* Keep focus in the field on press, so a blur error cannot move the button from under the tap. */}
                            <Button type="submit" disabled={isLoading} onMouseDown={(e) => e.preventDefault()}>{isLoading ? 'Sending' : 'Send message'}</Button>
                            <p className="so-meta">We use your details only to answer this enquiry.</p>
                        </form>
                    </div>

                    <aside className="so-card so-contact-list" aria-label="Phone numbers, email addresses and office hours">
                        <h2>Phone numbers</h2>
                        <dl className="so-phones">
                            {PHONES.map(([role, name, n]) => (
                                <div key={n}><dt>{role}{name && <small>{name}</small>}</dt><dd><a href={`tel:+91${n}`}>{n}</a></dd></div>
                            ))}
                        </dl>
                        <h2>Email addresses</h2>
                        <dl>{EMAILS.map(([label, email]) => <div key={email}><dt>{label}</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>)}</dl>
                        <h2>Office hours</h2>
                        <dl className="so-hours">{HOURS.map(([day, time]) => <div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
                    </aside>
                </div>
            </section>

            <Section id="department-contacts" wide title="Department contacts">
                <table className="so-table so-people">
                    <caption className="so-sr">Department phone numbers and email addresses</caption>
                    <thead><tr><th scope="col">Department</th><th scope="col">Phone</th><th scope="col">Email</th></tr></thead>
                    <tbody>
                        {DEPARTMENTS.map(([name, phone, email]) => (
                            <tr key={email}>
                                <th scope="row">{name}</th>
                                <td><a href={`tel:+91${phone.replace('-', '')}`}>+91 {phone}</a></td>
                                <td><a href={`mailto:${email}`}>{email}</a></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

            <Section
                id="location-directions"
                wide
                tone="tint"
                title="Getting here"
                intro="Samrat Vikramaditya Vishwavidyalaya Campus, Dewas Road, Ujjain, Madhya Pradesh 456010"
                action={<Button href="https://maps.google.com/?q=Vikram+University+Ujjain" target="_blank" variant="secondary">Open in Google Maps</Button>}
            >
                <div className="so-visit">
                <iframe
                    src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
                    className="so-map"
                    title="Map of the SoET campus"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                />
                <dl className="so-pairs">
                    {ROUTES.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                </dl>
                </div>
            </Section>
        </>
    );
}
