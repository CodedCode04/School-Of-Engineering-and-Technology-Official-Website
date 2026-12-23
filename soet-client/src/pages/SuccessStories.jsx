import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';
import PageBanner from '../components/PageBanner';
import { Button, Field, Input, Textarea, StatusBadge } from '../components/shared';

/** Alumni stories. `standalone` adds the public page banner; dashboards embed it without one. */
export default function SuccessStories({ standalone = false }) {
    const { user, api } = useAuth();
    const [stories, setStories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', body: '' });
    const [submitting, setSubmitting] = useState(false);

    const fetchStories = async () => {
        try {
            const res = await api.get('/alumni/stories');
            setStories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchStories(); }, [user]);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/alumni/stories/${id}/status`, { status });
            toast.success(`Story ${status}!`);
            fetchStories();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/alumni/stories', formData);
            toast.success('Story submitted for admin approval!');
            setShowForm(false);
            setFormData({ title: '', body: '' });
            fetchStories();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    const content = (
        <div className="soet-stories">
            {user?.role === 'alumni' && !showForm && (
                <div><Button onClick={() => setShowForm(true)}>Share your story</Button></div>
            )}

            {showForm && (
                <form className="soet-story soet-story__form" onSubmit={handleSubmit}>
                    <Field id="story-title" label="Title" required>
                        <Input id="story-title" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                    </Field>
                    <Field id="story-body" label="Your story" required>
                        <Textarea id="story-body" required rows={8} value={formData.body} onChange={(e) => setFormData({ ...formData, body: e.target.value })} />
                    </Field>
                    <p className="soet-story__meta">An administrator reads each story before it is published.</p>
                    <div className="soet-row">
                        <Button type="submit" loading={submitting}>Send for review</Button>
                        <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                    </div>
                </form>
            )}

            {stories.map((story) => (
                <article key={story._id} className="soet-story">
                    <header>
                        <div>
                            <h2>{story.title}</h2>
                            <p className="soet-story__meta">
                                {[story.alumni?.name, new Date(story.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })].filter(Boolean).join(', ')}
                            </p>
                        </div>
                        {user?.role === 'admin' && (
                            <div className="soet-row">
                                <StatusBadge status={story.status} />
                                {story.status === 'pending' && <Button size="sm" onClick={() => updateStatus(story._id, 'published')}>Publish</Button>}
                                {story.status === 'published' && <Button size="sm" variant="secondary" onClick={() => updateStatus(story._id, 'rejected')}>Unpublish</Button>}
                            </div>
                        )}
                    </header>
                    <p className="soet-story__body">{story.body}</p>
                </article>
            ))}

            {stories.length === 0 && <p>No stories have been published yet.{!user && ' Alumni can log in to share the first one.'}</p>}
        </div>
    );

    if (!standalone) return content;

    return (
        <>
            <SEO title="Alumni stories | SOET Ujjain" description="Graduates of SOET, Samrat Vikramaditya University, Ujjain, on their careers since leaving." canonicalUrl="/success-stories" />
            <PageBanner title="Alumni stories" subtitle="Graduates on what they did after SoET." breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Alumni stories' }]} />
            <div className="so-section"><div className="so-wrap">{content}</div></div>
        </>
    );
}
