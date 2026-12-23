import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Button from '../components/Button';
import FAQSection from '../components/FAQSection';
import Photo from '../components/site/Photo';
import ProgrammeTable from '../components/site/ProgrammeTable';
import Section from '../components/site/Section';
import { APPLY_URL, MAIN_PHONE } from '../constants/contacts';
import { DEPARTMENTS } from '../constants/departments';
import { PLACEMENTS } from '../constants/placements';
import useTabs from '../components/site/useTabs';
import { PlacementRoll } from '../components/site/Placements';
import {
    APPROVED_PROGRAMS, BTECH_PROGRAMS, DIPLOMA_PROGRAMS, MTECH_PROGRAMS, WORKING_PROFESSIONALS_PROGRAMS,
} from '../constants/programs';
import { getAnnouncements } from '../services/announcement.service.js';

const QUICK_LINKS = [
    { to: '/admissions', icon: 'fa-user-graduate', title: 'Admissions' },
    { href: 'https://vikram.mponline.gov.in/', icon: 'fa-credit-card', title: 'Pay fees and enrol' },
    { href: 'https://btechresults.vikramuniv.ac.in/public/index.php', icon: 'fa-square-poll-vertical', title: 'Exam results' },
    { to: '/syllabus', icon: 'fa-book-open', title: 'Syllabus' },
    { to: '/faculty', icon: 'fa-users', title: 'Faculty directory' },
    { to: '/login', icon: 'fa-right-to-bracket', title: 'Portal login' },
];

const FIGURES = [
    ['1957', 'University founded'],
    ['2011', 'SoET established'],
    [APPROVED_PROGRAMS.length, 'AICTE-approved programmes'],
    [PLACEMENTS.length, 'Placements on record'],
];

const LEVELS = {
    btech: { label: 'B.Tech', programmes: BTECH_PROGRAMS },
    mtech: { label: 'M.Tech', programmes: MTECH_PROGRAMS },
    working: { label: 'M.Tech for working professionals', programmes: WORKING_PROFESSIONALS_PROGRAMS },
    diploma: { label: 'Diploma', programmes: DIPLOMA_PROGRAMS },
};

const FAQ_ITEMS = [
    {
        question: 'Is SoET a government engineering college?',
        answer: 'SOET, the School of Engineering and Technology at Samrat Vikramaditya University, Ujjain, is a government university engineering institute offering AICTE-approved technical education, experienced faculty, and practical learning opportunities.',
    },
    {
        question: 'Which B.Tech and M.Tech branches can I study?',
        answer: 'SOET offers B.Tech and M.Tech engineering programs in Computer Science, Electronics & Computer Science, AI & Data Science, Mechanical, Civil, Agricultural, and Electrical Engineering, subject to the current academic session and approved intake.',
    },
    {
        question: 'How does admission work?',
        answer: 'Applicants should follow the current MPDTE counselling process for eligible B.Tech admissions, including JEE Main requirements where applicable. M.Tech applicants should check GATE and university admission rules, eligibility, deadlines, and official notices for the relevant academic session.',
    },
    {
        question: 'Why study engineering here?',
        answer: 'SOET combines government university infrastructure, an accessible central Ujjain location, affordable public-university fees, academic excellence, modern laboratories, and placement and incubation support for engineering students in Madhya Pradesh.',
    },
];

const SCHEMA = [
    {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'School of Engineering and Technology, Samrat Vikramaditya University',
        description: 'Official overview of SOET engineering education, programmes, facilities, and student support in Ujjain.',
        url: 'https://soet.ac.in/',
    },
    {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
    },
];

