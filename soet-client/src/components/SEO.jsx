import React from 'react';
import { Helmet } from 'react-helmet-async';

const DEFAULT_TITLE = 'SOET Samrat Vikramaditya University | Top Government Engineering College in Ujjain, MP';
const DEFAULT_DESCRIPTION = 'School of Engineering & Technology (SOET) at Samrat Vikramaditya University is a premier AICTE-approved government engineering college in Ujjain, Madhya Pradesh offering B.Tech and M.Tech programs.';
const DEFAULT_KEYWORDS = 'Engineering colleges in Ujjain, Engineering colleges in MP, Government engineering college in Ujjain, SOET Samrat Vikramaditya University, B.Tech colleges in Ujjain, M.Tech colleges in Madhya Pradesh, Samrat Vikramaditya University Ujjain engineering';
const SITE_URL = 'https://soet.ac.in';

const getSiteUrl = () => SITE_URL;

const toAbsoluteUrl = (value) => {
    const url = new URL(value, SITE_URL);
    const pathname = url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
    return `${SITE_URL}${pathname}${url.search}${url.hash}`;
};

const getInstitutionSchema = () => {
    const siteUrl = getSiteUrl().replace(/\/$/, '');
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollegeOrUniversity',
                '@id': `${siteUrl}/#organization`,
                name: 'School of Engineering and Technology, Samrat Vikramaditya University',
                alternateName: ['SOET Ujjain', 'SOET Samrat Vikramaditya University'],
                url: `${siteUrl}/`,
                logo: `${siteUrl}/assets/images/Vikram-university_Logo.png`,
                parentOrganization: {
                    '@type': 'CollegeOrUniversity',
                    name: 'Samrat Vikramaditya University, Ujjain',
                    url: 'https://vikramuniv.ac.in/',
                },
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Ujjain',
                    addressRegion: 'Madhya Pradesh',
                    postalCode: '456010',
                    addressCountry: 'IN',
                    streetAddress: 'Samrat Vikramaditya University Campus, University Road',
                },
                geo: { '@type': 'GeoCoordinates', latitude: 23.1765, longitude: 75.7885 },
                hasOfferCatalog: {
                    '@type': 'OfferCatalog',
                    name: 'SOET B.Tech and M.Tech Engineering Programs',
                    itemListElement: [
                        'B.Tech Civil Engineering',
                        'B.Tech Computer Science and Engineering',
                        'B.Tech Electrical Engineering',
                        'B.Tech Electronics and Communication Engineering',
                        'B.Tech Mechanical Engineering',
                        'M.Tech Engineering Programs',
                    ].map((name) => ({
                        '@type': 'Offer',
                        itemOffered: { '@type': 'Course', name },
                    })),
                },
            },
            {
                '@type': 'WebSite',
                '@id': `${siteUrl}/#website`,
                name: 'SOET Samrat Vikramaditya University',
                alternateName: ['SOET Ujjain', 'SOET Samrat Vikramaditya University', 'soet.ac.in'],
                url: `${siteUrl}/`,
                publisher: { '@id': `${siteUrl}/#organization` },
            },
            ...[
                ['Faculty', `${siteUrl}/faculty`],
                ['Programs', `${siteUrl}/programs`],
                ['Admissions', `${siteUrl}/admissions`],
                ['Departments', `${siteUrl}/departments`],
                ['Contact', `${siteUrl}/contact`],
            ].map(([name, url], index) => ({
                '@type': 'SiteNavigationElement',
                name,
                url,
                position: index + 1,
            })),
        ],
    };
};

export default function SEO({
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    canonicalUrl,
    ogImage = '/assets/images/Vikram-university_Logo.png',
    schemaData,
}) {
    const canonical = toAbsoluteUrl(canonicalUrl || (typeof window !== 'undefined' ? window.location.pathname : '/'));
    const image = toAbsoluteUrl(ogImage);
    const schemas = [
        getInstitutionSchema(),
        {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: title,
            description,
            url: canonical,
            isPartOf: { '@id': `${getSiteUrl().replace(/\/$/, '')}/#website` },
            about: { '@id': `${getSiteUrl().replace(/\/$/, '')}/#organization` },
        },
        ...(schemaData ? (Array.isArray(schemaData) ? schemaData : [schemaData]) : []),
    ];

    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            <link rel="canonical" href={canonical} />
            <meta property="og:type" content="website" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={canonical} />
            <meta property="og:image" content={image} />
            <meta property="og:image:alt" content="SOET Samrat Vikramaditya University campus" />
            <meta property="og:site_name" content="SOET Samrat Vikramaditya University" />
            <meta name="application-name" content="SOET Samrat Vikramaditya University" />
            <meta property="og:locale" content="en_IN" />
            <meta name="twitter:card" content="summary" />
            <meta name="twitter:site" content="@vuujjain" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />
            <meta name="twitter:image:alt" content="SOET Samrat Vikramaditya University campus" />
            {schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}
        </Helmet>
    );
}
