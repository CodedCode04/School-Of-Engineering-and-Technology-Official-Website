import React from 'react';
import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import SectionHeader from '../components/SectionHeader';
import StatsStrip from '../components/StatsStrip';
import Card from '../components/Card';
import SEO from '../components/SEO';

const BREADCRUMBS = [
    { label: 'Home', to: '/' },
    { label: 'Placement Cell' },
];

const SUBNAV_ITEMS = [
    { id: 'placement-overview', label: 'Overview', icon: 'fas fa-briefcase' },
    { id: 'placement-highlights', label: 'Highlights', icon: 'fas fa-trophy' },
    { id: 'tpo-structure', label: 'TPO Structure', icon: 'fas fa-users' },
    { id: 'recruitment-process', label: 'Process', icon: 'fas fa-route' },
    { id: 'placement-contact', label: 'Contact', icon: 'fas fa-envelope' },
];

const PLACEMENT_STATS = [
    {
        id: 'placements',
        target: 41,
        suffix: '+',
        label: 'Successful Placements',
        icon: 'fas fa-user-check',
        ariaLabel: 'Over 41 successful placements'
    },
    {
        id: 'partners',
        target: 35,
        suffix: '+',
        label: 'Recruiting Partners',
        icon: 'fas fa-building',
        ariaLabel: 'Over 35 recruiting partners'
    },
    {
        id: 'jobfair',
        target: 750,
        suffix: '+',
        label: 'Job Fair 2023 Participants',
        icon: 'fas fa-users',
        ariaLabel: 'Over 750 participants in the 2023 Job Fair'
    },
    {
        id: 'branches',
        target: 6,
        suffix: '',
        label: 'Engineering Branches',
        icon: 'fas fa-code-branch',
        ariaLabel: '6 engineering branches'
    }
];

const PILLARS_DATA = [
    {
        icon: 'fas fa-compass',
        title: 'Career Counselling',
        description: 'Personalised guidance on career paths, higher studies, and government and PSU opportunities.'
    },
    {
        icon: 'fas fa-chalkboard-teacher',
        title: 'Industry Training',
        description: 'Workshops, webinars, and skill-development sessions delivered with corporate partners.'
    },
    {
        icon: 'fas fa-handshake',
        title: 'Campus Recruitment',
        description: 'Placement drives and job fairs connecting students with leading companies and recruiters.'
    },
    {
        icon: 'fas fa-laptop-code',
        title: 'Internships & Projects',
        description: 'Industry internships and live projects that build practical, job-ready experience.'
    }
];

const NOTABLE_PLACEMENTS_DATA = [
    {
        name: 'Shantanu Nigam',
        branch: 'Electronics Engineering',
        company: 'Qualcomm Technologies Inc., Hyderabad',
        tag: 'Premium Placement'
    },
    {
        name: 'Vikas Rathore',
        branch: 'Electrical Engineering',
        company: 'H&R Johnson',
        tag: 'Corporate'
    },
    {
        name: 'Geetika Verma',
        branch: 'Electrical Engineering',
        company: 'BPCL',
        tag: 'PSU'
    },
    {
        name: 'Syed Danish Ali',
        branch: 'Civil Engineering',
        company: 'Indian Railways - Central Railways',
        tag: 'Government'
    },
    {
        name: 'Shubham Sachan',
        branch: 'Electronics Engineering',
        company: 'Wipro',
        tag: 'IT Sector'
    },
    {
        name: 'Ranveer Kumar',
        branch: 'Electronics Engineering',
        company: 'Hitachi',
        tag: 'MNC'
    }
];

const RECRUITING_PARTNERS = [
    'TCS',
    'Infosys',
    'L&T Construction',
    'ICICI Bank',
    'HDFC Bank',
    "BYJU'S",
    'PwC',
    'Motherson Sumi',
    'UCO Bank',
    'LIC India',
    'Max Life Insurance',
    'ICICI Lombard'
];

