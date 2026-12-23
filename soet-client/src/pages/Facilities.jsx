import React, { useState } from 'react';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import SubNav from '../components/SubNav';
import Section from '../components/site/Section';
import Photo from '../components/site/Photo';
import Lightbox from '../components/site/Lightbox';
import { LABS } from '../constants/labs';

const BREADCRUMBS = [{ label: 'Home', to: '/' }, { label: 'Facilities' }];

const SUBNAV_ITEMS = [
    { id: 'laboratories', label: 'Laboratories' },
    { id: 'campus-infrastructure', label: 'Campus' },
    { id: 'laboratory-gallery', label: 'Photos' },
    { id: 'services', label: 'Services and safety' },
];

const CAMPUS = [
    {
        name: 'Auditorium',
        photo: 'auditorium',
        alt: 'Red seats facing the stage in the auditorium',
        text: 'Seats 500, with a sound system and HD projection for seminars, conferences and cultural events.',
    },
    {
        name: 'Library',
        photo: 'library',
        alt: 'Bookshelves and reading tables in the library',
        text: 'More than 2,500 books and 200 journals, digital resources and space to read.',
    },
    {
        name: 'Sports',
        photo: 'sports-ground',
        alt: 'Students playing volleyball in the hostel courtyard',
        text: 'Outdoor courts, indoor games and a fitness centre.',
    },
    {
        name: 'Hostel',
        photo: 'hostel',
        alt: 'The Shaligram Tomar Hostel seen from the side',
        text: 'Furnished rooms for boys and girls, with internet access and security at all hours.',
    },
];

const GALLERY = [
    { photo: 'survey-road', alt: 'Three students surveying a campus road with a total station', caption: 'Surveying a campus road' },
    { photo: 'computer-lab-empty', alt: 'Rows of desks and chairs in a computer lab', caption: 'Computer lab' },
    { photo: 'civil-samples', alt: 'Students around a tray of mineral samples', caption: 'Identifying samples in the civil lab' },
    { photo: 'machines-lab', alt: 'Test rigs along a laboratory wall', caption: 'Laboratory test rigs' },
    { photo: 'library-shelves', alt: 'Glass-fronted cabinets in the library', caption: 'Library' },
    { photo: 'computer-lab-desks', alt: 'Students working at desktop computers', caption: 'Computer lab in use' },
    { photo: 'electronics-shelf', alt: 'Trainer kits stacked on a shelf', caption: 'Electronics trainer kits' },
    { photo: 'civil-lab', alt: 'Benches and equipment in the civil engineering lab', caption: 'Civil engineering lab' },
];

const TECHNOLOGY = [
    ['Wi-Fi', 'High-speed internet across the campus'],
    ['Data centre', 'Servers for academic and administrative systems'],
    ['Cloud services', 'A learning management system and online resources'],
    ['Mobile learning', 'Apps for courses, assignments and messages'],
    ['Network security', 'Protection for the school’s systems and data'],
    ['IT support', 'A team that answers technical problems'],
];

const SAFETY = [
    ['CCTV', 'Cameras across the campus'],
    ['Security staff', 'On duty at all hours'],
    ['Fire safety', 'Detection and suppression systems in all buildings'],
    ['Medical centre', 'Qualified medical staff on campus'],
];

export default function Facilities() {
    const [openPhoto, setOpenPhoto] = useState(null);

    return (
        <>
            <SEO
                title="Facilities & Laboratories | SOET Ujjain"
                description="Explore laboratories, campus infrastructure, technology, safety, and student facilities at SOET, Samrat Vikramaditya University, Ujjain."
                keywords="SOET facilities, engineering laboratories Ujjain, SOET campus, Samrat Vikramaditya University facilities"
                canonicalUrl="/facilities"
            />
            <PageBanner
                title="Laboratories and campus"
                subtitle="Six departments, each with its own labs, plus the library, auditorium, sports grounds and hostel."
                breadcrumbs={BREADCRUMBS}
                photo="labs-building"
                photoAlt="The engineering laboratories building among trees"
            />
            <SubNav items={SUBNAV_ITEMS} />

            <Section id="laboratories" title="Laboratories" intro="What each department has for practical work.">
                <ul className="so-labs">
                    {LABS.map((lab) => (
                        <li key={lab.name}>
                            <Photo name={lab.photo} alt={lab.alt} sizes="(min-width: 900px) 26vw, 100vw" />
                            <div>
                                <h3>{lab.name}</h3>
                                <p>{lab.text}</p>
                                <ul className="so-ticks">{lab.equipment.map((item) => <li key={item}>{item}</li>)}</ul>
                            </div>
                        </li>
                    ))}
                </ul>
            </Section>

            <section id="campus-infrastructure" className="so-places" aria-label="Around the campus">
                {CAMPUS.map((place) => (
                    <div key={place.name}>
                        <Photo name={place.photo} alt={place.alt} sizes="(min-width: 700px) 50vw, 100vw" />
                        <div><h2>{place.name}</h2><p>{place.text}</p></div>
                    </div>
                ))}
            </section>

            <Section id="laboratory-gallery" wide title="Photos" intro="Select a photo to see it full size.">
                <ul className="so-gallery">
                    {GALLERY.map((item, i) => (
                        <li key={item.photo}>
                            <button type="button" aria-haspopup="dialog" onClick={() => setOpenPhoto(i)}>
                                <Photo name={item.photo} alt={item.alt} caption={item.caption} sizes="(min-width: 900px) 25vw, 50vw" />
                            </button>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section id="services" title="Services and safety" tone="tint">
                <ul className="so-services so-services--plain">
                    {[...TECHNOLOGY, ...SAFETY].map(([term, text]) => <li key={term}><strong>{term}</strong><span>{text}</span></li>)}
                </ul>
            </Section>

            <Lightbox items={GALLERY} index={openPhoto} onChange={setOpenPhoto} onClose={() => setOpenPhoto(null)} />
        </>
    );
}
