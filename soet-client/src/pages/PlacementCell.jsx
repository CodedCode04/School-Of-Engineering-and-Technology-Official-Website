import React from 'react';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import Section from '../components/site/Section';
import { PlacementRoll, PlacementTable, RecruiterList } from '../components/site/Placements';

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'Placement cell' }];

const SUBNAV_ITEMS = [
    { id: 'placement-highlights', label: 'Graduates' },
    { id: 'placement-record', label: 'All placements' },
    { id: 'placement-overview', label: 'What the cell does' },
    { id: 'recruitment-process', label: 'Process' },
    { id: 'tpo-structure', label: 'Team' },
    { id: 'placement-contact', label: 'Contact' },
];

const SUPPORT = [
    ['Career counselling', 'Personal guidance on career paths, higher studies, and government and PSU jobs'],
    ['Industry training', 'Workshops, webinars and skills sessions with corporate partners'],
    ['Campus recruitment', 'Placement drives and job fairs with companies and recruiters'],
    ['Internships and projects', 'Industry internships and live projects that build practical experience'],
];

const PROCESS = [
    ['Register and complete your profile', 'Create a portal account and fill in your academic record and skills.'],
    ['Get verified', 'Faculty and the placement cell check your records and eligibility.'],
    ['Train and prepare', 'Attend career sessions, skills workshops and mock interviews.'],
    ['Interview and receive offers', 'Shortlisted students attend campus drives and receive offers and referrals.'],
];

const TEAM = [
    { name: 'Mr. Chetan Gurjar', role: 'Head, Training and Placement Cell', dept: 'Civil Engineering', phone: '9179246393' },
    { name: 'Mr. Raghunandan Singh Baghel', role: 'Assisting professor', dept: 'Electrical Engineering', phone: '8839593759' },
    { name: 'Mr. Dwarika Prasad Jaiswal', role: 'Assisting professor', dept: 'Mechanical Engineering', phone: '8103098535' },
    { name: 'Mritunjay Tiwari', role: 'Student head', email: 'piyushmritunjay@gmail.com' },
    { name: 'Swapnil Soni', role: 'Assisting student', email: 'workvaathi@gmail.com' },
    { name: 'Yatharth Tiwari', role: 'Assisting student', email: 'yatharth395@gmail.com' },
];

export default function PlacementCell() {
    return (
        <>
            <SEO
                title="Training & Placement Cell | SOET Samrat Vikramaditya University, Ujjain"
                description="Explore the Training & Placement Cell at SOET, Ujjain: career counselling, industry training, campus recruitment drives, internships, notable placements, and recruiting partners."
                keywords="SOET placement cell, SOET Ujjain placements, engineering placements Ujjain, campus recruitment SOET, training and placement SOET"
                canonicalUrl="/placement-cell"
            />
            <PageBanner
                title="Training and Placement Cell"
                subtitle="We prepare students for work and bring recruiters to campus."
                breadcrumbs={BREADCRUMBS}
                photo="auditorium-audience"
                photoAlt="Students and staff listening to a speaker in the university auditorium"
            />
            <SubNav items={SUBNAV_ITEMS} />

            <Section
                id="placement-highlights"
                title="Where graduates work"
                intro="The cell has worked with over 35 recruiting partners."
            >
                <PlacementRoll />
                <RecruiterList />
            </Section>

            <Section
                id="placement-record"
                wide
                title="Every placement on record"
                intro={<>As published on the <a href="https://vikramuniv.ac.in/page/school-of-engineering-and-technology" target="_blank" rel="noopener noreferrer">university’s SoET page<span className="so-sr"> (opens in a new tab)</span></a>.</>}
                tone="tint"
            >
                <PlacementTable />
            </Section>

            <Section id="placement-overview" title="What the cell does">
                <dl className="so-pairs">
                    {SUPPORT.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                </dl>
                <p>The three-day job fair in May 2023 drew 750 participants.</p>
            </Section>

            <Section
                id="recruitment-process"
                tone="dark"
                title="From profile to offer"
                action={<Button to="/register/student" variant="light">Create a student account</Button>}
            >
                <ol className="so-steps">
                    {PROCESS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
                </ol>
            </Section>

            <Section id="tpo-structure" wide title="The team">
                <table className="so-table so-people">
                    <caption className="so-sr">Training and Placement Cell team</caption>
                    <thead>
                        <tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Department</th><th scope="col">Contact</th></tr>
                    </thead>
                    <tbody>
                        {TEAM.map((m) => (
                            <tr key={m.name}>
                                <th scope="row">{m.name}</th>
                                <td>{m.role}</td>
                                <td>{m.dept || 'Student'}</td>
                                <td>
                                    {m.phone
                                        ? <a href={`tel:${m.phone}`} aria-label={`Call ${m.name} on ${m.phone}`}>{m.phone}</a>
                                        : <a href={`mailto:${m.email}`} aria-label={`Email ${m.name} at ${m.email}`}>{m.email}</a>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

            <Section
                id="placement-contact"
                tone="tint"
                title="Hire from SoET"
                intro="Recruiters can write to the Training and Placement Officer to plan a campus drive or share an opening. Students can use the same address for placement help."
            >
                <p className="so-big-links">
                    <a href="mailto:tpo@soet.ac.in">tpo@soet.ac.in</a>
                    <a href="tel:+919893295134">+91 98932 95134</a>
                </p>
            </Section>
        </>
    );
}
