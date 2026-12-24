import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { resolveAssetUrl } from '../utils/assetUrl';
import './AlumniProfileCompletion.css';

const AlumniProfileCompletion = ({ onComplete }) => {
    const { user, api } = useAuth();
    const navigate = useNavigate();
    const [branches, setBranches] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        enrollmentNo: '',
        branch: '',
        passingYear: new Date().getFullYear(),
        company: '',
        role: '',
        location: '',
        email: user?.email || '',
        phone: '',
        linkedin: ''
    });
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);

    useEffect(() => {
        api.get('/branches').then(res => setBranches(res.data)).catch(() => {});

        api.get('/alumni/profile').then(res => {
            if (res.data) {
                setFormData({
                    enrollmentNo: res.data.enrollmentNo || '',
                    branch: res.data.branch?._id || res.data.branch || '',
                    passingYear: res.data.passingYear || new Date().getFullYear(),
                    company: res.data.company || '',
                    role: res.data.role || '',
                    location: res.data.location || '',
                    email: res.data.email || user?.email || '',
                    phone: res.data.phone || '',
                    linkedin: res.data.linkedin || ''
                });
                if (res.data.photo) setPhotoPreview(res.data.photo);
            }
        }).catch(() => {});
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast.error('File too large (max 5MB)'); return; }
        if (!file.type.match(/image\/(jpeg|png|gif)/)) { toast.error('Only JPG, PNG, GIF allowed'); return; }
        setPhoto(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (photo) data.append('photo', photo);

            await api.post('/alumni/profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Profile submitted for approval!');
            if (onComplete) onComplete();
            else navigate('/alumni');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: '700px', margin: '40px auto', padding: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '6px', padding: '30px', boxShadow: 'none' }}>
                <h2 style={{ color: 'var(--indigo-800)', marginBottom: '8px', textAlign: 'center' }}>Complete Your Alumni Profile</h2>
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '24px', fontSize: '0.9rem' }}>
                    Please provide your details so we can verify your alumni status.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="alumni-profile-fields">
                        {[
                            { label: 'Enrollment No *', name: 'enrollmentNo', type: 'text', required: true, pattern: '[A-Za-z0-9/-]{3,30}', title: 'Use 3-30 letters, numbers, slashes, or hyphens.' },
                            { label: 'Passing Year *', name: 'passingYear', type: 'number', required: true, min: 1950, max: new Date().getFullYear() + 10 },
                            { label: 'Phone *', name: 'phone', type: 'tel', required: true, pattern: '[0-9+() -]{7,20}', title: 'Enter a phone number using 7-20 digits or common phone punctuation.' },
                            { label: 'Email', name: 'email', type: 'email' },
                            { label: 'Current Company', name: 'company', type: 'text' },
                            { label: 'Job Role / Title', name: 'role', type: 'text' },
                            { label: 'Location / City', name: 'location', type: 'text' },
                            { label: 'LinkedIn URL', name: 'linkedin', type: 'url' },
                        ].map(field => (
                            <div key={field.name}>
                                <label htmlFor="alumniprofilecompletion-field-1" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-body)', marginBottom: '4px' }}>
                                    {field.label}
                                </label>
                                <input id="alumniprofilecompletion-field-1"
                                    type={field.type}
                                    name={field.name}
                                    required={field.required}
                                    pattern={field.pattern}
                                    title={field.title}
                                    min={field.min}
                                    max={field.max}
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--line-strong)', borderRadius: '4px', boxSizing: 'border-box' }}
                                />
                            </div>
                        ))}

                        <div style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="alumniprofilecompletion-field-2" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-body)', marginBottom: '4px' }}>
                                Branch / Program *
                            </label>
                            <select id="alumniprofilecompletion-field-2"
                                name="branch"
                                required
                                value={formData.branch}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--line-strong)', borderRadius: '4px' }}
                            >
                                <option value="">Select Branch</option>
                                {['B.Tech', 'M.Tech', 'M.Tech (Working Professionals)', 'Diploma'].map(prog => {
                                    const group = branches.filter(b => b.program === prog);
                                    if (group.length === 0) return null;
                                    return (
                                        <optgroup key={prog} label={prog}>
                                            {group.map(b => (
                                                <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                                            ))}
                                        </optgroup>
                                    );
                                })}
                            </select>
                        </div>

                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-body)', marginBottom: '4px' }}>
                                Profile Photo (JPG/PNG/GIF, max 5MB)
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                {photoPreview && (
                                    <img src={resolveAssetUrl(photoPreview)}
                                        alt="Preview"
                                        style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '50%', border: '2px solid var(--indigo-800)' }}
                                    />
                                )}
                                <input type="file" accept="image/jpeg,image/png,image/gif" onChange={handleFileChange} />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            marginTop: '24px', width: '100%', padding: '12px',
                            background: submitting ? 'var(--text-muted)' : 'var(--indigo-800)', color: '#fff',
                            border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: submitting ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {submitting ? 'Submitting...' : 'Save Profile'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AlumniProfileCompletion;
