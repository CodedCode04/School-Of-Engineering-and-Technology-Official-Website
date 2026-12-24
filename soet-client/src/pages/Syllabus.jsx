import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import Button from '../components/Button';
import Section from '../components/site/Section';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import { LEVELS } from '../constants/syllabus';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'Syllabus' }];

const TOTAL = LEVELS.reduce((sum, level) => sum + level.syllabi.length, 0);

const ONLINE = LEVELS.flatMap((level) => level.syllabi).filter((e) => e.semesters.some((sem) => sem.url)).length;

const RESOURCES = [
    ['Exam results', 'Grade lists and official notifications', 'https://btechresults.vikramuniv.ac.in/public/index.php'],
    ['Ordinances', 'University rules for degrees, published as PDFs', 'https://vikramuniv.ac.in/page/ordinance'],
    ['University syllabus page', 'Other courses across the university', 'https://vikramuniv.ac.in/page/syllabus'],
];

function SyllabusEntry({ entry }) {
    return (
        <li>
            <div>
                <h3>{entry.title}</h3>
                <p>{entry.description}</p>
                <p className="so-meta">{entry.duration}, {entry.intake}</p>
            </div>
            {entry.semesters.length === 0 && <p className="so-meta">Not online yet</p>}
            <ul className="so-files">
                {entry.semesters.map((sem) => (
                    <li key={sem.name}>
                        {sem.url ? (
                            <a href={sem.url} target="_blank" rel="noopener noreferrer" aria-label={`${sem.name} syllabus for ${entry.title}, PDF, opens in a new tab`}>
                                {sem.name}
                            </a>
                        ) : (
                            <span>{sem.name} (not online yet)</span>
                        )}
                    </li>
                ))}
            </ul>
        </li>
    );
}

export default function Syllabus() {
    const { user } = useAuth();
    const [selected, setSelected] = useState('all');
    const [query, setQuery] = useState('');
    const [dynamicSyllabi, setDynamicSyllabi] = useState([]);

    // If user is authenticated, attempt to fetch dynamic uploads
    useEffect(() => {
        if (user) {
            axios.get(`${API_URL}/api/syllabus`, { withCredentials: true })
                .then(res => {
                    if (Array.isArray(res.data)) {
                        setDynamicSyllabi(res.data);
                    }
                })
                .catch(() => {
                    // Fail silently for public viewing
                });
        }
    }, [user]);

    const q = query.trim().toLowerCase();
    const groups = LEVELS
        .filter((level) => selected === 'all' || selected === level.id)
        .map((level) => ({ ...level, syllabi: level.syllabi.filter((e) => !q || `${e.title} ${e.code} ${e.description}`.toLowerCase().includes(q)) }))
        .filter((level) => level.syllabi.length > 0);

    return (
        <>
            <SEO
                title="Engineering Syllabus | SOET Ujjain"
                description="Access B.Tech, M.Tech, Diploma, and working professional engineering syllabi for SOET, Samrat Vikramaditya University, Ujjain."
                keywords="SOET syllabus, B.Tech syllabus Ujjain, M.Tech syllabus, Samrat Vikramaditya University syllabus"
                canonicalUrl="/syllabus"
            />
            <PageBanner
                title="Syllabus"
                subtitle={`Semester schemes and course outlines as PDFs. ${ONLINE} of our ${TOTAL} programmes have files online so far.`}
                breadcrumbs={BREADCRUMBS}
            />

            {user && dynamicSyllabi.length > 0 && (
                <Section
                    id="my-syllabus"
                    title={`Your branch: ${user.branch?.name || 'assigned branch'}`}
                    intro="The latest files uploaded by your department."
                    tone="tint"
                >
                    <ul className="so-files so-files--list">
                        {dynamicSyllabi.map((item) => (
                            <li key={item._id}>
                                {item.file
                                    ? <a href={resolveAssetUrl(item.file)} target="_blank" rel="noopener noreferrer">{item.subjectName}</a>
                                    : <span>{item.subjectName}</span>}
                                <small>{item.subjectCode}, semester {item.semester}</small>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            <Section
                id="syllabus-content"
                wide
                title="Find your programme"
                intro={<>If yours is not online yet, ask your department. Their numbers are on the <Link to="/contact#department-contacts">contact page</Link>.</>}
            >
                <div className="so-filter">
                    <label className="so-search">
                        <span>Search by programme or subject</span>
                        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
                    </label>
                    <div className="so-tabs" role="group" aria-label="Filter by level">
                        {[{ id: 'all', label: 'All', syllabi: { length: TOTAL } }, ...LEVELS].map((level) => (
                            <button key={level.id} type="button" aria-pressed={selected === level.id} onClick={() => setSelected(level.id)}>
                                {level.label} <span>{level.syllabi.length}</span>
                            </button>
                        ))}
                    </div>
                </div>
                {groups.length === 0 && (
                    <div className="so-empty">
                        <p>No syllabus matches “{query}”.</p>
                        <Button variant="secondary" size="small" onClick={() => { setQuery(''); setSelected('all'); }}>Show every programme</Button>
                    </div>
                )}
                {groups.map((level) => (
                    <div key={level.id} className="so-syllabus">
                        <h2>{level.label}</h2>
                        <ul>{level.syllabi.map((entry) => <SyllabusEntry key={entry.code} entry={entry} />)}</ul>
                    </div>
                ))}
            </Section>

            <Section id="university-resources" title="From the university" tone="tint">
                <ul className="so-services">
                    {RESOURCES.map(([title, text, url]) => (
                        <li key={url}>
                            <a href={url} target="_blank" rel="noopener noreferrer">
                                <strong>{title}</strong><span>{text}</span><span className="so-sr"> (opens in a new tab)</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </Section>
        </>
    );
}
