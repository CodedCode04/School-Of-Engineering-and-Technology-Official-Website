import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Dialog from '../components/shared/Dialog';
import { apiErrorMessage } from '../utils/apiError';
import DashboardLayout from '../components/shared/DashboardLayout';
import { safeHref } from '../utils/safeHref';
import { getRoleNavItems } from '../utils/dashboardNav';

export default function JobReferrals({ isEmbedded = false }) {
    const { user, api } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [branches, setBranches] = useState([]);
    const [formData, setFormData] = useState({
        title: '', company: '', description: '', link: '', expiresAt: '', branch: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [jobToDelete, setJobToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const navItems = getRoleNavItems(user?.role, 'job-referrals');

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await api.get('/alumni/jobs');
            setJobs(res.data);
        } catch (err) {
            toast.error('Failed to load job referrals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        api.get('/branches').then(res => setBranches(res.data)).catch(() => {});
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/alumni/jobs', formData);
            toast.success('Job referral published successfully!');
            setShowForm(false);
            setFormData({ title: '', company: '', description: '', link: '', expiresAt: '', branch: '' });
            fetchJobs();
        } catch (error) {
            toast.error(apiErrorMessage(error, 'Failed to post job'));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await api.delete(`/alumni/jobs/${jobToDelete._id}`);
            toast.success('Job post deleted');
            setJobToDelete(null);
            fetchJobs();
        } catch (error) {
            toast.error(apiErrorMessage(error, 'Failed to delete the job post'));
        } finally {
            setDeleting(false);
        }
    };

    const canDelete = (job) => user?.role === 'admin' || job.alumni?._id === user?._id;

    const content = (
        <div>
            <Dialog
                isOpen={Boolean(jobToDelete)}
                onClose={() => { if (!deleting) setJobToDelete(null); }}
                title="Delete this job post?"
                confirmText="Delete"
                onConfirm={handleDelete}
                isDestructive
                loading={deleting}
            >
                <p style={{ margin: 0 }}><strong>{jobToDelete?.title}</strong>, {jobToDelete?.company}</p>
            </Dialog>
            {/* Header Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h2 style={{ color: 'var(--indigo-900)', margin: '0 0 4px 0', fontSize: '20px', fontWeight: 800 }}>
                        Open jobs and internships
                    </h2>
                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                        Curated referral opportunities posted directly by SoET Alumni and Placement Cell
                    </span>
                </div>
                {['alumni', 'tpo', 'admin'].includes(user?.role) && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        style={{
                            padding: '9px 18px',
                            background: showForm ? 'var(--danger-700)' : 'var(--indigo-900)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 700,
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            boxShadow: '0 2px 6px rgba(12, 39, 71, 0.2)'
                        }}
                    >
                        <i className={`fas ${showForm ? 'fa-times' : 'fa-plus'}`} />
                        {showForm ? 'Cancel Form' : 'Post New Referral'}
                    </button>
                )}
            </div>

            {/* Post Job Form */}
            {showForm && (
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--indigo-100)',
                        padding: '28px',
                        marginBottom: '28px',
                        boxShadow: 'none'
                    }}
                >
                    <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '14px', marginBottom: '20px' }}>
                        <h3 style={{ margin: '0 0 4px 0', color: 'var(--indigo-900)', fontSize: '18px', fontWeight: 800 }}>
                            Share an opening
                        </h3>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)' }}>
                            Help juniors and peers find jobs, internships, or off-campus referral openings.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                            <div>
                                <label htmlFor="jobreferrals-field-1" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Job title <span style={{ color: 'var(--danger-700)' }}>*</span>
                                </label>
                                <input id="jobreferrals-field-1"
                                    required
                                    type="text"
                                    placeholder="e.g. Software Development Engineer - I"
                                    value={formData.title}
                                    maxLength={150}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label htmlFor="jobreferrals-field-2" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Company <span style={{ color: 'var(--danger-700)' }}>*</span>
                                </label>
                                <input id="jobreferrals-field-2"
                                    required
                                    type="text"
                                    placeholder="e.g. Microsoft, Oracle, Razorpay"
                                    value={formData.company}
                                    maxLength={150}
                                    onChange={e => setFormData({ ...formData, company: e.target.value })}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label htmlFor="jobreferrals-field-3" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Application link <span style={{ color: 'var(--danger-700)' }}>*</span>
                                </label>
                                <input id="jobreferrals-field-3"
                                    required
                                    type="url"
                                    placeholder="https://..."
                                    value={formData.link}
                                    maxLength={500}
                                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label htmlFor="jobreferrals-field-4" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Apply by <span style={{ color: 'var(--danger-700)' }}>*</span>
                                </label>
                                <input id="jobreferrals-field-4"
                                    required
                                    type="date"
                                    value={formData.expiresAt}
                                    onChange={e => setFormData({ ...formData, expiresAt: e.target.value })}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div>
                                <label htmlFor="jobreferrals-field-5" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Eligible branch
                                </label>
                                <select id="jobreferrals-field-5"
                                    value={formData.branch}
                                    onChange={e => setFormData({ ...formData, branch: e.target.value })}
                                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                >
                                    <option value="">Open to all branches</option>
                                    {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="jobreferrals-field-6" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                Description and requirements <span style={{ color: 'var(--danger-700)' }}>*</span>
                            </label>
                            <textarea id="jobreferrals-field-6"
                                required
                                rows={4}
                                placeholder="Details about responsibilities, eligibility criteria, required skills..."
                                value={formData.description}
                                maxLength={5000}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                style={{ padding: '9px 18px', background: 'var(--line)', color: 'var(--text-body)', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                style={{ padding: '9px 24px', background: 'var(--indigo-800)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '14px', cursor: submitting ? 'not-allowed' : 'pointer' }}
                            >
                                {submitting ? 'Publishing...' : 'Publish Referral'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading && (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--indigo-900)' }}>Loading openings</p>
                </div>
            )}

            {/* Jobs List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {jobs.map(job => (
                    <div
                        key={job._id}
                        style={{
                            background: '#ffffff',
                            borderRadius: '6px',
                            border: '1px solid var(--line)',
                            padding: '24px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                            borderLeft: '5px solid var(--indigo-900)',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '10px' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <span style={{ background: 'var(--indigo-100)', color: 'var(--indigo-800)', padding: '3px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, textTransform: 'capitalize' }}>
                                        {job.company}
                                    </span>
                                    {job.branch?.name && (
                                        <span style={{ background: 'var(--ok-100)', color: 'var(--ok-700)', padding: '3px 10px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>
                                            {job.branch.name}
                                        </span>
                                    )}
                                </div>
                                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                                    {job.title}
                                </h3>
                            </div>

                            <div style={{ textAlign: 'right' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: 'var(--danger-700)', background: 'var(--danger-100)', padding: '4px 10px', borderRadius: '6px', fontWeight: 600 }}>
                                    <i className="fas fa-clock" /> Closes: {new Date(job.expiresAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text-body)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {job.description}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--line)' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                Posted by: <strong style={{ color: 'var(--indigo-900)' }}>{job.alumni?.name || 'Portal Member'}</strong>
                            </span>

                            {canDelete(job) && (
                                <button
                                    type="button"
                                    onClick={() => setJobToDelete(job)}
                                    aria-label={`Delete ${job.title}`}
                                    style={{ marginLeft: 'auto', marginRight: '10px', padding: '8px 14px', background: '#fff', color: 'var(--danger-700)', border: '1px solid var(--danger-700)', borderRadius: '6px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Delete
                                </button>
                            )}
                            <a
                                href={safeHref(job.link)}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '8px 18px',
                                    background: 'var(--indigo-900)',
                                    color: '#ffffff',
                                    borderRadius: '6px',
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    boxShadow: 'none'
                                }}
                            >
                                Apply now <i className="fas fa-external-link-alt" style={{ fontSize: '13px' }} />
                            </a>
                        </div>
                    </div>
                ))}

                {!loading && jobs.length === 0 && (
                    <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <i className="fas fa-briefcase fa-3x" style={{ color: 'var(--line-strong)', marginBottom: '12px', display: 'block' }} />
                        <h3 style={{ margin: '0 0 6px 0', color: 'var(--indigo-900)', fontSize: '16px', fontWeight: 700 }}>No openings right now</h3>
                        <p style={{ margin: 0, fontSize: '14px' }}>Check back soon or post a new referral opportunity if you are an alumnus.</p>
                    </div>
                )}
            </div>
        </div>
    );

    if (isEmbedded) {
        return content;
    }

    return (
        <DashboardLayout
            title="Jobs and internships"
            subtitle="Campus and industry openings posted by alumni and training & placement cell"
            navItems={navItems}
            activeKey="job-referrals"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="jobs-chat-btn"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--indigo-800)',
                            color: '#ffffff',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            boxShadow: 'none',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <i className="fas fa-comments" />
                        <span>Chat</span>
                        <span style={{
                            background: 'var(--ok-700)',
                            color: '#fff',
                            fontSize: '12px',
                            padding: '2px 5px',
                            borderRadius: '6px',
                            textTransform: 'capitalize'
                        }}>Live</span>
                    </Link>
                </div>
            }
        >
            {content}
        </DashboardLayout>
    );
}
