import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import FAQSection from '../components/FAQSection';
import Section from '../components/site/Section';
import {
    ADMISSION_CONTACTS, APPLY_URL, FEES_URL, MAIN_PHONE, UNIVERSITY_ADMISSIONS_URL, WHATSAPP_URL,
} from '../constants/contacts';
import { BTECH_PROGRAMS, DIPLOMA_PROGRAMS, MTECH_PROGRAMS, WORKING_PROFESSIONALS_PROGRAMS } from '../constants/programs';

const seats = (programmes) => programmes.reduce((sum, p) => sum + p.intake, 0);

const SUBNAV_ITEMS = [
    { id: 'eligibility', label: 'Eligibility' },
    { id: 'how-to-apply', label: 'How to apply' },
    { id: 'documents', label: 'Documents' },
    { id: 'fees', label: 'Fees' },
    { id: 'ask', label: 'Ask someone' },
    { id: 'admissions-faq', label: 'Questions' },
];

const LEVELS = [
    {
        level: 'B.Tech',
        to: '/programs#btech-programs',
        rules: ['12th pass with physics, chemistry and mathematics', 'At least 45% marks (40% for reserved categories)', 'A valid entrance exam score (JEE Main or state CET)'],
        duration: '4 years',
        seats: seats(BTECH_PROGRAMS),
    },
    {
        level: 'B.Tech, direct to second year',
        to: '/programs#btech-programs',
        rules: ['Lateral entry in civil, mechanical, electrical, agricultural, electronics & communication, and electronics & computer science', 'Eligibility follows the DTE rules for the year'],
        duration: 'Joins year 2',
    },
    {
        level: 'M.Tech',
        to: '/programs#mtech-programs',
        rules: ['B.Tech or B.E. in a relevant discipline', 'At least 50% marks (45% for reserved categories)', 'A valid GATE score is preferred'],
        duration: '2 years',
        seats: seats(MTECH_PROGRAMS),
    },
    {
        level: 'M.Tech for working professionals',
        to: '/programs#mtech-working-professionals',
        rules: ['For practising engineers, with weekend and evening classes', 'Call us to check the degree and work experience you need'],
        duration: '2 years',
        seats: seats(WORKING_PROFESSIONALS_PROGRAMS),
    },
    {
        level: 'Diploma',
        to: '/programs#diploma-programs',
        rules: ['Eligibility follows the DTE rules for the year', 'Call us to check before you register'],
        duration: '3 years',
        seats: seats(DIPLOMA_PROGRAMS),
    },
];

const STEPS = [
    ['Sit the entrance exam', 'Take the exam your programme asks for, such as JEE Main or GATE.'],
    ['Register online', 'Create your registration on the DTE Madhya Pradesh counselling portal.'],
    ['Attend counselling', 'Choose your programmes and wait for seat allotment.'],
    ['Report to SoET', 'Bring your original documents, have them checked and pay the fee.'],
];

const DOCUMENTS = [
    ['Mark sheets', '10th, 12th and, for M.Tech, every year of your degree'],
    ['Online registration receipt', 'From the DTE counselling portal'],
    ['Transfer certificate (TC)', 'From your last school or college'],
    ['Migration certificate', 'From your last board or university'],
    ['Category certificates, if you are claiming one', 'Income, caste, domicile, EWS or TFW (tuition fee waiver)'],
    ['Grade conversion document, if you have grades', 'Your board or university’s conversion of grades to a percentage'],
];

const FAQS = [
    {
        question: 'Can I apply without a JEE Main score?',
        answer: 'Counselling asks for a valid entrance exam score. The university’s own course list also shows 12th with physics, chemistry and mathematics as a route into B.Tech, so call us before you rule yourself out.',
    },
    {
        question: 'I studied biology or agriculture in 12th. Can I apply?',
        answer: 'The university lists agricultural engineering as open to students with physics, chemistry and biology, or agriculture, in 12th. The other B.Tech branches ask for mathematics.',
    },
    {
        question: 'What if I miss the main counselling rounds?',
        answer: 'Seats that are still empty are filled through college-level counselling (CLC). You register online, then report to SoET in person on the day given in the university’s notice.',
    },
    {
        question: 'Where are the official dates?',
        answer: 'On the DTE counselling portal and the university’s admissions page. Requirements can change each year, so check the current notice before you apply.',
    },
];

const SCHEMA = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
};

