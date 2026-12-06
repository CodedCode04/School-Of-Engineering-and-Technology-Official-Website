import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { publicApi } from '../services/api';
import {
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
    const { register, googleLogin, registerGoogleStudent } = useAuth();
    
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [branch, setBranch] = useState('');
    const [branches, setBranches] = useState([]);
    const [branchesLoading, setBranchesLoading] = useState(true);
    const [branchesError, setBranchesError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [googleRegistration, setGoogleRegistration] = useState(null);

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
        const registration = role === 'student' ? location.state?.googleRegistration : null;
        if (!registration?.registrationToken) return;

        setGoogleRegistration(registration);
        setName(registration.name);
        setEmail(registration.email);
        setPassword('');
    }, [location.state, role]);

    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const res = await publicApi.get('/branches');
                if (!Array.isArray(res.data)) {
                    throw new Error('Branches response was not a list');
                }
                setBranches(res.data);
            } catch (error) {
                console.error('Failed to fetch branches', error);
                setBranches([]);
                setBranchesError('Unable to load branches. Please refresh the page and try again.');
            } finally {
                setBranchesLoading(false);
            }
        };
        fetchBranches();
    }, []);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setIsSubmitting(true);
        try {
            if (googleRegistration) {
                await registerGoogleStudent(googleRegistration.registrationToken, branch);
            } else {
                await register({ name, email, password, role, branch });
            }
            toast.success('Registration successful. Pending approval.');
            navigate('/awaiting-approval');
        } catch (error) {
            const msg = error.response?.data?.error || 'Registration failed';
            if (googleRegistration && error.response?.status === 401) {
                setGoogleRegistration(null);
                setName('');
                setEmail('');
                navigate(`/register/${role}`, { replace: true, state: null });
            }
            setErrorMessage(msg);
            toast.error(msg);
        } finally {
            setIsSubmitting(false);
        }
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
            const result = await googleLogin(credential);
            if (result.requiresRegistration) {
                const registration = {
                    ...result.profile,
                    registrationToken: result.registrationToken
                };
                setGoogleRegistration(registration);
                setName(registration.name);
                setEmail(registration.email);
                setPassword('');
                navigate('/register/student', { replace: true, state: { googleRegistration: registration } });
                return;
            }

            toast.success('Student sign-in successful! Redirecting...');
            navigate('/student-dashboard');
        } catch (error) {
            const message = error.response?.data?.error || 'Google sign-up failed. Please try again.';
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={pageTitle}
            subtitle={pageSubtitle}
            error={errorMessage}
        >
            {role === 'student' && !googleRegistration && (
                <div className="soet-student-google-register">
                    <GoogleSignInButton
                        text="signup_with"
                        onCredential={handleGoogleCredential}
                        onError={() => setErrorMessage('Google sign-up could not be loaded. Please use email registration instead.')}
                    />
                    {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                        <div className="soet-auth-divider" role="separator">
                            <div className="soet-auth-divider-line"></div>
                            <span className="soet-auth-divider-text">OR REGISTER WITH EMAIL</span>
                            <div className="soet-auth-divider-line"></div>
                        </div>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate={false} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <Field id="reg-name" label="Full Name" required>
                    <Input 
                        id="reg-name"
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        required 
                        readOnly={Boolean(googleRegistration)}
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
                        readOnly={Boolean(googleRegistration)}
                        autoComplete="email"
                        placeholder="name@institution.edu"
                    />
                </Field>
                
                {!googleRegistration && (
                    <Field id="reg-password" label="Password" required>
                        <Input 
                            id="reg-password"
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            required 
                            autoComplete="new-password"
                            placeholder="Create account password"
                        />
                    </Field>
                )}

                <Field id="reg-branch" label="Branch / Specialization" required>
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
                                    : 'Select Branch / Program'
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
                        <small role="alert" style={{ color: 'var(--maroon-600, #A3234B)' }}>
                            {branchesError}
                        </small>
                    )}
                </Field>

                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Button 
                        type="submit" 
                        variant="primary"
                        loading={isSubmitting}
                        icon="fas fa-arrow-right"
                        iconPosition="right"
                        style={{ width: '100%' }}
                    >
                        {googleRegistration ? 'Complete Registration' : 'Register'}
                    </Button>
                    
                    <div style={{ textAlign: 'center' }}>
                        <Link 
                            to="/login" 
                            style={{ 
                                color: 'var(--indigo-800, #2B2185)', 
                                textDecoration: 'none', 
                                fontSize: '14px', 
                                fontWeight: '600'
                            }}
                            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                        >
                            Already have an account? Login
                        </Link>
                    </div>
                </div>
            </form>
        </AuthLayout>
    );
}
