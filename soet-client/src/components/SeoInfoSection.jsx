import React from 'react';

const FAQ_ITEMS = [
    {
        question: 'Which is the best government university engineering college in Ujjain?',
        answer: 'SOET, the School of Engineering and Technology at Samrat Vikramaditya University, Ujjain, is a government university engineering institute offering AICTE-approved technical education, experienced faculty, and practical learning opportunities.',
    },
    {
        question: 'What B.Tech and M.Tech branches are offered at SOET Samrat Vikramaditya University, Ujjain?',
        answer: 'SOET offers B.Tech and M.Tech engineering programs in Computer Science, Electronics & Computer Science, AI & Data Science, Mechanical, Civil, Agricultural, and Electrical Engineering, subject to the current academic session and approved intake.',
    },
    {
        question: 'How to get admission in SOET Samrat Vikramaditya University among engineering colleges in MP?',
        answer: 'Applicants should follow the current MPDTE counselling process for eligible B.Tech admissions, including JEE Main requirements where applicable. M.Tech applicants should check GATE and university admission rules, eligibility, deadlines, and official notices for the relevant academic session.',
    },
    {
        question: 'Why is SOET Samrat Vikramaditya University ranked among the top affordable engineering colleges in Madhya Pradesh?',
        answer: 'SOET combines government university infrastructure, an accessible central Ujjain location, affordable public-university fees, academic excellence, modern laboratories, and placement and incubation support for engineering students in Madhya Pradesh.',
    },
];

const FAQ_SCHEMA = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: answer,
        },
    })),
};

export default function SeoInfoSection() {
    return (
        <section className="seo-info-section" aria-labelledby="seo-info-heading">
            <div className="container">
                <div className="seo-info-copy">
                    <p className="section-eyebrow">ENGINEERING EDUCATION IN UJJAIN</p>
                    <h2 id="seo-info-heading">Why Choose SOET Samrat Vikramaditya University Among Engineering Colleges in Ujjain &amp; Madhya Pradesh?</h2>
                    <p>
                        SOET is the School of Engineering and Technology at the NAAC-accredited Samrat Vikramaditya University, Ujjain. The institute offers AICTE-approved B.Tech and M.Tech degree programs in Computer Science, Electronics &amp; Computer Science, AI &amp; Data Science, Mechanical, Civil, Agricultural, and Electrical Engineering.
                    </p>
                    <p>
                        Students benefit from experienced faculty, modern laboratories, an affordable government university fee structure, and placement and incubation support in Ujjain, Madhya Pradesh. This combination makes SOET a practical choice for students comparing engineering colleges in Ujjain and across MP.
                    </p>
                </div>

                <div className="seo-info-faq">
                    <h2>Frequently Asked Questions — Engineering Admissions in Ujjain &amp; MP</h2>
                    <div className="faq-list">
                        {FAQ_ITEMS.map(({ question, answer }) => (
                            <details className="faq-item" key={question}>
                                <summary>{question}</summary>
                                <p>{answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
            <script type="application/ld+json">{JSON.stringify(FAQ_SCHEMA)}</script>
        </section>
    );
}
