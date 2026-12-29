import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import useBranches from '../hooks/useBranches';
import { resolveAssetUrl } from '../utils/assetUrl';
import './AlumniProfileForm.css';

const PROFILE = {
    enrollmentNo: '',
    branch: '',
    passingYear: new Date().getFullYear(),
    company: '',
    role: '',
    location: '',
    email: '',
    phone: '',
    linkedin: ''
};

/**
 * The details of an alumni profile. Used once at registration (isRegistration),
 * and later to edit the profile. onSubmit receives the form values and the photo.
 */
export default function AlumniProfileForm({
    initialValues,
    existingPhotoUrl = '',
    isRegistration = false,
    askPassword = false,
    emailLocked = false,
    submitting = false,
    submitLabel,
    onSubmit
}) {
    const { branches, loading: branchesLoading, error: branchesError } = useBranches();
    const [formData, setFormData] = useState({ ...PROFILE, name: '', password: '' });
    const [photo, setPhoto] = useState(null);
    const [newPhotoPreview, setPhotoPreview] = useState(null);
    const photoPreview = newPhotoPreview || existingPhotoUrl;

    // Fill in what is already known without losing what has been typed.
    useEffect(() => {
        if (!initialValues) return;
        const known = Object.fromEntries(['name', ...Object.keys(PROFILE)]
            .filter(key => initialValues[key])
            .map(key => [key, initialValues[key]]));
        setFormData(prev => ({ ...prev, ...known }));
    }, [initialValues]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast.error('File too large (max 5MB)'); return; }
        if (!file.type.match(/image\/(jpeg|png|gif)/)) { toast.error('Only JPG, PNG, GIF allowed'); return; }
        setPhoto(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const { name, password, ...profile } = formData;
        onSubmit({
            ...profile,
            ...(isRegistration && { name }),
            ...(askPassword && { password })
        }, photo);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="alumni-profile-fields">
                {[
                    ...(isRegistration ? [{ label: 'Full Name *', name: 'name', type: 'text', required: true, minLength: 2, autoComplete: 'name' }] : []),
                    { label: 'Enrollment No *', name: 'enrollmentNo', type: 'text', required: true, pattern: '[A-Za-z0-9/-]{3,30}', title: 'Use 3-30 letters, numbers, slashes, or hyphens.' },
                    { label: 'Passing Year *', name: 'passingYear', type: 'number', required: true, min: 1950, max: new Date().getFullYear() + 10 },
                    { label: 'Phone *', name: 'phone', type: 'tel', required: true, pattern: '[0-9+() -]{7,20}', title: 'Enter a phone number using 7-20 digits or common phone punctuation.' },
                    { label: 'Email *', name: 'email', type: 'email', required: true, readOnly: emailLocked, autoComplete: 'email' },
                    ...(askPassword ? [{ label: 'Password *', name: 'password', type: 'password', required: true, minLength: 8, autoComplete: 'new-password' }] : []),
                    { label: 'Current Company', name: 'company', type: 'text' },
                    { label: 'Job Role / Title', name: 'role', type: 'text' },
                    { label: 'Location / City', name: 'location', type: 'text' },
                    { label: 'LinkedIn URL', name: 'linkedin', type: 'url' },
                ].map(field => (
                    <div key={field.name}>
                        <label htmlFor={`alumni-${field.name}`} style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-body)', marginBottom: '4px' }}>
                            {field.label}
                        </label>
                        <input id={`alumni-${field.name}`}
                            type={field.type}
                            name={field.name}
                            required={field.required}
                            pattern={field.pattern}
                            title={field.title}
                            min={field.min}
                            max={field.max}
                            minLength={field.minLength}
                            readOnly={field.readOnly}
                            autoComplete={field.autoComplete}
                            value={formData[field.name]}
                            onChange={handleChange}
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--line-strong)', borderRadius: '4px', boxSizing: 'border-box' }}
                        />
                    </div>
                ))}

                <div style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="alumni-branch" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-body)', marginBottom: '4px' }}>
                        Branch / Program *
                    </label>
                    <select id="alumni-branch"
                        name="branch"
                        required
                        value={formData.branch}
                        onChange={handleChange}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--line-strong)', borderRadius: '4px' }}
                    >
                        <option value="">{branchesLoading ? 'Loading branches...' : 'Select Branch'}</option>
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
                    {branchesError && <small role="alert" style={{ color: 'var(--maroon-600)' }}>{branchesError}</small>}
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
                {submitting ? 'Submitting...' : submitLabel}
            </button>
        </form>
    );
}
