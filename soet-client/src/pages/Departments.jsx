import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import Section from '../components/site/Section';
import Photo from '../components/site/Photo';
import { DEPARTMENTS } from '../constants/departments';
import { LABS } from '../constants/labs';

export default function Departments() {
    return (
        <>
            <SEO
                title="Engineering Departments | SOET Ujjain"
                description="Six engineering departments at SOET, Samrat Vikramaditya University, Ujjain: programmes, staff, laboratories, placements and syllabus for each."
                canonicalUrl="/departments"
            />
            <PageBanner
                title="Departments"
                subtitle="Pick a subject to see its programmes, people, laboratory and syllabus in one place."
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Departments' }]}
            />
            <Section id="all-departments" wide title="Choose a department">
                <ul className="so-depts">
                    {DEPARTMENTS.map((d) => (
                        <li key={d.slug}>
                            <Photo name={d.photo} alt={LABS.find((l) => l.name === d.lab)?.alt || ''} sizes="(min-width: 700px) 30vw, 100vw" />
                            <h3><Link to={`/departments/${d.slug}`}>{d.name}</Link></h3>
                            <p>{d.summary}</p>
                            <p className="so-meta">{d.codes.length} {d.codes.length === 1 ? 'programme' : 'programmes'}</p>
                        </li>
                    ))}
                </ul>
                <p>Dairy technology is offered too. See it on the <Link to="/programs#btech-programs">programmes page</Link>.</p>
            </Section>
        </>
    );
}
