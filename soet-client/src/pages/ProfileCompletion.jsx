import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import FormPageLayout from '../components/FormPageLayout';
import StudentProfileForm from '../components/StudentProfileForm';
import { apiErrorMessage } from '../utils/apiError';

/**
 * New students send these details when they register. This page is for students
 * whose details were rejected, and for older accounts that never sent them.
 */
export default function ProfileCompletion() {
    const { api, user, logout } = useAuth();
    const navigate = useNavigate();
    const [initialValues, setInitialValues] = useState(() => ({ name: user?.name, email: user?.email }));
    const [existingPhotoUrl, setExistingPhotoUrl] = useState('');
    const [isResubmit, setIsResubmit] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    useEffect(() => {
        document.title = "Student Profile Completion - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain";

        api.get('/student/profile').then(({ data }) => {
            if (data.verificationStatus !== 'rejected') {
                navigate('/student-dashboard');
                return;
            }
            setIsResubmit(true);
            setRejectionReason(data.rejectionReason);
            setExistingPhotoUrl(data.photo || '');
            setInitialValues({
                ...data,
                branch: data.branch?._id || data.branch,
                validUntil: data.validUntil ? new Date(data.validUntil).toISOString().split('T')[0] : ''
            });
        }).catch(() => {
            // 404 means the student has not sent any details yet.
        });
    }, [api, navigate]);

    const handleSubmit = async (data) => {
        setSubmitError('');
        setIsSubmitting(true);
        try {
            await api.post('/student/profile', data);
            toast.success('Profile submitted successfully');
            navigate('/awaiting-approval');
        } catch (error) {
            const message = apiErrorMessage(error, 'Submission failed');
            setSubmitError(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <FormPageLayout
            title="Student Profile Completion"
            subtitle="You must complete your profile before accessing the dashboard."
            onLogout={logout}
        >
            {isResubmit && (
                <div className="form-alert-error" role="alert" aria-live="polite">
                    <i className="fas fa-exclamation-circle form-alert-icon" aria-hidden="true"></i>
                    <div className="form-alert-content">
                        <strong>Your previous submission was rejected.</strong><br/>
                        Reason: {rejectionReason}
                    </div>
                </div>
            )}

            {submitError && (
                <div className="form-alert-error" role="alert" aria-live="assertive">
                    <i className="fas fa-exclamation-circle form-alert-icon" aria-hidden="true"></i>
                    <div className="form-alert-content">
                        <strong>Submission Error:</strong> {submitError}
                    </div>
                </div>
            )}

            <StudentProfileForm
                initialValues={initialValues}
                existingPhotoUrl={existingPhotoUrl}
                isSubmitting={isSubmitting}
                submitLabel={isResubmit ? 'Resubmit Profile' : 'Submit Profile'}
                onSubmit={handleSubmit}
            />
        </FormPageLayout>
    );
}
