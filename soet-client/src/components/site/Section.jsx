import React from 'react';

/**
 * Page section. On wide screens the heading sits in a left rail beside its
 * content; `wide` stacks them for content that needs the full measure.
 */
export default function Section({ id, title, intro, action, tone = 'plain', wide = false, children, className = '' }) {
    const headingId = `${id}-title`;
    return (
        <section id={id} className={`so-section so-section--${tone} ${className}`.trim()} aria-labelledby={headingId}>
            <div className={`so-wrap so-section__grid ${wide ? 'so-section__grid--wide' : ''}`}>
                <header className="so-section__head">
                    <h2 id={headingId}>{title}</h2>
                    {intro && <p>{intro}</p>}
                    {action}
                </header>
                <div className="so-section__body">{children}</div>
            </div>
        </section>
    );
}
