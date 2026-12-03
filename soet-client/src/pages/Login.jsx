import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Field, Input, Button, Alert, GoogleSignInButton } from '../components/shared';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [showHelpBox, setShowHelpBox] = useState(false);
    const [activeLoginTab, setActiveLoginTab] = useState('student');
    
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Portal Login - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain";
    }, []);

    const handleGoogleCredential = async (credential) => {
        if (!credential) {
            const message = 'Google sign-in did not return a credential. Please try again.';
            setErrorMessage(message);
            toast.error(message);
            return;
        }

        setErrorMessage('');
        setIsSubmitting(true);
        try {
            const result = await googleLogin(credential);
            if (result.requiresRegistration) {
                navigate('/register/student', {
                    state: { googleRegistration: { ...result.profile, registrationToken: result.registrationToken } }
                });
                return;
            }

            toast.success('Student sign-in successful! Redirecting...');
            navigate('/student-dashboard');
        } catch (error) {
            const message = error.response?.data?.error || 'Google sign-in failed. Please try again.';
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        
        const cleanEmail = email.trim();
        if (!cleanEmail || !password) {
            const msg = 'Please enter both institutional email and account password.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        setIsSubmitting(true);
        try {
            const user = await login(cleanEmail, password);
            toast.success('Login successful! Redirecting...');
            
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
            const failMsg = error.response?.data?.error || 'Invalid email or password. Please verify your credentials.';
            setErrorMessage(failMsg);
            toast.error(failMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Portal Sign In"
            error={errorMessage}
            cardMaxWidth="520px"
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
                    aria-selected={activeLoginTab === 'staff'}
                    className={activeLoginTab === 'staff' ? 'is-active' : ''}
                    onClick={() => {
                        setActiveLoginTab('staff');
                        setErrorMessage('');
                    }}
                >
                    Faculty / HOD / Alumni
                </button>
            </div>

            {showHelpBox && (
                <div className="soet-auth-help-box" role="region" aria-label="Account Recovery Instructions">
                    <div className="soet-auth-help-header">
                        <span><i className="fas fa-key" aria-hidden="true" style={{ marginRight: '6px' }}></i> Account Recovery Assistance</span>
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
                        Password reset requests are processed through authorized departmental administration. Please contact your HOD/Department Coordinator or email the SoET IT Cell at <strong>soetvikramujn@gmail.com</strong> with your registered Roll No. or Employee ID.
                    </p>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
                {activeLoginTab === 'student' && (
                    <div className="soet-student-google-login" role="region" aria-label="Student Google sign-in">
                        <GoogleSignInButton
                            onCredential={handleGoogleCredential}
                            onError={() => setErrorMessage('Google sign-in could not be loaded. Please use your portal credentials instead.')}
                        />
                        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                            <div className="soet-auth-divider" role="separator">
                                <div className="soet-auth-divider-line"></div>
                                <span className="soet-auth-divider-text">Or use your portal credentials</span>
                                <div className="soet-auth-divider-line"></div>
                            </div>
                        )}
                    </div>
                )}

                <div className="soet-login-fields">
                    <Field
                        id="loginEmail"
                        label="Institutional Email Address"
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
                            placeholder="e.g. rollno@soet.ac.in or name@vikramuniv.ac.in"
                            disabled={isSubmitting}
                        />
                    </Field>

                    <Field
                        id="loginPassword"
                        label="Account Password"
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
                                placeholder="Enter your account password"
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
                                    color: 'var(--text-muted, #6B6787)',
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
                    <label className="soet-auth-remember">
                        <input 
                            type="checkbox" 
                            checked={rememberMe} 
                            onChange={e => setRememberMe(e.target.checked)} 
                        />
                        <span>Remember session</span>
                    </label>
                    <button 
                        type="button" 
                        onClick={() => setShowHelpBox(prev => !prev)} 
                        className="soet-auth-forgot-btn"
                        aria-expanded={showHelpBox}
                    >
                        Forgot Password?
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
                    <i className="fas fa-sign-in-alt" aria-hidden="true" style={{ marginRight: '8px' }}></i>
                    Sign In to Portal
                </Button>

                <footer className="soet-login-register-footer">
                    {activeLoginTab === 'student' ? (
                        <span>
                            New to the portal? <Link to="/register/student">Register as a Student</Link>
                        </span>
                    ) : (
                        <span>
                            New here? Register as{' '}
                            <Link to="/register/teacher">Faculty</Link>
                            {' · '}
                            <Link to="/register/hod">HOD</Link>
                            {' · '}
                            <Link to="/register/alumni">Alumni</Link>
                        </span>
                    )}
                </footer>
            </form>
        </AuthLayout>
    );
}
