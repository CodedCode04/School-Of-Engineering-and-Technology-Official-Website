import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Turnstile } from '@marsidev/react-turnstile';
import PageBanner from '../components/PageBanner';
import Section from '../components/site/Section';
import Button from '../components/Button';
import { getAnnouncements } from '../services/announcement.service.js';
import { publicApi } from '../services/api.js';
import SEO from '../components/SEO';

const resolveAssetUrl = (value) => {
    if (!value || value === '#' || /^(https?:|data:|blob:)/i.test(value)) {
        return value;
    }

    const apiOrigin = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '');
    return apiOrigin ? `${apiOrigin}${value.startsWith('/') ? value : `/${value}`}` : value;
};

const BREADCRUMBS = [
    { label: 'Home', to: '/' },
    { label: 'Announcements' }
];

const CATEGORIES = ['all', 'academic', 'events', 'admissions', 'results', 'placement'];

export default function Announcements() {
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState('');
    const turnstileRef = useRef(null);

    const [announcements, setAnnouncements] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const [fetchError, setFetchError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    const fetchAnnouncements = async () => {
        setIsFetching(true);
        setFetchError(null);
        try {
            const res = await getAnnouncements();
            setAnnouncements(res.data?.data || []);
        } catch (error) {
            console.error('Failed to load announcements', error);
            setFetchError('Something went wrong. Please try again.');
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        document.title = "Announcements - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain";

        const params = new URLSearchParams(location.search);
        const previewParam = params.get('preview');

        if (import.meta.env.DEV && previewParam) {
            if (previewParam === 'loading') {
                setIsFetching(true);
                setFetchError(null);
                setAnnouncements([]);
            } else if (previewParam === 'error') {
                setIsFetching(false);
                setFetchError('Something went wrong. Please try again.');
                setAnnouncements([]);
            } else if (previewParam === 'empty') {
                setIsFetching(false);
                setFetchError(null);
                setAnnouncements([]);
            } else if (previewParam === 'data') {
                setIsFetching(true);
                setFetchError(null);
                import('./announcementsPreview.dev.js')
                    .then(mod => {
                        setAnnouncements(mod.SAMPLE_ANNOUNCEMENTS || []);
                        setIsFetching(false);
                    })
                    .catch(err => {
                        console.error('Failed to load sample preview data', err);
                        setFetchError('Something went wrong. Please try again.');
                        setIsFetching(false);
                    });
            } else {
                fetchAnnouncements();
            }
        } else {
            fetchAnnouncements();
        }
    }, [location.search]);

    const submitWithRetry = async (payload, retryCount = 1) => {
        try {
            return await publicApi.post('/newsletter', payload, {
                timeout: 10000
            });
        } catch (error) {
            if (retryCount > 0 && error.code === 'ECONNABORTED') {
                setStatus({ type: 'info', message: 'The server is starting up. This can take a few seconds.' });
                await new Promise(resolve => setTimeout(resolve, 2000));
                return submitWithRetry(payload, retryCount - 1);
            }
            throw error;
        }
    };

    const handleNewsletterSubmit = async (e) => {
        e.preventDefault();
        
        if (!turnstileToken) {
            setStatus({ type: 'error', message: 'Complete the security check, then subscribe again.' });
            return;
        }

        setIsLoading(true);
        setStatus({ type: 'info', message: 'Subscribing you' });

        try {
            await submitWithRetry({ email, turnstileToken });
            setStatus({ type: 'success', message: 'Subscribed. New notices will arrive by email.' });
            setEmail('');
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.error || 'You were not subscribed. Check your connection and try again.' });
        } finally {
            setIsLoading(false);
            setTurnstileToken('');
            if (turnstileRef.current) {
                turnstileRef.current.reset();
            }
        }
    };

    const formatDate = (value) => {
        const date = new Date(value);
        if (!value || Number.isNaN(date.getTime())) return null;
        return {
            day: date.toLocaleDateString('en-IN', { day: 'numeric' }),
            month: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        };
    };

    const getCategoryCount = (cat) => {
        if (cat === 'all') return announcements.length;
        return announcements.filter(a => a.category && a.category.toLowerCase() === cat.toLowerCase()).length;
    };

    const filteredAnnouncements = announcements
        .filter(a => filter === 'all' || (a.category && a.category.toLowerCase() === filter.toLowerCase()))
        .filter(a => search === '' || (a.title && a.title.toLowerCase().includes(search.toLowerCase())) || (a.body && a.body.toLowerCase().includes(search.toLowerCase())))
        .sort((a, b) => (b.isImportant ? 1 : 0) - (a.isImportant ? 1 : 0));

    return (
        <>
            <SEO
                title="Announcements & Notices | SOET Ujjain"
                description="Read the latest academic announcements, admissions notices, events, results, and placement updates from SOET, Samrat Vikramaditya University, Ujjain."
                keywords="SOET announcements, SOET notices, Samrat Vikramaditya University engineering notices, SOET Ujjain news"
                canonicalUrl="/announcements"
            />
            <PageBanner
                title="Announcements"
                subtitle="Academic notices, admissions, events, results and placement news."
                breadcrumbs={BREADCRUMBS}
            />

            <Section id="announcements-list" wide title="Latest announcements">
                <div className="so-filter">
                    <label className="so-search">
                        <span>Search announcements</span>
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </label>
                    <div className="so-tabs" role="group" aria-label="Filter by category">
                        {CATEGORIES.map((cat) => (
                            <button key={cat} type="button" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                {announcements.length > 0 && <span> {getCategoryCount(cat)}</span>}
                            </button>
                        ))}
                    </div>
                </div>

                {isFetching && (
                    <div className="so-skeleton" role="status">
                        <span className="so-sr">Loading announcements</span>
                        <i /><i /><i />
                    </div>
                )}

                {!isFetching && fetchError && (
                    <div className="so-empty" role="alert">
                        <p>Announcements could not be loaded. The server may be starting up, which takes a few seconds.</p>
                        <Button size="small" onClick={fetchAnnouncements}>Try again</Button>
                    </div>
                )}

                {!isFetching && !fetchError && announcements.length === 0 && (
                    <div className="so-empty"><p>There are no announcements right now. New ones appear here first.</p></div>
                )}

                {!isFetching && !fetchError && announcements.length > 0 && filteredAnnouncements.length === 0 && (
                    <div className="so-empty">
                        <p>No announcement matches your search{filter !== 'all' && ` in ${filter}`}.</p>
                        <Button size="small" variant="secondary" onClick={() => { setFilter('all'); setSearch(''); }}>Show all announcements</Button>
                    </div>
                )}

                {!isFetching && filteredAnnouncements.length > 0 && (
                    <ul className="so-news">
                        {filteredAnnouncements.map((item) => {
                            const date = formatDate(item.publishAt);
                            return (
                                <li key={item._id} className={item.isImportant ? 'is-important' : ''}>
                                    {date && <time dateTime={item.publishAt}><strong>{date.day}</strong>{date.month}</time>}
                                    <article>
                                        <h3>{item.title}</h3>
                                        <p className="so-meta">{item.isImportant && <b>Important</b>}{item.category}</p>
                                        <div className="so-richtext" dangerouslySetInnerHTML={{ __html: item.body }} />
                                        {item.coverImage && <img src={resolveAssetUrl(item.coverImage)} alt="" loading="lazy" />}
                                        {item.attachments?.length > 0 && (
                                            <ul className="so-files">
                                                {item.attachments.map((att) => (
                                                    <li key={att.url + att.name}>
                                                        <a href={resolveAssetUrl(att.url)} target="_blank" rel="noopener noreferrer">
                                                            Download {att.name || 'attachment'}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </article>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Section>

            <Section id="newsletter" tone="dark" title="Get announcements by email" intro="We send new notices to your inbox as they are published.">
                <form className="so-form" onSubmit={handleNewsletterSubmit}>
                    <div className="so-field">
                        <label htmlFor="newsletter-email">Email</label>
                        <input id="newsletter-email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <Turnstile
                        ref={turnstileRef}
                        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'}
                        onSuccess={(token) => setTurnstileToken(token)}
                        onError={() => setStatus({ type: 'error', message: 'The security check did not load. Refresh the page to try again.' })}
                        onExpire={() => {
                            setTurnstileToken('');
                            setStatus({ type: 'error', message: 'The security check expired. Complete it again.' });
                        }}
                    />
                    {status.message && (
                        <p className={`so-status so-status--${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</p>
                    )}
                    <Button type="submit" variant="light" disabled={isLoading || !turnstileToken}>{isLoading ? 'Subscribing' : 'Subscribe'}</Button>
                </form>
            </Section>
        </>
    );
}
