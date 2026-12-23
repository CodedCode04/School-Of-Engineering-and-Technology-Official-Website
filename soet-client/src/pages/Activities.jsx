import React from 'react';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Button from '../components/Button';
import Section from '../components/site/Section';
import Photo from '../components/site/Photo';
import useTabs from '../components/site/useTabs';

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'Activities' }];

const SUBNAV_ITEMS = [
    { id: 'events', label: 'Events' },
    { id: 'skills', label: 'Certificates' },
    { id: 'code-d-code', label: 'Code_d_Code' },
    { id: 'clubs', label: 'Clubs' },
];

// Each category opens with photographs, then lists what has no photo of its own.
const CATEGORIES = {
    academic: {
        label: 'Academic',
        events: [
            { photo: 'conclave', alt: 'A hall full of students holding certificates at the Young Thinker Conclave', title: 'Young Thinker Conclave', text: 'Students present ideas and research projects, with awards for the best.' },
            { photo: 'eap-group', alt: 'Students and speakers after an entrepreneurship session', title: 'Entrepreneurship Awareness Program', text: 'Sessions on innovation and start-ups for engineering students.', meta: 'August 2024, over 350 participants' },
            { photo: 'workshop-c', alt: 'Students following a programming workshop on a projector', title: 'C/C++ and AutoCAD training', text: 'A one-week software workshop on programming and engineering drawing.', meta: '9 to 14 December 2024' },
            { photo: 'expert-lecture', alt: 'Students seated in the auditorium for an expert lecture', title: 'Expert lectures', text: 'Industry experts and academics speak on current technology.', meta: 'Held regularly' },
            { photo: 'poster-automation', poster: true, alt: 'Poster for the expert talk and workshop on automation', title: 'Industrial automation workshop', text: 'Hands-on training in automation and control systems.' },
            { photo: 'poster-viksit', poster: true, alt: 'Poster for the Viksit Bharat Young Leaders Dialogue quiz', title: 'Viksit Bharat@2047: Voice of Youth', text: 'A national programme gathering young people’s ideas for a developed India.', meta: '350 participants' },
        ],
        moreTitle: 'Careers events',
        more: [
            ['Three-day job fair', 'A recruitment drive with several companies. 29 to 31 May 2023, 750 participants'],
            ['TCS skill development seminar', 'Professional skills training. May 2023, 100 participants'],
            ['TCS webinar', 'Industry insight and career guidance. July 2022, 150 participants'],
            ['IIRS remote sensing certification', 'Students take certificate courses from the Indian Institute of Remote Sensing'],
        ],
    },
    cultural: {
        label: 'Cultural',
        events: [
            { photo: 'bhasha-utsav', alt: 'A speaker at the lectern during Bhasha Utsav', title: 'Bhasha Utsav', text: 'A celebration of Indian languages and literature, with competitions.', meta: '11 December 2024' },
            { photo: 'vishwakarma', alt: 'Students and staff gathered for Vishwakarma Day', title: 'Vishwakarma Day', text: 'Honouring the divine architect and patron of craftsmen and engineers.', meta: '17 September' },
            { photo: 'news-engineers-day', poster: true, alt: 'Hindi newspaper report on the Engineers Day celebration', title: 'Engineers Day', text: 'Technical exhibitions, an awards ceremony and cultural programmes.', meta: '15 September' },
        ],
        moreTitle: 'Through the year',
        more: [
            ['Music and dance competitions', 'Classical and contemporary performance'],
            ['Drama and theatre', 'Student productions'],
            ['Art and craft exhibitions', 'Creative work and handicrafts by students'],
            ['Literary events', 'Poetry recitation, essay competitions and creative writing'],
        ],
    },
    social: {
        label: 'Social',
        events: [
            { photo: 'plantation', alt: 'Students planting saplings behind a banner', title: 'Plantation drive', text: 'Students and neighbours have planted more than 500 trees.', meta: 'October 2024' },
            { photo: 'swachta-dig', alt: 'Students digging and clearing ground during a cleanliness drive', title: 'Swachhta Abhiyan', text: 'Cleanliness and sanitation drives in the surrounding area.' },
            { photo: 'groundwater', alt: 'Collage of sessions from the groundwater training programme', title: 'Groundwater conservation workshop', text: 'Training on water conservation and sustainable water management.' },
            { photo: 'swachta-group', alt: 'Volunteers standing behind a sanitation campaign banner', title: 'Sanitation awareness campaign', text: 'Lessons on waste management and hygiene for the community.' },
        ],
        moreTitle: 'Community programmes',
        more: [
            ['Digital literacy', 'Basic computer skills for underserved communities. Over 200 people taught'],
            ['Educational support', 'Free tutoring and resources for more than 10 local schools'],
            ['Health awareness camps', 'Check-ups and health sessions. Over 500 people reached'],
            ['Community welfare', 'Support for local communities all year'],
        ],
    },
    sports: {
        label: 'Sports',
        events: [
            { photo: 'chess-winners', alt: 'Winners of the district-level chess competition wearing garlands', title: 'Chess competition', text: 'Inter-college championships that reward strategy and concentration.' },
            { photo: 'chess-play', alt: 'Players at their boards during the district-level chess competition', title: 'Indoor games', text: 'Table tennis, carrom and chess, with regular tournaments.' },
            { photo: 'poster-cricket', poster: true, alt: 'Poster with rules for the cricket tournament', title: 'Annual sports tournament', text: 'Departments compete in cricket, football and indoor games.', meta: 'December 2024' },
        ],
        moreTitle: 'What you can play',
        more: [
            ['Football and cricket', 'Department tournaments and regular practice'],
            ['Basketball and volleyball', 'Courts, coaching and competitive matches'],
            ['Athletics', 'Track and field events'],
            ['Fitness and yoga', 'Gym equipment, outdoor training, yoga and meditation'],
        ],
    },
};