const TPO_STRUCTURE_DATA = [
    {
        icon: 'fas fa-user-tie',
        role: 'Training & Placement Cell Head',
        type: 'faculty',
        members: [
            {
                id: 'fac-tpo-head',
                name: 'Mr. Chetan Gurjar',
                department: 'Civil Engineering',
                qualification: 'M.Tech',
                experience: '7 Years Experience',
                contact: '9179246393'
            }
        ]
    },
    {
        icon: 'fas fa-chalkboard-teacher',
        role: 'Assisting Professors',
        type: 'faculty',
        members: [
            {
                id: 'fac-tpo-prof-1',
                name: 'Mr. Raghunandan Singh Baghel',
                department: 'Electrical Engineering',
                qualification: 'M.Tech',
                experience: '9 Years Experience',
                contact: '8839593759'
            },
            {
                id: 'fac-tpo-prof-2',
                name: 'Mr. Dwarika Prasad Jaiswal',
                department: 'Mechanical Engineering',
                qualification: 'M.Tech',
                experience: '7 Years Experience',
                contact: '8103098535'
            }
        ]
    },
    {
        icon: 'fas fa-user-graduate',
        role: 'Student Placement Cell Head',
        type: 'student',
        members: [
            { name: 'Mritunjay Tiwari', email: 'piyushmritunjay@gmail.com' }
        ]
    },
    {
        icon: 'fas fa-users',
        role: 'Assisting Students',
        type: 'student',
        members: [
            { name: 'Swapnil Soni', email: 'workvaathi@gmail.com' },
            { name: 'Yatharth Tiwari', email: 'yatharth395@gmail.com' }
        ]
    }
];

const PROCESS_STEPS = [
    {
        step: '01',
        icon: 'fas fa-user-plus',
        title: 'Register & Complete Profile',
        description: 'Students create their portal account and complete their academic and skills profile.'
    },
    {
        step: '02',
        icon: 'fas fa-user-shield',
        title: 'Verification',
        description: 'Faculty and the placement cell verify academic records and eligibility.'
    },
    {
        step: '03',
        icon: 'fas fa-chalkboard-teacher',
        title: 'Training & Preparation',
        description: 'Students attend career sessions, skill workshops, and mock interviews.'
    },
    {
        step: '04',
        icon: 'fas fa-briefcase',
        title: 'Drive & Offer',
        description: 'Shortlisted students attend campus drives and receive offers and referrals.'
    }
];

