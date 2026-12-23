import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Public-site button. Renders a router link, an anchor, or a button.
 * Variants: 'primary' | 'secondary' | 'light' (for dark grounds).
 */
export default function Button({ children, to, href, variant = 'primary', size, className = '', type = 'button', target, rel, ...props }) {
    const classes = `so-btn so-btn--${variant} ${size === 'small' ? 'so-btn--small' : ''} ${className}`.trim();
    if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
    if (href) {
        const external = target === '_blank';
        return (
            <a href={href} className={classes} target={target} rel={external ? rel || 'noopener noreferrer' : rel} {...props}>
                {children}
                {external && <span className="so-sr"> (opens in a new tab)</span>}
            </a>
        );
    }
    return <button type={type} className={classes} {...props}>{children}</button>;
}