const CERTIFICATES = [
    { name: 'Spoken Tutorial, IIT Bombay', text: 'IT skills courses in C, C++, Java, Python, web development, databases and open source software.', when: 'July 2020 to December 2024', count: '5000+' },
    { name: 'SWAYAM, NPTEL and MOOCs', text: 'Online courses from the National Programme on Technology Enhanced Learning.', when: '2024', count: '500' },
    { name: 'IIRS, ISRO', text: 'Geospatial technology training with the Indian Institute of Remote Sensing.', when: '2021', count: '100' },
];

const CLUBS = [
    ['Code_d_Code Society', 'Software, competitive coding and hackathons. Meets weekly, 100+ members'],
    ['Environmental Club', 'Green initiatives and environmental awareness. 80+ members'],
    ['Innovation Club', 'New projects, ideas and start-ups. 75+ members'],
    ['Cultural Society', 'Music, performances and celebrations through the year. 60+ members'],
    ['Robotics Club', 'Robots for competitions and practical automation. Monthly projects, 50+ members'],
    ['Photography Club', 'Photo walks, workshops and exhibitions. 40+ members'],
];

function Event({ photo, poster, alt, title, text, meta }) {
    return (
        <li className={poster ? 'is-poster' : ''}>
            <Photo name={photo} alt={alt} fit={poster ? 'contain' : undefined} sizes="(min-width: 900px) 40vw, 100vw" />
            <h3>{title}</h3>
            <p>{text}</p>
            {meta && <p className="so-meta">{meta}</p>}
        </li>
    );
}

export default function Activities() {
    const { active, tabProps, panelProps } = useTabs(Object.keys(CATEGORIES), 'activity');
    const category = CATEGORIES[active];

    return (
        <>
            <SEO
                title="Activities, Events & Clubs | SOET Ujjain"
                description="Discover academic activities, cultural events, sports, social initiatives, and student clubs at SOET, Samrat Vikramaditya University, Ujjain."
                keywords="SOET activities, SOET events, engineering college clubs Ujjain, SOET student clubs"
                canonicalUrl="/activities"
            />
            <PageBanner
                title="Life outside the classroom"
                subtitle="Workshops, festivals, community work, sport and six student clubs."
                breadcrumbs={BREADCRUMBS}
                photo="environment-club"
                photoAlt="Environmental Club members planting a sapling"
            />
            <SubNav items={SUBNAV_ITEMS} />

            <Section id="events" wide title="Events">
                <div className="so-tabs" role="tablist" aria-label="Type of event">
                    {Object.entries(CATEGORIES).map(([id, { label }]) => <button key={id} {...tabProps(id)}>{label}</button>)}
                </div>
                <div {...panelProps}>
                    <ul className="so-events">{category.events.map((e) => <Event key={e.title} {...e} />)}</ul>
                    <h3 className="so-events__more">{category.moreTitle}</h3>
                    <dl className="so-pairs">
                        {category.more.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                    </dl>
                </div>
            </Section>

            <Section
                id="skills"
                title="Certificates alongside your degree"
                intro="Courses run with national institutions, online or on campus, so they fit around classes."
                tone="tint"
            >
                <table className="so-table so-certs">
                    <caption className="so-sr">Certificate programmes</caption>
                    <thead><tr><th scope="col">Programme</th><th scope="col">When</th><th scope="col" className="so-num">Students</th></tr></thead>
                    <tbody>
                        {CERTIFICATES.map((c) => (
                            <tr key={c.name}>
                                <th scope="row">{c.name}<small>{c.text}</small></th>
                                <td>{c.when}</td>
                                <td className="so-num"><span className="so-only-phone">Students: </span>{c.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

            <section id="code-d-code" className="so-society" aria-labelledby="society-title">
                <Photo name="code-team-front" alt="Members of the Code_d_Code executive team in society T-shirts" sizes="(min-width: 900px) 50vw, 100vw" />
                <div className="so-society__text">
                    <img src="/assets/photos/code-d-code.webp" alt="" width="224" height="224" loading="lazy" />
                    <h2 id="society-title">Code_d_Code Society</h2>
                    <p>
                        A student society for people who like to build things with code. Join a workshop in Python,
                        JavaScript or machine learning, take on a 48-hour hackathon, hear from people in industry, or get a
                        mentor for your own project.
                    </p>
                    <div className="so-actions">
                        <Button href="https://www.codedcode.tech/society" target="_blank" variant="light">Visit the society</Button>
                    </div>
                </div>
            </section>

            <Section id="clubs" title="Clubs and societies" intro="Open to every student.">
                <dl className="so-pairs">
                    {CLUBS.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
                </dl>
            </Section>
        </>
    );
}
