import React from 'react';
import { useLocation } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import Section from '../components/site/Section';
import ProgrammeTable from '../components/site/ProgrammeTable';
import {
    APPROVED_PROGRAMS, BTECH_PROGRAMS, DIPLOMA_PROGRAMS, MTECH_PROGRAMS, WORKING_PROFESSIONALS_PROGRAMS,
} from '../constants/programs';

const SUBNAV_ITEMS = [
    { id: 'btech-programs', label: 'B.Tech' },
    { id: 'mtech-programs', label: 'M.Tech' },
    { id: 'mtech-working-professionals', label: 'Working professionals' },
    { id: 'diploma-programs', label: 'Diploma' },
];

const LEVELS = [
    { id: 'btech-programs', title: 'B.Tech', intro: 'Four-year undergraduate degrees.', programmes: BTECH_PROGRAMS },
    { id: 'mtech-programs', title: 'M.Tech', intro: 'Two-year postgraduate degrees, with 18 seats each.', programmes: MTECH_PROGRAMS },
    { id: 'mtech-working-professionals', title: 'M.Tech for working professionals', intro: 'Weekend and evening classes for practising engineers.', programmes: WORKING_PROFESSIONALS_PROGRAMS },
    { id: 'diploma-programs', title: 'Diploma in engineering', intro: 'Three-year diplomas, newly introduced.', programmes: DIPLOMA_PROGRAMS },
];

export default function Academics() {
    const { pathname } = useLocation();
    const isProgramsRoute = pathname === '/programs' || pathname === '/courses';
    const canonicalPath = isProgramsRoute ? pathname : '/academics';

    return (
        <>
            <SEO
                title="B.Tech & M.Tech Programs | Engineering Courses at SOET Samrat Vikramaditya University, Ujjain"
                description="Explore B.Tech and M.Tech engineering courses at SOET Samrat Vikramaditya University in Ujjain, Madhya Pradesh."
                keywords="B.Tech colleges in Ujjain, M.Tech colleges in Madhya Pradesh, SOET Samrat Vikramaditya University, engineering courses Ujjain"
                canonicalUrl={canonicalPath}
                schemaData={[
                    {
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: 'Engineering Programs at SOET Ujjain',
                        url: 'https://soet.ac.in/academics',
                        isPartOf: {
                            '@type': 'WebSite',
                            name: 'SOET - School of Engineering and Technology',
                        },
                        breadcrumb: {
                            '@type': 'BreadcrumbList',
                            itemListElement: [
                                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://soet.ac.in/' },
                                { '@type': 'ListItem', position: 2, name: 'Academics', item: 'https://soet.ac.in/academics' },
                            ],
                        },
                    },
                ]}
            />
            <PageBanner
                title="Programmes"
                subtitle={`${APPROVED_PROGRAMS.length} AICTE-approved programmes, from three-year diplomas to M.Tech degrees for working engineers.`}
                breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Programmes' }]}
                photo="workshop-c"
                photoAlt="Students in a classroom during a one-week programming workshop"
            />
            <SubNav items={SUBNAV_ITEMS} />

            {LEVELS.map((level, i) => (
                <Section key={level.id} id={level.id} wide title={level.title} intro={level.intro} tone={i % 2 ? 'tint' : 'plain'}>
                    <ProgrammeTable programmes={level.programmes} caption={`${level.title} programmes`} />
                </Section>
            ))}

            <Section id="apply" tone="dark" title="Found your programme?" intro="Next, check that you qualify and see which documents to bring.">
                <div className="so-actions">
                    <Button to="/admissions">Check eligibility</Button>
                    <Button to="/syllabus" variant="light">Download a syllabus</Button>
                </div>
            </Section>
        </>
    );
}
