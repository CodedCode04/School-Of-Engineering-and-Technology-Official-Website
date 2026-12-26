import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import logoCircle from '../assets/id-card/university_logowithcircle.png';
import logoWatermark from '../assets/id-card/university_logo.png';
import './VerifyIdCard.css';

const COLLEGE = 'School of Engineering and Technology, Samrat Vikramaditya University, Ujjain';

const RESULTS = {
    loading: { title: 'Checking this ID card' },
    valid: { title: 'Verified student', icon: 'fa-check-circle' },
    expired: {
        title: 'This ID card has expired',
        icon: 'fa-exclamation-circle',
        text: 'The student was approved, but the card is past its validity date.'
    },
    revoked: {
        title: 'This ID card is not valid',
        icon: 'fa-times-circle',
        text: 'The college has not approved this card, or its approval was withdrawn.'
    },
    notFound: {
        title: 'ID card not found',
        icon: 'fa-times-circle',
        text: 'This code does not match any ID card issued by the college.'
    },
    error: {
        title: 'Could not check this ID card',
        icon: 'fa-exclamation-circle',
        text: 'Check your internet connection and reload the page.'
    }
};

const formatDate = (value) => value
    ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : '';

export default function VerifyIdCard() {
    const { code } = useParams();
    const [result, setResult] = useState({ status: 'loading' });

    useEffect(() => {
        let cancelled = false;
        setResult({ status: 'loading' });
        publicApi.get(`/verify/${encodeURIComponent(code)}`)
            .then(res => { if (!cancelled) setResult(res.data); })
            .catch(error => {
                if (!cancelled) setResult({ status: error.response?.status === 404 ? 'notFound' : 'error' });
            });
        return () => { cancelled = true; };
    }, [code]);

    const { status, student, approval } = result;
    const view = RESULTS[status] || RESULTS.error;
    const details = student && [
        ['Name', student.name],
        ['Enrollment No.', student.enrollmentNo],
        ['Course', student.course],
        ['Department', student.department],
        ['Session/Batch', student.sessionBatch],
        ['Valid upto', formatDate(student.validUntil)]
    ];

    return (
        <div className="verify-page">
            <Helmet>
                <title>Student ID verification - SoET Ujjain</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>

            <article className="verify-card" aria-live="polite" aria-busy={status === 'loading'}>
                <header className="verify-header">
                    <img src={logoCircle} alt="" />
                    <div>
                        <p className="verify-university">Samrat Vikramaditya University</p>
                        <p className="verify-school">School of Engineering and Technology</p>
                    </div>
                </header>

                <div className="verify-body" style={{ '--verify-watermark': `url(${logoWatermark})` }}>
                    <div className={`verify-status is-${status}`}>
                        {view.icon && <i className={`fas ${view.icon}`} aria-hidden="true"></i>}
                        <h1>{view.title}</h1>
                    </div>
                    {view.text && <p className="verify-text">{view.text}</p>}

                    {details && (
                        <>
                            {student.photo && (
                                <img className="verify-photo" src={resolveAssetUrl(student.photo)} alt={`Photo of ${student.name}`} />
                            )}
                            <dl className="verify-details">
                                {details.map(([label, value]) => (
                                    <div key={label}>
                                        <dt>{label}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="verify-approval">
                                Approved by the {approval.by} of {COLLEGE}
                                {approval.at && ` on ${formatDate(approval.at)}`}.
                            </p>
                        </>
                    )}

                    <p className="verify-contact">
                        Questions about this card? Email <a href="mailto:contact@soet.ac.in">contact@soet.ac.in</a>
                    </p>
                </div>
            </article>
        </div>
    );
}
