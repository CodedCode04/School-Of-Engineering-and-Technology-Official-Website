import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import Section from '../components/site/Section';
import Photo from '../components/site/Photo';
import { FACULTY } from '../constants/faculty';

const SUBNAV_ITEMS = [
    { id: 'overview', label: 'Overview' },
    { id: 'journey', label: 'History' },
    { id: 'leadership', label: 'Leadership' },
    { id: 'faculty', label: 'Faculty' },
    { id: 'research', label: 'Research' },
    { id: 'alumni', label: 'Alumni' },
];

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'About and faculty' }];

const VALUES = [
    ['Quality education', 'Current knowledge taught alongside practical skills'],
    ['Leadership', 'Students learn to lead teams and projects'],
    ['Social values', 'Social and moral responsibility in professional life'],
    ['National heritage', 'Pride in the country’s heritage and culture'],
    ['Professional excellence', 'Graduates who meet a high technical standard'],
];

const JOURNEY = [
    { year: '1957', title: 'The university is founded', text: 'Samrat Vikramaditya Vishwavidyalaya is established, laying the foundation for engineering education in the region.' },
    { year: '1960s', title: 'Engineering programmes launch', text: 'Core disciplines are introduced, including civil, mechanical and electrical engineering.' },
    { year: '1990s', title: 'Computing arrives', text: 'Computer science and electronics programmes are added.' },
    { year: '2000s', title: 'New laboratories', text: 'Modern laboratories and research facilities are developed.' },
    { year: '2011', title: 'SoET is established', text: 'The School of Engineering & Technology becomes a University Teaching Department under the faculty of engineering.' },
    { year: '2020s', title: 'AI and IoT in the curriculum', text: 'Artificial intelligence, the Internet of Things and other current technologies enter teaching and research.' },
];

const HODS = [
    { name: 'Prof. Ashish Suryavanshi', dept: 'Electronics and Computer Science', text: 'AI and machine learning' },
    { name: 'Prof. Amit Thakur', dept: 'Electronics & Communication Engineering', text: 'Communication systems, VLSI design and embedded systems' },
    { name: 'Prof. Khemraj Bairagi', dept: 'Mechanical Engineering', text: 'Advanced manufacturing and automation' },
    { name: 'Prof. Rajesh Chouhan', dept: 'Civil Engineering', text: 'Structural engineering and infrastructure' },
    { name: 'Prof. Raghunandan Bhagel', dept: 'Electrical Engineering', text: 'Power systems and renewable energy' },
    { name: 'Prof. Dr. Sachin Sironiya', dept: 'Agricultural Engineering', text: 'Sustainable farming and agricultural automation' },
];

const DEPARTMENTS = [
    { key: 'all', label: 'All' },
    { key: 'ece', label: 'Electronics and communication' },
    { key: 'mechanical', label: 'Mechanical' },
    { key: 'civil', label: 'Civil' },
    { key: 'electrical', label: 'Electrical' },
    { key: 'others', label: 'Sciences and others' },
];

const RESEARCH = [
    ['Structural engineering', 'Structural design and analysis'],
    ['Renewable energy', 'Sustainable energy and green technology'],
    ['Power system automation', 'Smart grids and automated power systems'],
    ['Digital communication', 'Communication systems and protocols'],
    ['VLSI design', 'Very large scale integration and chip design'],
    ['Wireless sensor networks', 'IoT and sensor networks'],
    ['Thermal engineering', 'Heat transfer and thermal optimisation'],
    ['IoT and automation', 'Connected devices and industrial automation'],
];