function getInitials(name) {
    const cleaned = name.replace(/^(Prof\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/gi, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
}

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
                title="Placement Cell"
                subtitle="Bridging talent and industry through training, internships, and campus recruitment"
                eyebrow="TRAINING & PLACEMENT"
                breadcrumbs={BREADCRUMBS}
            />

            <SubNav items={SUBNAV_ITEMS} ariaLabel="Placement Cell section navigation" />

            {/* Overview Section */}
            <section
                id="placement-overview"
                aria-labelledby="heading-placement-overview"
                className="placement-cell-section placement-cell-overview facilities-section-target"
            >
                <div className="container">
                    <SectionHeader
                        eyebrow="ABOUT THE CELL"
                        title="Building Industry-Ready Engineers"
                        subtitle="The Training & Placement Cell works with students, faculty, alumni, and industry to create career opportunities and prepare students for the professional world."
                        align="center"
                        id="heading-placement-overview"
                    />
                    <StatsStrip
                        items={PLACEMENT_STATS}
                        variant="tiles"
                        overlap={false}
                        ariaLabel="SoET Placement Highlights"
                    />
                    <div className="placement-pillars-grid" role="list" aria-label="Placement Cell Focus Areas">
                        {PILLARS_DATA.map((pillar) => (
                            <Card
                                key={pillar.title}
                                padding="default"
                                className="placement-pillar-card"
                                role="listitem"
                            >
                                <div className="placement-pillar-icon" aria-hidden="true">
                                    <i className={pillar.icon} />
                                </div>
                                <h3 className="placement-pillar-title">{pillar.title}</h3>
                                <p className="placement-pillar-desc">{pillar.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Placement Highlights Section */}
            <section
                id="placement-highlights"
                aria-labelledby="heading-placement-highlights"
                className="placement-cell-section placement-cell-highlights facilities-section-target"
            >
                <div className="container">
                    <SectionHeader
                        eyebrow="PLACEMENT RECORD"
                        title="Notable Placements"
                        subtitle="SOET graduates are contributing across leading corporations, PSUs, and government organisations."
                        align="center"
                        id="heading-placement-highlights"
                    />
                    <div className="placements-grid-modern" role="list" aria-label="Notable Alumni Placements">
                        {NOTABLE_PLACEMENTS_DATA.map((item, index) => (
                            <Card
                                key={index}
                                padding="default"
                                className="placement-card-modern"
                                role="listitem"
                            >
                                <div className="placement-card-header">
                                    <div className="initials-avatar-circle initials-avatar-alumni" aria-hidden="true">
                                        {getInitials(item.name)}
                                    </div>
                                    <div className="placement-identity">
                                        <h4 className="placement-name">{item.name}</h4>
                                        <p className="placement-branch">{item.branch}</p>
                                    </div>
                                </div>
                                <div className="placement-company-row">
                                    <span className="placement-company-label">Recruited At</span>
                                    <p className="placement-company-name" title={item.company}>
                                        {item.company}
                                    </p>
                                </div>
                                <div className="placement-card-footer">
                                    <span className="placement-tag-badge">{item.tag}</span>
                                </div>
                            </Card>
                        ))}
                    </div>

                    <div className="placement-partners-block">
                        <h3 className="placement-partners-heading">Recruiting Partners</h3>
                        <div className="placement-partners-list" aria-label="Recruiting Partners">
                            {RECRUITING_PARTNERS.map((company) => (
                                <span key={company} className="placement-partner-chip">
                                    <i className="fas fa-building" aria-hidden="true" />
                                    <span>{company}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* TPO Structure Section */}
            <section
                id="tpo-structure"
                aria-labelledby="heading-tpo-structure"
                className="placement-cell-section placement-cell-team facilities-section-target"
            >
                <div className="container">
                    <SectionHeader
                        eyebrow="OUR TEAM"
                        title="TPO Structure"
                        subtitle="Meet the Training & Placement Cell team guiding students, recruiters, and industry partnerships."
                        align="center"
                        id="heading-tpo-structure"
                    />
                    <div className="placement-tpo-groups" role="list" aria-label="Training and Placement Cell Structure">
                        {TPO_STRUCTURE_DATA.map((group) => (
                            <div key={group.role} className="placement-tpo-group" role="listitem">
                                <h3 className="placement-tpo-group-title">
                                    <span className="placement-tpo-group-icon" aria-hidden="true">
                                        <i className={group.icon} />
                                    </span>
                                    {group.role}
                                </h3>
                                {group.type === 'faculty' ? (
                                    <div className="placement-tpo-faculty-grid">
                                        {group.members.map((member) => (
                                            <Card
                                                key={member.id}
                                                padding="compact"
                                                className="faculty-card-modern"
                                            >
                                                <div className="faculty-card-header">
                                                    <div className="initials-avatar initials-avatar-faculty" aria-hidden="true">
                                                        {getInitials(member.name)}
                                                    </div>
                                                    <div className="faculty-identity">
                                                        <h4 className="faculty-member-name">{member.name}</h4>
                                                        <span className="faculty-member-dept">{member.department}</span>
                                                    </div>
                                                </div>
                                                <div className="faculty-member-details">
                                                    <div className="faculty-detail-item">
                                                        <i className="fas fa-graduation-cap" aria-hidden="true" />
                                                        <span>{member.qualification}</span>
                                                    </div>
                                                    <div className="faculty-detail-item">
                                                        <i className="fas fa-clock" aria-hidden="true" />
                                                        <span>{member.experience}</span>
                                                    </div>
                                                </div>
                                                <div className="faculty-card-footer">
                                                    <a
                                                        href={`tel:${member.contact}`}
                                                        className="faculty-tel-btn"
                                                        aria-label={`Call ${member.name} at ${member.contact}`}
                                                    >
                                                        <i className="fas fa-phone" aria-hidden="true" />
                                                        <span>{member.contact}</span>
                                                    </a>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="placement-tpo-students-grid">
                                        {group.members.map((member) => (
                                            <Card
                                                key={member.name}
                                                padding="default"
                                                className="placement-student-card"
                                            >
                                                <span className="placement-team-name">{member.name}</span>
                                                {member.email && (
                                                    <a
                                                        className="placement-team-email"
                                                        href={`mailto:${member.email}`}
                                                        aria-label={`Email ${member.name} at ${member.email}`}
                                                    >
                                                        <i className="fas fa-envelope" aria-hidden="true" />
                                                        <span>{member.email}</span>
                                                    </a>
                                                )}
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Recruitment Process Section */}
            <section
                id="recruitment-process"
                aria-labelledby="heading-recruitment-process"
                className="placement-cell-section placement-cell-process facilities-section-target"
            >
                <div className="container">
                    <SectionHeader
                        eyebrow="HOW IT WORKS"
                        title="Recruitment Process"
                        subtitle="A transparent, step-by-step placement journey for every student."
                        align="center"
                        id="heading-recruitment-process"
                    />
                    <ol className="placement-process-grid" aria-label="Recruitment Process Steps">
                        {PROCESS_STEPS.map((item) => (
                            <li key={item.step} className="placement-process-step">
                                <div className="placement-process-top">
                                    <span className="placement-process-number" aria-hidden="true">{item.step}</span>
                                    <span className="placement-process-icon" aria-hidden="true">
                                        <i className={item.icon} />
                                    </span>
                                </div>
                                <h3 className="placement-process-title">{item.title}</h3>
                                <p className="placement-process-desc">{item.description}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Contact CTA Section */}
            <section
                id="placement-contact"
                aria-labelledby="heading-placement-contact"
                className="placement-cell-contact-section facilities-section-target"
            >
                <div className="container">
                    <div className="placement-cta-panel">
                        <div className="placement-panel-pattern" aria-hidden="true" />
                        <div className="placement-cta-content">
                            <span className="placement-cta-eyebrow">GET IN TOUCH</span>
                            <h2 className="placement-cta-title" id="heading-placement-contact">
                                Connect with the Placement Cell
                            </h2>
                            <p className="placement-cta-text">
                                Recruiters looking to hire from SoET or students seeking placement support can reach out to the Training &amp; Placement Officer.
                            </p>
                            <div className="placement-cta-details">
                                <a href="mailto:tpo@soet.ac.in" className="placement-cta-detail-item">
                                    <i className="fas fa-envelope" aria-hidden="true" />
                                    <span>tpo@soet.ac.in</span>
                                </a>
                                <a href="tel:+919893295134" className="placement-cta-detail-item">
                                    <i className="fas fa-phone" aria-hidden="true" />
                                    <span>+91 98932 95134</span>
                                </a>
                                <span className="placement-cta-detail-item">
                                    <i className="fas fa-map-marker-alt" aria-hidden="true" />
                                    <span>SoET Campus, Samrat Vikramaditya University, Ujjain - 456010</span>
                                </span>
                            </div>
                            <div className="placement-cta-actions">
                                <Link to="/contact" className="placement-cta-btn placement-cta-btn-primary">
                                    Contact Us
                                    <i className="fas fa-arrow-right" aria-hidden="true" />
                                </Link>
                                <a href="mailto:tpo@soet.ac.in" className="placement-cta-btn placement-cta-btn-secondary">
                                    <i className="fas fa-envelope" aria-hidden="true" />
                                    Email TPO
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
