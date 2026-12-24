import React from 'react';
import { Link } from 'react-router-dom';
import Photo from './site/Photo';

/** Inner-page heading: breadcrumb, title and one line of context, with an optional photo. */
export default function PageBanner({ title, subtitle, breadcrumbs = [], photo, photoAlt = '', children }) {
    return (
        <section className={`so-banner ${photo ? 'so-banner--photo' : ''}`} aria-labelledby="banner-heading">
            <div className="so-wrap so-banner__grid">
                <div className="so-banner__text">
                    {breadcrumbs.length > 0 && (
                        <nav aria-label="Breadcrumb">
                            <ol className="so-crumbs">
                                {breadcrumbs.map((crumb, i) => (
                                    <li key={crumb.label}>
                                        {crumb.to && i < breadcrumbs.length - 1
                                            ? <Link to={crumb.to}>{crumb.label}</Link>
                                            : <span aria-current="page">{crumb.label}</span>}
                                    </li>
                                ))}
                            </ol>
                        </nav>
                    )}
                    <h1 id="banner-heading">{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                    {children && <div className="so-actions">{children}</div>}
                </div>
            </div>
            {photo && <Photo name={photo} alt={photoAlt} eager sizes="(min-width: 900px) 50vw, 100vw" className="so-banner__photo" />}
        </section>
    );
}
