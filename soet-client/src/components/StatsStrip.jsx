import React from 'react';

const STATS_DATA = [
    {
        id: 'est',
        target: 2011,
        suffix: '',
        label: 'Year Established',
        icon: 'fas fa-calendar-alt',
        ariaLabel: 'Established in 2011'
    },
    {
        id: 'prog',
        target: 9,
        suffix: '',
        label: 'Approved Academic Programs',
        icon: 'fas fa-book',
        ariaLabel: '9 academic programs'
    },
    {
        id: 'stud',
        target: 777,
        suffix: '+',
        label: 'Current Students',
        icon: 'fas fa-user-graduate',
        ariaLabel: 'Over 777 current students'
    },
    {
        id: 'fac',
        target: 10,
        suffix: '',
        label: 'Faculty & Staff',
        icon: 'fas fa-chalkboard-teacher',
        ariaLabel: '10 faculty and staff members'
    },
    {
        id: 'alumn',
        target: 100,
        suffix: '+',
        label: 'Successful Alumni',
        icon: 'fas fa-briefcase',
        ariaLabel: 'Over 100 successful alumni'
    }
];

export default function StatsStrip({
    items,
    variant = 'default',
    overlap = false,
    ariaLabel = 'SoET Key Statistics',
    className = ''
}) {
    const data = items && items.length > 0 ? items : STATS_DATA;
    const counts = data.map(stat => stat.target);

    const wrapperClass = `stats-strip-wrapper ${overlap ? 'stats-strip-overlap' : 'stats-strip-no-overlap'} ${variant !== 'default' ? `stats-strip-${variant}` : ''} ${className}`.trim();

    return (
        <div className={wrapperClass}>
            <div className="container">
                <div 
                    className={`stats-strip-card stats-variant-${variant} stats-cols-${data.length}`} 
                    role="region" 
                    aria-label={ariaLabel}
                    style={{ '--stats-cols': data.length }}
                >
                    {data.map((stat, index) => (
                        <div key={stat.id || index} className="stat-column">
                            {stat.icon && (
                                <div className="stat-icon-wrapper" aria-hidden="true">
                                    {typeof stat.icon === 'string' ? <i className={stat.icon}></i> : stat.icon}
                                </div>
                            )}
                            <div className="stat-number-wrapper">
                                <span className="stat-number" aria-label={stat.ariaLabel || `${counts[index]}${stat.suffix} ${stat.label}`}>
                                    {counts[index]}
                                    {stat.suffix}
                                </span>
                                <span className="stat-label">{stat.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