function FacultyDirectory() {
    const [dept, setDept] = useState('all');
    const [params] = useSearchParams();
    const asked = params.get('q') || '';
    const [query, setQuery] = useState(asked);
    useEffect(() => { setQuery(asked); setDept('all'); }, [asked]);

    const matches = useMemo(() => {
        const q = query.trim().toLowerCase();
        return FACULTY.filter((m) => (dept === 'all' || m.deptKey === dept)
            && (!q || [m.name, m.department, m.qualification].some((v) => v.toLowerCase().includes(q))));
    }, [dept, query]);

    return (
        <>
            <div className="so-filter">
                <label className="so-search">
                    <span>Search by name, department or qualification</span>
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
                </label>
                <div className="so-tabs" role="group" aria-label="Filter by department">
                    {DEPARTMENTS.map(({ key, label }) => (
                        <button key={key} type="button" aria-pressed={dept === key} onClick={() => setDept(key)}>
                            {label} <span>{key === 'all' ? FACULTY.length : FACULTY.filter((m) => m.deptKey === key).length}</span>
                        </button>
                    ))}
                </div>
            </div>
            <p className="so-sr" role="status">{matches.length} faculty members shown</p>
            {matches.length > 0 ? (
                <table className="so-table so-people">
                    <caption className="so-sr">Faculty directory</caption>
                    <thead>
                        <tr>
                            <th scope="col">Name</th>
                            <th scope="col">Department</th>
                            <th scope="col">Qualification</th>
                            <th scope="col">Experience</th>
                            <th scope="col">Phone</th>
                        </tr>
                    </thead>
                    <tbody>
                        {matches.map((m) => (
                            <tr key={m.contact}>
                                <th scope="row">{m.name}{m.designation && <small>{m.designation}</small>}</th>
                                <td>{m.department}</td>
                                <td>{m.qualification}</td>
                                <td className="so-nowrap">{m.experience}</td>
                                <td className="so-nowrap"><a href={`tel:${m.contact}`} aria-label={`Call ${m.name} on ${m.contact}`}>{m.contact}</a></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <div className="so-empty">
                    <p>No faculty member matches “{query}”{dept !== 'all' && ' in this department'}.</p>
                    <Button variant="secondary" size="small" onClick={() => { setQuery(''); setDept('all'); }}>Show everyone</Button>
                </div>
            )}
        </>
    );
}

export default function About() {
    return (
        <>
            <SEO
                title="About SOET | Premier Government Engineering Institute at Samrat Vikramaditya University, Ujjain"
                description="Learn about SOET, its faculty, leadership, research, and engineering education at Samrat Vikramaditya University in Ujjain."
                keywords="about SOET, government engineering institute Ujjain, Samrat Vikramaditya University faculty"
                canonicalUrl="/about"
                schemaData={{
                    '@context': 'https://schema.org',
                    '@type': 'AboutPage',
                    name: 'Faculty and About SOET',
                    url: 'https://soet.ac.in/about',
                }}
            />
            <PageBanner
                title="About SoET and its faculty"
                subtitle="A University Teaching Department of Samrat Vikramaditya Vishwavidyalaya, established in 2011."
                breadcrumbs={BREADCRUMBS}
                photo="campus-corner"
                photoAlt="The SoET building in Ujjain, with its red entrance signs"
            />
            <SubNav items={SUBNAV_ITEMS} />

            <Section id="overview" title="What SoET is">
                <div className="so-prose">
                    <p>
                        The School of Engineering &amp; Technology (SoET) teaches undergraduate B.Tech and postgraduate M.Tech
                        degrees under the university’s faculty of engineering. Its courses are sanctioned by AICTE and the
                        Department of Technical Education of the Government of Madhya Pradesh.
                    </p>
                    <p>
                        We are committed to ensuring that each student emerges as a valuable asset to themselves, their
                        families, the college, society, and the nation as a whole.
                    </p>
                </div>
                <div className="so-statements">
                    <div>
                        <h3>Our vision</h3>
                        <p>
                            To develop a technical culture through our programmes, giving students quality technical
                            education, dynamic knowledge and practical skills.
                        </p>
                    </div>
                    <div>
                        <h3>Our mission</h3>
                        <p>
                            To prepare students for the engineering profession, develop their leadership, and instil social
                            and moral values and pride in national heritage. SoET endeavours to produce top-quality
                            technical professionals and give them a platform to work in leading-edge industries.
                        </p>
                    </div>
                </div>
                <div>
                    <h3>Our values</h3>
                    <dl className="so-pairs">
                        {VALUES.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                    </dl>
                </div>
            </Section>

            <Section id="journey" title="How we got here" tone="tint">
                <ol className="so-timeline">
                    {JOURNEY.map(({ year, title, text }) => (
                        <li key={year}><strong>{year}</strong><div><h3>{title}</h3><p>{text}</p></div></li>
                    ))}
                </ol>
            </Section>

            <Section id="leadership" title="Leadership">
                <div className="so-director">
                    <h3>Prof. Dr. Sandeep Tiwari</h3>
                    <p className="so-director__role">Director, School of Engineering and Technology</p>
                    <p>
                        Over 25 years in engineering education, mathematical modelling and research, guiding students
                        toward national development and technological self-reliance.
                    </p>
                </div>
                <div>
                    <h3>Heads of department</h3>
                    <ul className="so-heads">
                        {HODS.map((h) => <li key={h.name}><strong>{h.dept}</strong><span>{h.name}</span><small>{h.text}</small></li>)}
                    </ul>
                </div>
            </Section>

            <Section id="faculty" wide title="Faculty directory" intro="Call a faculty member directly, or filter by department." tone="tint">
                <FacultyDirectory />
            </Section>

            <Section id="research" title="Research areas" intro="Where faculty and postgraduate students focus their work.">
                <Photo name="electronics-trainer" alt="A VLSI trainer board connected to a computer in the electronics lab" sizes="(min-width: 900px) 60vw, 100vw" className="so-photo--wide" />
                <dl className="so-pairs">
                    {RESEARCH.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                </dl>
            </Section>

            <Section
                id="alumni"
                title="Our alumni"
                intro="Graduates work in private companies, public sector undertakings and government."
                action={<Button to="/success-stories" variant="secondary">Read alumni stories</Button>}
                tone="tint"
            >
                <div className="so-callout">
                    <div>
                        <h3>Studied at SoET?</h3>
                        <p>Join the alumni network to mentor students, share job openings and find former classmates.</p>
                    </div>
                    <div className="so-actions">
                        <Button to="/register/alumni">Join the network</Button>
                        <Button to="/login" variant="secondary">Alumni login</Button>
                    </div>
                </div>
            </Section>
        </>
    );
}
