import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import useBranches from '../hooks/useBranches';
import FormPageLayout from '../components/FormPageLayout';
import StudentProfileForm from '../components/StudentProfileForm';
import AlumniProfileForm from '../components/AlumniProfileForm';
import { apiErrorMessage } from '../utils/apiError';
import {
    Alert,
    AuthLayout,
    Field,
    Input,
    Select,
    Button,
    StateCard,
    GoogleSignInButton
} from '../components/shared';

export default function Register() {
    const { role } = useParams(); // student, teacher, hod, alumni
    const navigate = useNavigate();
    const location = useLocation();
    const { register, googleLogin, registerGoogleUser } = useAuth();
    
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [staff, setStaff] = useState({ employeeId: '', designation: '', phone: '' });
    const [branch, setBranch] = useState('');
    const { branches, loading: branchesLoading, error: branchesError } = useBranches();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [googleRegistration, setGoogleRegistration] = useState(null);

    const canUseGoogle = role === 'student' || role === 'alumni';
    const roleDisplayName = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Student';
    const pageTitle = `${roleDisplayName} Registration`;
    const pageSubtitle = "Create your institutional account to access the SoET portal.";
    const programOrder = ['B.Tech', 'M.Tech', 'M.Tech (Working Professionals)', 'Diploma', 'Other'];
    const branchPrograms = [...new Set(branches.map(branch => branch.program || 'Other'))]
        .sort((a, b) => {
            const aIndex = programOrder.indexOf(a);
            const bIndex = programOrder.indexOf(b);
            if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
            if (aIndex === -1) return 1;
            if (bIndex === -1) return -1;
            return aIndex - bIndex;
        });

    useEffect(() => {
        document.title = `${pageTitle} - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain`;
    }, [pageTitle]);

    useEffect(() => {
        const registration = canUseGoogle ? location.state?.googleRegistration : null;
        if (registration?.registrationToken) setGoogleRegistration(registration);
    }, [location.state, canUseGoogle]);

    // Allowed registration roles guard
    if (!['student', 'teacher', 'hod', 'alumni'].includes(role)) {
        return (
            <AuthLayout
                title="Registration"
                subtitle="Institutional Account Clearance"
            >
                <StateCard
                    variant="error"
                    title="Invalid Registration Role"
                    description="The requested registration role is invalid or not permitted. Please return to the login portal."
                    actionButton={
                        <Button to="/login" variant="primary" icon="fas fa-sign-in-alt">
                            Back to Login
                        </Button>
                    }
                />
            </AuthLayout>
        );
    }

    const submitRegistration = async (data) => {
        setErrorMessage('');
        setIsSubmitting(true);
        try {
            if (googleRegistration) {
                data.append('registrationToken', googleRegistration.registrationToken);
                await registerGoogleUser(data);
                navigate('/awaiting-approval');
            } else {
                const { mustConfirmEmail, emailSent, user } = await register(data);
                navigate('/awaiting-approval', { state: mustConfirmEmail ? { confirmEmail: user.email, emailSent } : null });
            }
            toast.success('Registration received');
        } catch (error) {
            const msg = apiErrorMessage(error, 'Registration failed');
            if (googleRegistration && error.response?.status === 401) {
                // The Google sign-up expired. What was typed stays in the form.
                setGoogleRegistration(null);
                navigate(`/register/${role}`, { replace: true, state: null });
            }
            setErrorMessage(msg);
            toast.error(msg);
            window.scrollTo({ top: 0 });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStaffSubmit = (e) => {
        e.preventDefault();
        submitRegistration({ name, email, password, role, branch, ...staff });
    };

    const handleStudentSubmit = (data) => {
        data.append('role', 'student');
        submitRegistration(data);
    };

    const handleAlumniSubmit = ({ role: jobTitle, ...values }, photo) => {
        const data = new FormData();
        Object.entries({ ...values, jobTitle, role: 'alumni' }).forEach(([key, value]) => data.append(key, value));
        if (photo) data.append('photo', photo);
        submitRegistration(data);
    };

    const handleGoogleCredential = async (credential) => {
        if (!credential) {
            const message = 'Google sign-up did not return a credential. Please try again.';
            setErrorMessage(message);
            toast.error(message);
            return;
        }

        setErrorMessage('');
        setIsSubmitting(true);
        try {
            const result = await googleLogin(credential, role);
            if (result.requiresRegistration) {
                const registration = {
                    ...result.profile,
                    registrationToken: result.registrationToken
                };
                navigate(`/register/${role}`, { replace: true, state: { googleRegistration: registration } });
                return;
            }

            toast.success('You already have an account. Logged in.');
            navigate(result.user.role === 'alumni' ? '/alumni' : '/student-dashboard');
        } catch (error) {
            const message = error.response?.data?.error || 'Google sign-up failed. Please try again.';
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (canUseGoogle) {
        const formProps = {
            initialValues: googleRegistration,
            askPassword: !googleRegistration,
            emailLocked: Boolean(googleRegistration),
            submitLabel: 'Send for approval'
        };
        return (
            <FormPageLayout
                title={pageTitle}
                subtitle="Fill in this form once. You can use the portal as soon as the school approves it."
                topAction={<Link to="/login" className="btn-shared btn-ghost-light form-page-logout-btn">Log in</Link>}
            >
                {errorMessage && <div style={{ marginBottom: '20px' }}><Alert variant="error">{errorMessage}</Alert></div>}
                {!googleRegistration && (
                    <div className="soet-student-google-register">
                        <GoogleSignInButton
                            text="signup_with"
                            onCredential={handleGoogleCredential}
                            onError={() => setErrorMessage('Google sign-up could not be loaded. Please use email registration instead.')}
                        />
                        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                            <div className="soet-auth-divider" role="separator">
                                <div className="soet-auth-divider-line"></div>
                                <span className="soet-auth-divider-text">or use your email</span>
                                <div className="soet-auth-divider-line"></div>
                            </div>
                        )}
                    </div>
                )}
                {role === 'student'
                    ? <StudentProfileForm {...formProps} isSubmitting={isSubmitting} onSubmit={handleStudentSubmit} />
                    : <AlumniProfileForm {...formProps} isRegistration submitting={isSubmitting} onSubmit={handleAlumniSubmit} />}
            </FormPageLayout>
        );
    }

    return (
        <AuthLayout
            title={pageTitle}
            subtitle={pageSubtitle}
            error={errorMessage}
        >
            <form onSubmit={handleStaffSubmit} noValidate={false} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <Field id="reg-name" label="Full name" required>
                    <Input 
                        id="reg-name"
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        required 
                        autoComplete="name"
                        placeholder="e.g. Rahul Sharma"
                    />
                </Field>
                
                <Field id="reg-email" label="Email" required>
                    <Input 
                        id="reg-email"
                        type="email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)} 
                        required 
                        autoComplete="email"
                        placeholder="name@institution.edu"
                    />
                </Field>

                <Field id="reg-password" label="Password" helper="At least 8 characters" required>
                    <Input
                        id="reg-password"
                        minLength={8}
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                    />
                </Field>

                {[
                    ['employeeId', 'Employee ID', 'text', 'off'],
                    ['designation', 'Designation', 'text', 'organization-title'],
                    ['phone', 'Phone', 'tel', 'tel']
                ].map(([key, label, type, autoComplete]) => (
                    <Field key={key} id={`reg-${key}`} label={label} required>
                        <Input
                            type={type}
                            value={staff[key]}
                            onChange={e => setStaff(prev => ({ ...prev, [key]: e.target.value }))}
                            autoComplete={autoComplete}
                        />
                    </Field>
                ))}

                <Field id="reg-branch" label="Branch" required>
                    <Select 
                        id="reg-branch"
                        value={branch} 
                        onChange={e => setBranch(e.target.value)} 
                        required 
                        disabled={branchesLoading || branches.length === 0}
                        placeholder={
                            branchesLoading
                                ? 'Loading branches...'
                                : branchesError
                                    ? 'Branches unavailable'
                                    : 'Choose your branch'
                        }
                    >
                        {branchPrograms.map(prog => {
                            const group = branches.filter(b => (b.program || 'Other') === prog);
                            return (
                                <optgroup key={prog} label={prog}>
                                    {group.map(b => (
                                        <option key={b._id} value={b._id}>
                                            {b.name}{b.code ? ` (${b.code})` : ''}
                                        </option>
                                    ))}
                                </optgroup>
                            );
                        })}
                    </Select>
                    {branchesError && (
                        <small role="alert" style={{ color: 'var(--maroon-600)' }}>
                            {branchesError}
                        </small>
                    )}
                </Field>

                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Button 
                        type="submit" 
                        variant="primary"
                        loading={isSubmitting}
                        style={{ width: '100%' }}
                    >
                        Create account
                    </Button>
                    
                    <div style={{ textAlign: 'center' }}>
                        <Link 
                            to="/login" 
                            style={{ 
                                color: 'var(--indigo-800)', 
                                textDecoration: 'underline', 
                                fontSize: '15px', 
                                fontWeight: '600'
                            }}
                        >
                            Already have an account? Log in
                        </Link>
                    </div>
                </div>
            </form>
        </AuthLayout>
    );
}
