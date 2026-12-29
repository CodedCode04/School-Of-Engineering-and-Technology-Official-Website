import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Field, Input, Button, Alert, GoogleSignInButton } from '../components/shared';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [showHelpBox, setShowHelpBox] = useState(false);
    const [activeLoginTab, setActiveLoginTab] = useState('student');
    
    const { login, googleLogin, resendConfirmation } = useAuth();
    const [needsConfirmation, setNeedsConfirmation] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Portal Login - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain";
    }, []);

    const handleGoogleCredential = async (credential) => {
        if (!credential) {
            const message = 'Google sign-in didn’t finish. Try again.';
            setErrorMessage(message);
            toast.error(message);
            return;
        }

        setErrorMessage('');
        setIsSubmitting(true);
        try {
            const result = await googleLogin(credential, activeLoginTab);
            if (result.requiresRegistration) {
                navigate(`/register/${activeLoginTab}`, {
                    state: { googleRegistration: { ...result.profile, registrationToken: result.registrationToken } }
                });
                return;
            }

            toast.success('Logged in');
            if (result.passwordRemoved) {
                toast('Your email is now confirmed by Google, so the old password was switched off. You can set a new one with the key button in the portal.', { duration: 12000 });
            }
            navigate(result.user.role === 'alumni' ? '/alumni' : '/student-dashboard');
        } catch (error) {
            const message = error.response?.data?.error || 'Google sign-in failed. Please try again.';
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        setIsSubmitting(true);
        try {
            const { message } = await resendConfirmation(email.trim(), password);
            setErrorMessage('');
            setNeedsConfirmation(false);
            toast.success(message);
        } catch (error) {
            setErrorMessage(error.response?.data?.error || 'The email could not be sent. Try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setNeedsConfirmation(false);
        
        const cleanEmail = email.trim();
        if (!cleanEmail || !password) {
            const msg = 'Enter your email and password.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        setIsSubmitting(true);
        try {
            const user = await login(cleanEmail, password, activeLoginTab);
            toast.success('Logged in');

            if (user.mustChangePassword) {
                navigate('/account/password');
                return;
            }

            if (user.status !== 'approved' && user.role !== 'admin') {
                if (user.role === 'student') {
                    navigate('/student-dashboard');
                    return;
                }
                if (user.role === 'alumni') {
                    navigate('/alumni');
                    return;
                }
                navigate('/awaiting-approval');
                return;
            }

            switch(user.role) {
                case 'admin': navigate('/admin-dashboard'); break;
                case 'hod': navigate('/hod-dashboard'); break;
                case 'teacher': navigate('/teacher-dashboard'); break;
                case 'student': navigate('/student-dashboard'); break;
                case 'tpo': navigate('/tpo-dashboard'); break;
                case 'alumni': navigate('/alumni'); break;
                default: navigate('/');
            }
        } catch (error) {
            const failMsg = error.response?.data?.error || 'That email and password don’t match. Check both and try again.';
            setErrorMessage(failMsg);
            setNeedsConfirmation(error.response?.data?.code === 'EMAIL_NOT_CONFIRMED');
            toast.error(failMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Log in"
            error={errorMessage}
            cardMaxWidth="460px"
            className="soet-login-page"
        >
            <div className="soet-login-role-tabs" role="tablist" aria-label="Select portal user type">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeLoginTab === 'student'}
                    className={activeLoginTab === 'student' ? 'is-active' : ''}
                    onClick={() => {
                        setActiveLoginTab('student');
                        setErrorMessage('');
                    }}
                >
                    Student
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeLoginTab === 'alumni'}
                    className={activeLoginTab === 'alumni' ? 'is-active' : ''}
                    onClick={() => {
                        setActiveLoginTab('alumni');
                        setErrorMessage('');
                    }}
                >
                    Alumni
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeLoginTab === 'staff'}
                    className={activeLoginTab === 'staff' ? 'is-active' : ''}
                    onClick={() => {
                        setActiveLoginTab('staff');
                        setErrorMessage('');
                    }}
                >
                    Faculty, HOD or Admin
                </button>
            </div>

            {needsConfirmation && (
                <div style={{ marginBottom: '16px' }}>
                    <Button variant="secondary" size="sm" onClick={handleResend} disabled={isSubmitting}>Send the link again</Button>
                </div>
            )}

            {showHelpBox && (
                <div className="soet-auth-help-box" role="region" aria-label="Account Recovery Instructions">
                    <div className="soet-auth-help-header">
                        <span>Reset your password</span>
                        <button 
                            type="button" 
                            className="soet-auth-help-close" 
                            onClick={() => setShowHelpBox(false)}
                            aria-label="Close recovery instructions"
                        >
                            <i className="fas fa-times" aria-hidden="true"></i>
                        </button>
                    </div>
                    <p style={{ margin: 0 }}>
                        Students and alumni can log in with Google using the same email, and then set a new password. Everyone else gets a temporary password from the school office: email <a href="mailto:soetvikramujn@gmail.com">soetvikramujn@gmail.com</a> with your enrolment number or employee ID.
                    </p>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
                {activeLoginTab !== 'staff' && (
                    <div className="soet-student-google-login" role="region" aria-label="Google sign-in">
                        <GoogleSignInButton
                            onCredential={handleGoogleCredential}
                            onError={() => setErrorMessage('Google sign-in didn’t load. Log in with your email instead.')}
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

                <div className="soet-login-fields">
                    <Field
                        id="loginEmail"
                        label="Email"
                        required
                    >
                        <Input 
                            id="loginEmail"
                            type="email"
                            value={email}
                            onChange={e => {
                                setEmail(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                            autoComplete="email"
                            placeholder="name@vikramuniv.ac.in"
                            disabled={isSubmitting}
                        />
                    </Field>

                    <Field
                        id="loginPassword"
                        label="Password"
                        required
                    >
                        <div style={{ position: 'relative', width: '100%' }}>
                            <Input
                                id="loginPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={e => {
                                    setPassword(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                required
                                autoComplete="current-password"
                                disabled={isSubmitting}
                                style={{ paddingRight: '44px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(prev => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--text-muted)',
                                    padding: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '15px'
                                }}
                            >
                                <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"} aria-hidden="true"></i>
                            </button>
                        </div>
                    </Field>
                </div>

                {/* Options Row */}
                <div className="soet-auth-options-row">
                    <button 
                        type="button" 
                        onClick={() => setShowHelpBox(prev => !prev)} 
                        className="soet-auth-forgot-btn"
                        aria-expanded={showHelpBox}
                    >
                        Forgot your password?
                    </button>
                </div>

                {/* Submit Button */}
                <Button 
                    type="submit" 
                    variant="primary"
                    size="sm"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    className="soet-login-submit"
                >
                    Log in
                </Button>

                <footer className="soet-login-register-footer">
                    {activeLoginTab !== 'staff' ? (
                        <span>
                            No account yet? <Link to={`/register/${activeLoginTab}`}>Create {activeLoginTab === 'alumni' ? 'an alumni' : 'a student'} account</Link>
                        </span>
                    ) : (
                        <span>
                            No account yet? Register as{' '}
                            <Link to="/register/teacher">faculty</Link>
                            {' or '}
                            <Link to="/register/hod">HOD</Link>
                        </span>
                    )}
                </footer>
            </form>
        </AuthLayout>
    );
}
