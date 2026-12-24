import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import Section from '../components/site/Section';
import Photo from '../components/site/Photo';
import { APPROVED_PROGRAMS } from '../constants/programs';
import { DEPARTMENTS } from '../constants/departments';
import { LABS } from '../constants/labs';
import { LEVELS } from '../constants/syllabus';
import { FACULTY } from '../constants/faculty';
import { PLACEMENTS } from '../constants/placements';

const SYLLABI = LEVELS.flatMap((level) => level.syllabi);
const SHOWN_PLACEMENTS = 8;

export default function Department() {
    const { slug } = useParams();
    const dept = DEPARTMENTS.find((d) => d.slug === slug);
    if (!dept) return <Navigate to="/departments" replace />;

    const programmes = APPROVED_PROGRAMS.filter((p) => dept.codes.includes(p.code));
    const lab = LABS.find((l) => l.name === dept.lab);
    // The head is shown above the list, so leave them out of it.
    const headSurname = dept.head.name.split(' ').at(-1);
    const people = FACULTY.filter((m) => (dept.staff ? dept.staff.includes(m.name) : m.deptKey === dept.deptKey)
        && m.contact !== dept.head.phone && !m.name.endsWith(headSurname));
    const placed = PLACEMENTS.filter(([, branch]) => branch === dept.placementBranch);
    const name = dept.name.toLowerCase();

    const sections = [
        { id: 'programmes', label: 'Programmes' },
        { id: 'laboratory', label: 'Laboratory' },
        { id: 'people', label: 'People' },
        ...(placed.length ? [{ id: 'graduates', label: 'Graduates' }] : []),
        { id: 'syllabus', label: 'Syllabus' },
    ];

    return (
        <>
            <SEO
                title={`${dept.name} | SOET Ujjain`}
                description={`${dept.name} at SOET, Ujjain: ${dept.summary} Programmes, laboratory, faculty and syllabus.`}
                canonicalUrl={`/departments/${dept.slug}`}
            />
            <PageBanner
                title={dept.name}
                subtitle={dept.summary}
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Departments', to: '/departments' }, { label: dept.name }]}
                photo={dept.photo}
                photoAlt={lab.alt}
            >
                <Button to="/admissions">Check eligibility</Button>
                <Button href={`tel:+91${dept.head.phone}`} variant="light">Call the head of department</Button>
            </PageBanner>
            <SubNav key={dept.slug} items={sections} />

            <Section id="programmes" wide title="Programmes">
                <table className="so-table so-programmes">
                    <caption className="so-sr">{dept.name} programmes</caption>
                    <thead>
                        <tr><th scope="col">Programme</th><th scope="col">What you study</th><th scope="col">Duration</th><th scope="col" className="so-num">Seats</th></tr>
                    </thead>
                    <tbody>
                        {programmes.map((p) => (
                            <tr key={p.code}>
                                <th scope="row">{p.name.replace(' (WP)', '')}<small>{p.program.replace('Working Professionals', 'for working professionals')}</small></th>
                                <td>{p.description}</td>
                                <td className="so-nowrap">{p.duration.toLowerCase()}</td>
                                <td className="so-num"><span className="so-only-phone">Seats: </span>{p.intake}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

            <Section id="laboratory" title="Laboratory" intro={lab.text} tone="tint">
                {lab.photo !== dept.photo && <Photo name={lab.photo} alt={lab.alt} sizes="(min-width: 900px) 60vw, 100vw" className="so-photo--wide" />}
                <ul className="so-ticks">{lab.equipment.map((item) => <li key={item}>{item}</li>)}</ul>
                {dept.research.length > 0 && <p><strong>Research interests:</strong> {dept.research.join('; ')}.</p>}
            </Section>

            <Section id="people" title="People">
                <p className="so-meta">Head of department</p>
                <p className="so-head-name">{dept.head.name}</p>
                <p><a href={`tel:+91${dept.head.phone}`}>{dept.head.phone}</a><br /><a href={`mailto:${dept.email}`}>{dept.email}</a></p>
                {people.length > 0 && (
                    <ul className="so-callers">
                        {people.map((m) => (
                            <li key={m.contact}>
                                <div><strong>{m.name}</strong><span>{m.qualification}</span></div>
                                <a href={`tel:${m.contact}`} aria-label={`Call ${m.name} on ${m.contact}`}>{m.contact}</a>
                            </li>
                        ))}
                    </ul>
                )}
            </Section>

            {placed.length > 0 && (
                <Section
                    id="graduates"
                    title="Where graduates work"
                    tone="tint"
                    action={<Button to="/placement-cell#placement-record" variant="secondary">All placements</Button>}
                >
                    <table className="so-table so-people">
                        <caption className="so-sr">{dept.name} graduates and their employers</caption>
                        <thead><tr><th scope="col">Employer or role</th><th scope="col">Graduate</th></tr></thead>
                        <tbody>
                            {placed.slice(0, SHOWN_PLACEMENTS).map(([graduate, , employer]) => <tr key={graduate}><th scope="row">{employer}</th><td>{graduate}</td></tr>)}
                        </tbody>
                    </table>
                </Section>
            )}

            <Section id="syllabus" title="Syllabus" intro={`Files published for ${name} so far.`}>
                <ul className="so-dept-files">
                    {programmes.map((p) => {
                        const files = SYLLABI.find((s) => s.code === p.code)?.semesters.filter((s) => s.url) || [];
                        return (
                            <li key={p.code}>
                                <h3>{p.name.replace(' (WP)', ' (working professionals)')}<small>{p.program.startsWith('M.Tech') ? 'M.Tech' : p.program}</small></h3>
                                {files.length ? (
                                    <ul className="so-files">
                                        {files.map((f) => (
                                            <li key={f.name}>
                                                <a href={f.url} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} syllabus for ${p.name}, opens in a new tab`}>{f.name}</a>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="so-meta">Not online yet. <a href={`mailto:${dept.email}`}>Ask the department</a>.</p>}
                            </li>
                        );
                    })}
                </ul>
            </Section>

            <Section id="other-departments" title="Other departments" tone="tint">
                <ul className="so-dept-links">
                    {DEPARTMENTS.filter((d) => d.slug !== dept.slug).map((d) => <li key={d.slug}><Link to={`/departments/${d.slug}`}>{d.name}</Link></li>)}
                </ul>
            </Section>
        </>
    );
}
