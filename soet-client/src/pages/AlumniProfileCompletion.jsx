import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import AlumniProfileForm from '../components/AlumniProfileForm';
import { apiErrorMessage } from '../utils/apiError';

const AlumniProfileCompletion = ({ onComplete }) => {
    const { user, api } = useAuth();
    const navigate = useNavigate();
    const [initialValues, setInitialValues] = useState(() => ({ email: user?.email }));
    const [existingPhotoUrl, setExistingPhotoUrl] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.get('/alumni/profile').then(({ data }) => {
            setInitialValues({ ...data, branch: data.branch?._id || data.branch, email: data.email || user?.email });
            setExistingPhotoUrl(data.photo || '');
        }).catch(() => {});
    }, []);

    const handleSubmit = async (values, photo) => {
        setSubmitting(true);
        try {
            const data = new FormData();
            Object.keys(values).forEach(key => data.append(key, values[key]));
            if (photo) data.append('photo', photo);

            await api.post('/alumni/profile', data);
            toast.success('Profile saved');
            if (onComplete) onComplete();
            else navigate('/alumni');
        } catch (error) {
            toast.error(apiErrorMessage(error, 'Submission failed'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ maxWidth: '700px', margin: '40px auto', padding: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '6px', padding: '30px', boxShadow: 'none' }}>
                <h2 style={{ color: 'var(--indigo-800)', marginBottom: '8px', textAlign: 'center' }}>Your alumni profile</h2>
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '24px', fontSize: '0.9rem' }}>
                    The school uses these details to verify your alumni status.
                </p>

                <AlumniProfileForm
                    initialValues={initialValues}
                    existingPhotoUrl={existingPhotoUrl}
                    submitting={submitting}
                    submitLabel="Save Profile"
                    onSubmit={handleSubmit}
                />
            </div>
        </div>
    );
};

export default AlumniProfileCompletion;
