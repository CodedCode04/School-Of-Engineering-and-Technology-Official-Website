import React from 'react';
import { Helmet } from 'react-helmet-async';

const DEFAULT_TITLE = 'SOET | School of Engineering & Technology, Vikram University';
const DEFAULT_DESCRIPTION = 'SOET is the official School of Engineering & Technology at Vikram University (Samrat Vikramaditya Vishwavidyalaya), Ujjain. Explore B.Tech, M.Tech programs, faculty & admissions.';
const DEFAULT_KEYWORDS = 'SOET, SOET Ujjain, SOET Vikram University, School of Engineering and Technology, Vikram University, engineering college Ujjain';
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
                name: 'SOET - School of Engineering & Technology, Vikram University',
                alternateName: 'SOET Vikram University',
                url: `${siteUrl}/`,
                logo: `${siteUrl}/assets/images/Vikram-university_Logo.png`,
                parentOrganization: {
                    '@type': 'CollegeOrUniversity',
                    name: 'Vikram University, Ujjain',
                    alternateName: 'Samrat Vikramaditya Vishwavidyalaya',
                    url: 'https://vikramuniv.ac.in/',
                },
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Ujjain',
                    addressRegion: 'Madhya Pradesh',
                    postalCode: '456010',
                    addressCountry: 'IN',
                },
            },
            {
                '@type': 'WebSite',
                '@id': `${siteUrl}/#website`,
                name: 'SOET - Vikram University',
                alternateName: ['SOET', 'School of Engineering and Technology', 'SOET Ujjain', 'soet.ac.in'],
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
            <meta property="og:image:alt" content="SOET Vikram University campus" />
            <meta property="og:site_name" content="SOET - Vikram University" />
            <meta name="application-name" content="SOET - Vikram University" />
            <meta property="og:locale" content="en_IN" />
            <meta name="twitter:card" content="summary" />
            <meta name="twitter:site" content="@vuujjain" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />
            <meta name="twitter:image:alt" content="SOET Vikram University campus" />
            {schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}
        </Helmet>
    );
}