export default function Admissions() {
    return (
        <>
            <SEO
                title="B.Tech & M.Tech Admissions | Engineering Colleges in Ujjain & MP - SOET Samrat Vikramaditya University"
                description="Eligibility, application steps, documents and admission contacts for B.Tech, M.Tech and diploma programmes at SOET, a government engineering college in Ujjain, Madhya Pradesh."
                keywords="B.Tech admission Ujjain, M.Tech admission Madhya Pradesh, SOET Samrat Vikramaditya University admission, engineering admission Ujjain"
                canonicalUrl="/admissions"
                schemaData={SCHEMA}
            />
            <PageBanner
                title="Admissions"
                subtitle="Check that you qualify, see what to bring, and talk to someone who can help."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Admissions' }]}
                photo="campus-front"
                photoAlt="The front of the SoET building in Ujjain"
            >
                <Button href={APPLY_URL} target="_blank">Apply on the DTE portal</Button>
                <Button href={`tel:${MAIN_PHONE.tel}`} variant="light">Call {MAIN_PHONE.label}</Button>
            </PageBanner>
            <SubNav items={SUBNAV_ITEMS} />

            <Section id="eligibility" wide title="Can I apply?" intro="Find the level you want to join.">
                <table className="so-table so-levels">
                    <caption className="so-sr">Eligibility by level</caption>
                    <thead>
                        <tr><th scope="col">Level</th><th scope="col">What you need</th><th scope="col">Length</th><th scope="col" className="so-num">Seats a year</th></tr>
                    </thead>
                    <tbody>
                        {LEVELS.map((l) => (
                            <tr key={l.level}>
                                <th scope="row"><Link to={l.to}>{l.level}</Link></th>
                                <td><ul>{l.rules.map((r) => <li key={r}>{r}</li>)}</ul></td>
                                <td className="so-nowrap">{l.duration}</td>
                                <td className="so-num">{l.seats ? <><span className="so-only-phone">Seats: </span>{l.seats}</> : <span className="so-not-phone">Vacant seats</span>}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

            <Section
                id="how-to-apply"
                tone="dark"
                title="How to apply"
                intro="Admission follows the Madhya Pradesh DTE counselling process."
                action={<Button href={APPLY_URL} target="_blank">Apply on the DTE portal</Button>}
            >
                <ol className="so-steps">
                    {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
                </ol>
                <p className="so-notice">
                    <strong>Dates change every year.</strong> The last college-level round for 2026–27 was scheduled to 14 August 2026.
                    New dates appear on the DTE portal and the{' '}
                    <a href={UNIVERSITY_ADMISSIONS_URL} target="_blank" rel="noopener noreferrer">university’s admissions page<span className="so-sr"> (opens in a new tab)</span></a>.
                </p>
            </Section>

            <Section id="documents" title="What to bring" intro="Bring the originals, two sets of photocopies and three passport-size photos.">
                <dl className="so-documents">
                    {DOCUMENTS.map(([name, note]) => <div key={name}><dt>{name}</dt><dd>{note}</dd></div>)}
                </dl>
                <p className="so-meta">From the university’s counselling notice for 2026–27. Check the current notice before you travel.</p>
            </Section>

            <Section
                id="fees"
                title="Fees"
                tone="tint"
                action={<Button href={FEES_URL} target="_blank" variant="secondary">Pay on MPOnline</Button>}
            >
                <div className="so-prose">
                    <p>
                        Fee amounts are not listed on this site yet. Call or message us for this year’s figure for your
                        programme before you go to counselling, because the fee is due when you report to SoET.
                    </p>
                    <p>
                        If you qualify under the tuition fee waiver (TFW) or EWS category, say so when you call and bring the
                        certificate with you.
                    </p>
                </div>
            </Section>

            <Section
                id="ask"
                title="Ask someone"
                intro="These staff members take admission calls for B.Tech and M.Tech."
                action={<Button href={WHATSAPP_URL} target="_blank" variant="secondary">Ask on WhatsApp</Button>}
            >
                <p className="so-big-links"><a href={`tel:${MAIN_PHONE.tel}`}>{MAIN_PHONE.label}</a></p>
                <ul className="so-callers">
                    {ADMISSION_CONTACTS.map(([name, dept, phone]) => (
                        <li key={phone}>
                            <div><strong>{name}</strong><span>{dept}</span></div>
                            <a href={`tel:+91${phone}`} aria-label={`Call ${name} on ${phone}`}>{phone}</a>
                        </li>
                    ))}
                </ul>
            </Section>

            <FAQSection id="admissions-faq" title="Admissions questions" items={FAQS} tone="tint" />
        </>
    );
}