function LatestNotices() {
    const [state, setState] = useState({ status: 'loading', items: [] });

    useEffect(() => {
        let live = true;
        getAnnouncements()
            .then((res) => live && setState({ status: 'ready', items: (res.data?.data || []).slice(0, 4) }))
            .catch(() => live && setState({ status: 'error', items: [] }));
        return () => { live = false; };
    }, []);

    return (
        <div className="so-notices">
            <h2>Latest notices</h2>
            {state.status === 'loading' && <p role="status">Loading notices</p>}
            {state.status === 'error' && <p>Notices could not be loaded. Try the announcements page in a minute.</p>}
            {state.status === 'ready' && state.items.length === 0 && <p>There are no notices right now. New ones appear here first.</p>}
            {state.items.length > 0 && (
                <ul>
                    {state.items.map((n) => (
                        <li key={n._id}>
                            <Link to="/announcements">{n.title}</Link>
                            {n.publishAt && (
                                <time dateTime={n.publishAt}>
                                    {new Date(n.publishAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </time>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            <Button to="/announcements" variant="light" size="small">All announcements</Button>
        </div>
    );
}

function QuickLink({ to, href, icon, title }) {
    const body = <><i className={`fas ${icon}`} aria-hidden="true"></i><span>{title}</span></>;
    return to
        ? <Link to={to}>{body}</Link>
        : <a href={href} target="_blank" rel="noopener noreferrer">{body}<span className="so-sr"> (opens in a new tab)</span></a>;
}

export default function Home() {
    const { active, tabProps, panelProps } = useTabs(Object.keys(LEVELS), 'level');

    return (
        <>
            <SEO
                title="SOET Samrat Vikramaditya University | Top Government Engineering College in Ujjain, MP"
                description="Explore B.Tech & M.Tech courses at SOET Samrat Vikramaditya University, the leading AICTE-approved government engineering college in Ujjain, Madhya Pradesh."
                keywords="Engineering colleges in Ujjain, Engineering colleges in MP, Government engineering college in Ujjain, SOET Samrat Vikramaditya University"
                canonicalUrl="/"
                schemaData={SCHEMA}
            />

            <section className="so-hero" aria-labelledby="hero-title">
                <Photo name="campus-front" alt="" eager sizes="100vw" className="so-hero__photo" />
                <div className="so-wrap so-hero__text">
                    <h1 id="hero-title">Study engineering in Ujjain</h1>
                    <p>
                        The School of Engineering &amp; Technology is a teaching department of Samrat Vikramaditya
                        University, Ujjain, offering B.Tech, M.Tech and diploma programmes.
                    </p>
                    <div className="so-actions">
                        <Button href={APPLY_URL} target="_blank">Apply now</Button>
                        <Button to="/departments" variant="light">Explore departments</Button>
                    </div>
                </div>
            </section>

            <section className="so-figures" aria-label="SoET in figures">
                <ul className="so-wrap">
                    {FIGURES.map(([value, label]) => <li key={label}><strong>{value}</strong>{label}</li>)}
                </ul>
            </section>

            <nav className="so-quick" aria-label="Student services">
                <ul className="so-wrap">
                    {QUICK_LINKS.map((q) => <li key={q.title}><QuickLink {...q} /></li>)}
                </ul>
            </nav>

            <section aria-labelledby="welcome-title">
                <div className="so-wrap so-welcome">
                    <div className="so-welcome__text">
                        <h2 id="welcome-title">An engineering school inside a government university</h2>
                        <p>
                            SoET teaches computer science, electronics, mechanical, civil, electrical and agricultural
                            engineering at the NAAC-accredited Samrat Vikramaditya University. Students learn in
                            departmental laboratories and get placement and incubation support.
                        </p>
                        <div className="so-mission">
                            <div>
                                <h3>Our vision</h3>
                                <p>To develop a technical culture through quality technical education, current knowledge and practical skills.</p>
                            </div>
                            <div>
                                <h3>Our mission</h3>
                                <p>To prepare students for the engineering profession, develop their leadership and instil social and moral values.</p>
                            </div>
                        </div>
                        <div className="so-actions">
                            <Button to="/about" variant="secondary">About SoET</Button>
                        </div>
                    </div>
                    <LatestNotices />
                </div>
            </section>

            <Section id="departments" wide title="Departments" intro="Each department has its own programmes, faculty and laboratory." tone="tint">
                <ul className="so-depts">
                    {DEPARTMENTS.map((d) => (
                        <li key={d.slug}>
                            <Photo name={d.photo} alt="" sizes="(min-width: 700px) 30vw, 100vw" />
                            <div>
                                <h3><Link to={`/departments/${d.slug}`}>{d.name}</Link></h3>
                                <p>{d.summary}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section
                id="programmes"
                wide
                title="Choose your programme"
                intro="Every programme is approved by AICTE. Seats are the sanctioned intake for each year."
            >
                <div className="so-tabs" role="tablist" aria-label="Programme level">
                    {Object.entries(LEVELS).map(([id, level]) => (
                        <button key={id} {...tabProps(id)}>{level.label} <span>{level.programmes.length}</span></button>
                    ))}
                </div>
                <div {...panelProps}>
                    <ProgrammeTable programmes={LEVELS[active].programmes} caption={`${LEVELS[active].label} programmes`} />
                </div>
                <div className="so-actions">
                    <Button to="/admissions">Check eligibility</Button>
                    <Button to="/syllabus" variant="secondary">Download a syllabus</Button>
                </div>
            </Section>

            <section className="so-campus" aria-labelledby="campus-title">
                <Photo name="survey-field" alt="Civil engineering students using a theodolite on a tripod during a field survey" sizes="(min-width: 900px) 60vw, 100vw" className="so-campus__lead" />
                <div className="so-campus__text">
                    <h2 id="campus-title">Learn it by doing it</h2>
                    <p>
                        Survey the campus with a theodolite, test materials in the civil lab, wire up trainer kits in
                        electronics. Six departments run their own laboratories, alongside a library, an auditorium,
                        sports grounds and a hostel.
                    </p>
                    <Button to="/facilities" variant="light">Tour the facilities</Button>
                </div>
                <Photo name="civil-samples" alt="Students gathered around a tray of mineral samples in the civil engineering lab" sizes="(min-width: 900px) 33vw, 50vw" />
                <Photo name="computer-lab-desks" alt="Students working at desktop computers in the computer lab" sizes="(min-width: 900px) 33vw, 50vw" />
                <Photo name="auditorium" alt="Rows of red seats in the university auditorium" sizes="(min-width: 900px) 33vw, 100vw" />
            </section>

            <Section
                id="placements"
                title="Where graduates work"
                intro="The Training and Placement Cell runs campus drives, mock interviews and industry sessions."
                action={<Button to="/placement-cell" variant="secondary">About placements</Button>}
            >
                <PlacementRoll />
            </Section>

            <section className="so-society" aria-labelledby="society-title">
                <Photo name="code-meet" alt="A full classroom at a Code_d_Code Society meeting" sizes="(min-width: 900px) 50vw, 100vw" />
                <div className="so-society__text">
                    <img src="/assets/photos/code-d-code.webp" alt="" width="224" height="224" loading="lazy" />
                    <h2 id="society-title">Code_d_Code Society</h2>
                    <p>
                        The student coding society has more than 100 members. They run workshops and hackathons, build
                        projects together, and made this website.
                    </p>
                    <Button href="https://www.codedcode.tech/society" target="_blank" variant="light">Visit the society</Button>
                </div>
            </section>

            <section className="so-cta" aria-labelledby="cta-title">
                <div className="so-wrap">
                    <div>
                        <h2 id="cta-title">Thinking of joining SoET?</h2>
                        <p>Check that you qualify, see which documents to bring and speak to someone who takes admission calls.</p>
                    </div>
                    <div className="so-actions">
                        <Button to="/admissions">Admission guide</Button>
                        <Button href={`tel:${MAIN_PHONE.tel}`} variant="light">Call {MAIN_PHONE.label}</Button>
                    </div>
                </div>
            </section>

            <FAQSection id="faq" title="Questions about SoET" items={FAQ_ITEMS} tone="tint" />
        </>
    );
}
