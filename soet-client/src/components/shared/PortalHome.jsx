import React from 'react';
import { Link } from 'react-router-dom';
import './shared.css';

/** Greeting band at the top of a role's home screen. */
export function Welcome({ name, photo, children, actions }) {
    return (
        <section className="soet-welcome">
            {photo && <img className="soet-welcome__photo" src={photo} alt="" />}
            <div className="soet-welcome__text">
                <h2>{name}</h2>
                <p>{children}</p>
            </div>
            {actions && <div className="soet-welcome__actions">{actions}</div>}
        </section>
    );
}

/** Label and value pairs. With `counts`, the values are shown as large numbers. */
export function Facts({ items, counts = false }) {
    return (
        <dl className={`soet-facts ${counts ? 'soet-facts--counts' : ''}`}>
            {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
    );
}

/** Everything the role can do, as links. Items: { to, icon, title, text, badge }. */
export function TaskList({ items }) {
    return (
        <ul className="soet-tasks">
            {items.map(({ to, icon, title, text, badge }) => (
                <li key={to}>
                    <Link to={to}>
                        <i className={icon} aria-hidden="true" />
                        <span><strong>{title}</strong>{text}</span>
                        {badge && <em>{badge}</em>}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
