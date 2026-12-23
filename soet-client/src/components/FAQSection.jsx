import React from 'react';
import Section from './site/Section';

export default function FAQSection({ id, title = 'Common questions', subtitle, items, tone }) {
    return (
        <Section id={id} title={title} intro={subtitle} tone={tone}>
            <div className="so-faq">
                {items.map(({ question, answer }) => (
                    <details key={question} name={id}>
                        <summary>{question}</summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </div>
        </Section>
    );
}
