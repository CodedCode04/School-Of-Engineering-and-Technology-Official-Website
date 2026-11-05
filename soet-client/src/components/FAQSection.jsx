import React from 'react';
import SectionHeader from './SectionHeader';

export default function FAQSection({ id, title = 'Frequently Asked Questions', subtitle, items }) {
    return (
        <section className="faq-section" aria-labelledby={`${id}-heading`}>
            <div className="container">
                <SectionHeader
                    eyebrow="QUICK ANSWERS"
                    title={title}
                    subtitle={subtitle}
                    id={`${id}-heading`}
                />
                <div className="faq-list">
                    {items.map(({ question, answer }) => (
                        <details className="faq-item" key={question}>
                            <summary>{question}</summary>
                            <p>{answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
