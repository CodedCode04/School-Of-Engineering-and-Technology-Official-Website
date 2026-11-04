import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import { resolveAssetUrl } from '../utils/assetUrl';
import { getAnnouncements } from '../services/announcement.service';
import {
    BTECH_SYLLABI,
    MTECH_SYLLABI,
    WORKING_PROFESSIONALS_SYLLABI,
    DIPLOMA_SYLLABI
} from './Syllabus';

export default function StudentDashboard() {
    const { api, user } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentTab = searchParams.get('tab') || 'overview';

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Syllabus state
    const [selectedProgram, setSelectedProgram] = useState('all');
    const [syllabusSearch, setSyllabusSearch] = useState('');
    const [dynamicSyllabi, setDynamicSyllabi] = useState([]);

    // Announcements state
    const [announcements, setAnnouncements] = useState([]);
    const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
    const [announcementCategory, setAnnouncementCategory] = useState('all');
    const [announcementSearch, setAnnouncementSearch] = useState('');

    const navItems = getRoleNavItems('student', currentTab);

    // Fetch student profile
    useEffect(() => {
        api.get('/student/profile')
            .then(res => {
                const data = res.data;
                if (!data || data.verificationStatus === 'not_submitted' || data.verificationStatus === 'rejected') {
                    navigate('/student/profile-completion');
                } else if (data.verificationStatus === 'pending') {
                    navigate('/student/verification-pending');
                } else {
                    setProfile(data);
                    setLoading(false);
                }
            })
            .catch(err => {
                if (err.response && err.response.status === 404) {
                    navigate('/student/profile-completion');
                } else {
                    console.error("Failed to load profile", err);
                    setLoading(false);
                }
            });
    }, [api, navigate]);

    // Fetch dynamic syllabi when on syllabus tab
    useEffect(() => {
        if (currentTab === 'syllabus') {
            api.get('/syllabus')
                .then(res => {
                    if (Array.isArray(res.data)) {
                        setDynamicSyllabi(res.data);
                    }
                })
                .catch(() => {
                    // Fail silently
                });
        }
    }, [currentTab, api]);

    // Fetch announcements when on announcements tab or overview
    useEffect(() => {
        const loadAnnouncements = async () => {
            setLoadingAnnouncements(true);
            try {
                const res = await getAnnouncements();
                setAnnouncements(res.data?.data || res.data || []);
            } catch (err) {
                console.error("Failed to fetch announcements", err);
            } finally {
                setLoadingAnnouncements(false);
            }
        };
        loadAnnouncements();
    }, []);

    const setTab = (tab) => {
        if (tab === 'overview') {
            setSearchParams({});
        } else {
            setSearchParams({ tab });
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#FFFAF3', color: '#1E1760', fontFamily: 'Inter, sans-serif' }}>
                <div style={{ textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: '#1E1760', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>Loading Student Dashboard...</p>
                </div>
            </div>
        );
    }

    const branchName = profile?.branch?.name || (typeof profile?.branch === 'string' ? profile.branch : 'Engineering');

    // Find student's own branch syllabus from BTECH_SYLLABI
    const myBranchSyllabus = BTECH_SYLLABI.find(s => {
        const bLower = branchName.toLowerCase();
        const titleLower = s.title.toLowerCase();
        const codeLower = s.code.toLowerCase();
        return bLower.includes(titleLower) || titleLower.includes(bLower) || bLower.includes(codeLower);
    });

    // Dynamic titles and subtitles based on tab
    let pageTitle = "Student Dashboard";
    let pageSubtitle = "Academic Progress, Verified Credentials & Department Portal";
    if (currentTab === 'syllabus') {
        pageTitle = "My Branch Syllabus & Department Curricula";
        pageSubtitle = `Semester examination schemes, course outcomes & reference downloads for ${branchName}`;
    } else if (currentTab === 'announcements') {
        pageTitle = "Official Announcements & Circulars";
        pageSubtitle = "Real-time departmental notices, academic schedules, exam timetables & alerts";
    }

    // Filtered announcements
    const filteredAnnouncements = announcements.filter(item => {
        const matchesCategory = announcementCategory === 'all' || item.category?.toLowerCase() === announcementCategory.toLowerCase();
        const matchesSearch = !announcementSearch.trim() || 
            item.title?.toLowerCase().includes(announcementSearch.toLowerCase()) ||
            item.content?.toLowerCase().includes(announcementSearch.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Program syllabi lists
    const allProgramsList = [
        ...BTECH_SYLLABI.map(s => ({ ...s, progCategory: 'btech' })),
        ...MTECH_SYLLABI.map(s => ({ ...s, progCategory: 'mtech' })),
        ...WORKING_PROFESSIONALS_SYLLABI.map(s => ({ ...s, progCategory: 'wp' })),
        ...DIPLOMA_SYLLABI.map(s => ({ ...s, progCategory: 'diploma' }))
    ];

    const filteredSyllabi = allProgramsList.filter(s => {
        const matchesProg = selectedProgram === 'all' || s.progCategory === selectedProgram;
        const matchesSearch = !syllabusSearch.trim() ||
            s.title?.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
            s.code?.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
            s.description?.toLowerCase().includes(syllabusSearch.toLowerCase());
        return matchesProg && matchesSearch;
    });

    return (
        <DashboardLayout
            title={pageTitle}
            subtitle={pageSubtitle}
            navItems={navItems}
            activeKey={currentTab}
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Link
                        to="/chat"
                        id="student-chat-btn"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            background: '#10B981',
                            color: '#ffffff',
                            borderRadius: '8px',
                            fontWeight: 600,
                            fontSize: '13px',
                            textDecoration: 'none',
                            boxShadow: '0 2px 4px rgba(16, 185, 129, 0.25)',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <i className="fas fa-comments" />
                        <span>Chat Rooms</span>
                        <span style={{
                            background: '#047857',
                            color: '#fff',
                            fontSize: '10px',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em'
                        }}>Live</span>
                    </Link>
                </div>
            }
        >
            {/* IN-DASHBOARD TAB NAVIGATION BAR */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                padding: '6px',
                borderRadius: '12px',
                border: '1px solid #E8E6FA',
                marginBottom: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                overflowX: 'auto'
            }}>
                <button
                    type="button"
                    onClick={() => setTab('overview')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        background: currentTab === 'overview' ? '#1E1760' : 'transparent',
                        color: currentTab === 'overview' ? '#ffffff' : '#4B5563'
                    }}
                >
                    <i className="fas fa-home" />
                    <span>Overview</span>
                </button>

                <button
                    type="button"
                    onClick={() => setTab('syllabus')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        background: currentTab === 'syllabus' ? '#1E1760' : 'transparent',
                        color: currentTab === 'syllabus' ? '#ffffff' : '#4B5563'
                    }}
                >
                    <i className="fas fa-book-open" />
                    <span>My Syllabus</span>
                    <span style={{
                        background: currentTab === 'syllabus' ? 'rgba(255,255,255,0.2)' : '#EEF2FF',
                        color: currentTab === 'syllabus' ? '#ffffff' : '#4F46E5',
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '10px'
                    }}>Sem {profile?.semester || 1}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setTab('announcements')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        background: currentTab === 'announcements' ? '#1E1760' : 'transparent',
                        color: currentTab === 'announcements' ? '#ffffff' : '#4B5563'
                    }}
                >
                    <i className="fas fa-bullhorn" />
                    <span>Announcements</span>
                    {announcements.length > 0 && (
                        <span style={{
                            background: currentTab === 'announcements' ? '#10B981' : '#ECFDF5',
                            color: currentTab === 'announcements' ? '#ffffff' : '#047857',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '10px'
                        }}>{announcements.length}</span>
                    )}
                </button>
            </div>

            {/* TAB 1: OVERVIEW */}
            {currentTab === 'overview' && (
                <>
                    {/* Student Profile Hero Banner */}
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #1E1760 0%, #14103A 60%, #8B1A3D 100%)',
                            borderRadius: '16px',
                            padding: '28px 32px',
                            color: '#ffffff',
                            marginBottom: '28px',
                            boxShadow: '0 10px 25px -5px rgba(20, 16, 58, 0.2)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '20px'
                        }}
                    >
                        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                            <div
                                style={{
                                    width: '76px',
                                    height: '76px',
                                    borderRadius: '50%',
                                    background: '#ffffff',
                                    color: '#1E1760',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '28px',
                                    fontWeight: 800,
                                    border: '3px solid #FDE3BC',
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                                    overflow: 'hidden'
                                }}
                            >
                                {profile?.photo ? (
                                    <img
                                        src={resolveAssetUrl(profile.photo)}
                                        alt={profile.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    (profile?.name || user?.name || 'S').charAt(0).toUpperCase()
                                )}
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                    <span style={{ background: '#10B981', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                                        <i className="fas fa-check-circle" /> Verified Student
                                    </span>
                                    <span style={{ background: 'rgba(255,255,255,0.15)', color: '#FDE3BC', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>
                                        Roll: {profile?.rollNo || 'N/A'}
                                    </span>
                                </div>
                                <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
                                    {profile?.name || user?.name || 'Student'}
                                </h1>
                                <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)', fontSize: '13px' }}>
                                    {branchName} • Semester {profile?.semester || 1} • Batch {profile?.sessionBatch || '2023-2027'} • Enroll: <strong>{profile?.enrollmentNo}</strong>
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <Link
                                to="/student/docs"
                                style={{
                                    background: '#ffffff',
                                    color: '#1E1760',
                                    padding: '10px 18px',
                                    borderRadius: '10px',
                                    fontWeight: 700,
                                    fontSize: '13px',
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                }}
                            >
                                <i className="fas fa-id-card" /> Digital ID Card
                            </Link>
                            <button
                                type="button"
                                onClick={() => setTab('syllabus')}
                                style={{
                                    background: '#3B82F6',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '10px 18px',
                                    borderRadius: '10px',
                                    fontWeight: 600,
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                                }}
                            >
                                <i className="fas fa-book-open" /> View My Syllabus
                            </button>
                        </div>
                    </div>

                    {/* Quick Stat Highlights */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '16px',
                            marginBottom: '28px'
                        }}
                    >
                        <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', border: '1px solid #E8E6FA', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#EEF2FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                                    <i className="fas fa-graduation-cap" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Branch & Sem</div>
                                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E1760' }}>{branchName} (Sem {profile?.semester || 1})</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', border: '1px solid #E8E6FA', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#ECFDF5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                                    <i className="fas fa-hashtag" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Enrollment No</div>
                                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E1760' }}>{profile?.enrollmentNo || 'N/A'}</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', border: '1px solid #E8E6FA', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                                    <i className="fas fa-calendar-alt" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Academic Session</div>
                                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E1760' }}>Batch {profile?.sessionBatch || '2023-2027'}</div>
                                </div>
                            </div>
                        </div>

                        <div 
                            onClick={() => setTab('announcements')}
                            style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', border: '1px solid #E8E6FA', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', cursor: 'pointer' }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#FEF2F2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                                    <i className="fas fa-bullhorn" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Announcements</div>
                                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E1760' }}>{announcements.length} Live Notices</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Access Workflows */}
                    <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#1E1760', marginBottom: '16px', letterSpacing: '-0.01em' }}>
                        Student Portals & Academic Services
                    </h2>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '16px',
                            marginBottom: '28px'
                        }}
                    >
                        {/* 1. My Syllabus Inside Dashboard */}
                        <div
                            onClick={() => setTab('syllabus')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#3B82F6'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#EFF6FF', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-book-open" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Department Syllabus & Schemes
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                View and download syllabus for {branchName} (Semester {profile?.semester || 1}) and access full university schemes right here.
                            </p>
                        </div>

                        {/* 2. Announcements Inside Dashboard */}
                        <div
                            onClick={() => setTab('announcements')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#EF4444'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#FEF2F2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-bullhorn" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Official Circulars & Notices
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                Stay updated with exam schedules, academic notifications, and university circulars without leaving your portal.
                            </p>
                        </div>

                        {/* 3. Academic Portfolio */}
                        <div
                            onClick={() => navigate('/student/portfolio')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#4F46E5'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#EEF2FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-award" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Academic Portfolio & Grades
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                Track your semester SGPA/CGPA, add verified certifications, skills, and hackathon achievements.
                            </p>
                        </div>

                        {/* 4. Digital ID Card */}
                        <div
                            onClick={() => navigate('/student/docs')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#10B981'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#ECFDF5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-id-card" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Digital Student ID Card
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                View and download your official SoET student ID card verified by Samrat Vikramaditya University, Ujjain.
                            </p>
                        </div>

                        {/* 5. Chat Rooms */}
                        <div
                            onClick={() => navigate('/chat')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#10B981'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#ECFDF5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-comments" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Interactive Chat Rooms
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                Collaborate with branch batchmates, ask doubts to faculty, and talk with alumni in dedicated channels.
                            </p>
                        </div>

                        {/* 6. Jobs & Referrals */}
                        <div
                            onClick={() => navigate('/job-referrals')}
                            style={{
                                background: '#ffffff',
                                border: '1px solid #E8E6FA',
                                borderRadius: '14px',
                                padding: '22px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#D97706'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#E8E6FA'; }}
                        >
                            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#FFFBEB', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '14px' }}>
                                <i className="fas fa-briefcase" />
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#1E1760' }}>
                                Jobs &amp; Referrals
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: 1.5 }}>
                                Discover internships and full-time hiring opportunities posted exclusively for SoET students by alumni and TPO.
                            </p>
                        </div>
                    </div>
                </>
            )}

            {/* TAB 2: MY SYLLABUS INSIDE DASHBOARD */}
            {currentTab === 'syllabus' && (
                <div>
                    {/* Featured Student Branch Syllabus Card */}
                    <div style={{
                        background: 'linear-gradient(135deg, #1E1760 0%, #2A207A 100%)',
                        borderRadius: '16px',
                        padding: '24px 28px',
                        color: '#ffffff',
                        marginBottom: '28px',
                        boxShadow: '0 8px 20px -4px rgba(30, 23, 96, 0.2)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <span style={{
                                    display: 'inline-block',
                                    background: '#10B981',
                                    color: '#ffffff',
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.04em',
                                    marginBottom: '8px'
                                }}>
                                    <i className="fas fa-check-circle" style={{ marginRight: '4px' }}></i> Your Enrolled Branch Curriculum
                                </span>
                                <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 4px 0' }}>
                                    {branchName}
                                </h2>
                                <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>
                                    Currently enrolled in Semester <strong>{profile?.semester || 1}</strong> • Samrat Vikramaditya Vishwavidyalaya, Ujjain
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setTab('overview')}
                                style={{
                                    background: 'rgba(255,255,255,0.15)',
                                    color: '#ffffff',
                                    border: '1px solid rgba(255,255,255,0.25)',
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fas fa-arrow-left" style={{ marginRight: '6px' }}></i> Back to Overview
                            </button>
                        </div>

                        {/* Semesters download links for student's branch */}
                        {myBranchSyllabus ? (
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: '#FDE3BC', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                                    Semester Syllabus & Schemes:
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                                    {myBranchSyllabus.semesters?.map((sem, idx) => {
                                        const isCurrentSem = sem.name.toLowerCase().includes(`sem ${profile?.semester}`) || 
                                            sem.name.toLowerCase().includes(`${profile?.semester}th semester`) ||
                                            (profile?.semester <= 2 && sem.name.toLowerCase().includes('1st year'));

                                        return (
                                            <a
                                                key={idx}
                                                href={sem.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    padding: '10px 14px',
                                                    borderRadius: '8px',
                                                    background: isCurrentSem ? '#ffffff' : 'rgba(255,255,255,0.1)',
                                                    color: isCurrentSem ? '#1E1760' : '#ffffff',
                                                    textDecoration: 'none',
                                                    fontWeight: isCurrentSem ? 700 : 500,
                                                    fontSize: '12px',
                                                    border: isCurrentSem ? '2px solid #FDE3BC' : '1px solid rgba(255,255,255,0.15)',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <i className="fas fa-file-pdf" style={{ color: isCurrentSem ? '#E11D48' : '#FDE3BC' }}></i>
                                                    <span>{sem.name}</span>
                                                </div>
                                                <i className="fas fa-download" style={{ fontSize: '10px', opacity: 0.8 }}></i>
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div style={{ background: 'rgba(255,255,255,0.08)', padding: '14px 18px', borderRadius: '10px', fontSize: '13px' }}>
                                Select your program below to view or download scheme documents.
                            </div>
                        )}
                    </div>

                    {/* Department Curricula Explorer Header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <h3 style={{ margin: '0 0 4px 0', fontSize: '17px', fontWeight: 800, color: '#1E1760' }}>
                                Explore All Department Curricula & Programs
                            </h3>
                            <p style={{ margin: 0, fontSize: '13px', color: '#6B7280' }}>
                                Browse schemes, syllabus and reference materials across all approved university programs
                            </p>
                        </div>

                        {/* Search Input */}
                        <div style={{ position: 'relative', width: '280px' }}>
                            <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: '13px' }}></i>
                            <input
                                type="text"
                                placeholder="Search branch or code..."
                                value={syllabusSearch}
                                onChange={e => setSyllabusSearch(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '8px 12px 8px 34px',
                                    borderRadius: '8px',
                                    border: '1px solid #D1D5DB',
                                    fontSize: '13px',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    {/* Program Filter Chips */}
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        overflowX: 'auto',
                        flexWrap: 'nowrap',
                        paddingBottom: '6px',
                        marginBottom: '20px',
                        WebkitOverflowScrolling: 'touch',
                        scrollbarWidth: 'none'
                    }}>
                        {[
                            { id: 'all', label: 'All Programs' },
                            { id: 'btech', label: 'B.Tech (4 Years)' },
                            { id: 'mtech', label: 'M.Tech (2 Years)' },
                            { id: 'wp', label: 'Working Professionals' },
                            { id: 'diploma', label: 'Diploma Engineering' }
                        ].map(prog => (
                            <button
                                key={prog.id}
                                type="button"
                                onClick={() => setSelectedProgram(prog.id)}
                                style={{
                                    flexShrink: 0,
                                    whiteSpace: 'nowrap',
                                    padding: '7px 14px',
                                    borderRadius: '20px',
                                    border: selectedProgram === prog.id ? '1px solid #1E1760' : '1px solid #E5E7EB',
                                    background: selectedProgram === prog.id ? '#1E1760' : '#ffffff',
                                    color: selectedProgram === prog.id ? '#ffffff' : '#4B5563',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                {prog.label}
                            </button>
                        ))}
                    </div>

                    {/* Dynamic Syllabus Uploads (if any from staff) */}
                    {dynamicSyllabi.length > 0 && (
                        <div style={{ background: '#EEF2FF', borderRadius: '12px', padding: '16px 20px', border: '1px solid #C7D2FE', marginBottom: '20px' }}>
                            <div style={{ fontWeight: 700, color: '#312E81', fontSize: '14px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <i className="fas fa-cloud-download-alt" style={{ color: '#4F46E5' }}></i> Recently Uploaded Department Notes & Syllabus
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
                                {dynamicSyllabi.map((item, idx) => (
                                    <a
                                        key={idx}
                                        href={resolveAssetUrl(item.fileUrl || item.url)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '10px 14px',
                                            background: '#ffffff',
                                            borderRadius: '8px',
                                            border: '1px solid #E0E7FF',
                                            color: '#1E1760',
                                            textDecoration: 'none',
                                            fontSize: '13px',
                                            fontWeight: 600
                                        }}
                                    >
                                        <span>{item.title || item.branch || 'Syllabus Document'}</span>
                                        <i className="fas fa-download" style={{ color: '#4F46E5' }}></i>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Syllabus Cards Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '16px'
                    }}>
                        {filteredSyllabi.map((s, idx) => (
                            <div
                                key={idx}
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '12px',
                                    border: '1px solid #E5E7EB',
                                    padding: '20px',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between'
                                }}
                            >
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                        <span style={{
                                            background: '#EEF2FF',
                                            color: '#4F46E5',
                                            padding: '3px 8px',
                                            borderRadius: '6px',
                                            fontSize: '11px',
                                            fontWeight: 700
                                        }}>
                                            {s.code}
                                        </span>
                                        <span style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>
                                            {s.duration || s.program}
                                        </span>
                                    </div>
                                    <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#1E1760' }}>
                                        {s.title}
                                    </h4>
                                    <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#6B7280', lineHeight: 1.5 }}>
                                        {s.description}
                                    </p>
                                </div>

                                <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '12px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#4B5563', marginBottom: '8px', textTransform: 'uppercase' }}>
                                        Download Schemes:
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        {s.semesters?.map((sem, sIdx) => (
                                            <a
                                                key={sIdx}
                                                href={sem.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    padding: '6px 10px',
                                                    borderRadius: '6px',
                                                    background: '#F9FAFB',
                                                    color: '#2563EB',
                                                    textDecoration: 'none',
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    border: '1px solid #E5E7EB',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                <span>{sem.name}</span>
                                                <i className="fas fa-file-download" style={{ fontSize: '11px' }}></i>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 3: ANNOUNCEMENTS INSIDE DASHBOARD */}
            {currentTab === 'announcements' && (
                <div>
                    {/* Header and Controls */}
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '14px',
                        border: '1px solid #E8E6FA',
                        padding: '20px 24px',
                        marginBottom: '24px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 800, color: '#1E1760' }}>
                                    Department Circulars & Official Announcements
                                </h3>
                                <p style={{ margin: 0, fontSize: '13px', color: '#6B7280' }}>
                                    Stay informed with official circulars, exam dates, schedules, and college events
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setTab('overview')}
                                style={{
                                    background: '#F3F4F6',
                                    color: '#374151',
                                    border: '1px solid #D1D5DB',
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fas fa-arrow-left" style={{ marginRight: '6px' }}></i> Back to Overview
                            </button>
                        </div>

                        {/* Search and Filter */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {['all', 'academic', 'events', 'admissions', 'results', 'placement'].map(cat => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setAnnouncementCategory(cat)}
                                        style={{
                                            padding: '6px 14px',
                                            borderRadius: '20px',
                                            border: announcementCategory === cat ? '1px solid #1E1760' : '1px solid #E5E7EB',
                                            background: announcementCategory === cat ? '#1E1760' : '#F9FAFB',
                                            color: announcementCategory === cat ? '#ffffff' : '#4B5563',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            textTransform: 'capitalize',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <div style={{ position: 'relative', width: '280px' }}>
                                <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: '13px' }}></i>
                                <input
                                    type="text"
                                    placeholder="Search notices..."
                                    value={announcementSearch}
                                    onChange={e => setAnnouncementSearch(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px 8px 34px',
                                        borderRadius: '8px',
                                        border: '1px solid #D1D5DB',
                                        fontSize: '13px',
                                        outline: 'none'
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Announcements List */}
                    {loadingAnnouncements ? (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: '#6B7280' }}>
                            <i className="fas fa-circle-notch fa-spin fa-2x" style={{ marginBottom: '12px', color: '#1E1760' }}></i>
                            <p style={{ fontWeight: 600 }}>Loading official announcements...</p>
                        </div>
                    ) : filteredAnnouncements.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                            <i className="fas fa-bell-slash fa-3x" style={{ color: '#D1D5DB', marginBottom: '16px' }}></i>
                            <h4 style={{ margin: '0 0 6px 0', color: '#1E1760', fontSize: '16px' }}>No Announcements Found</h4>
                            <p style={{ margin: 0, color: '#6B7280', fontSize: '13px' }}>
                                There are no announcements matching your current category filter or search query.
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {filteredAnnouncements.map((ann, idx) => {
                                const formattedDate = ann.createdAt 
                                    ? new Date(ann.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                                    : 'Recent';

                                const categoryColors = {
                                    academic: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
                                    events: { bg: '#FDF2F8', text: '#BE185D', border: '#FBCFE8' },
                                    admissions: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
                                    results: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
                                    placement: { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' }
                                };
                                const styleCat = categoryColors[ann.category?.toLowerCase()] || { bg: '#F3F4F6', text: '#374151', border: '#E5E7EB' };

                                const fileUrl = ann.pdfUrl || ann.attachment || ann.file;

                                return (
                                    <div
                                        key={ann._id || idx}
                                        style={{
                                            background: '#ffffff',
                                            borderRadius: '12px',
                                            border: '1px solid #E5E7EB',
                                            padding: '20px 24px',
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                                            transition: 'border-color 0.15s ease'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{
                                                    background: styleCat.bg,
                                                    color: styleCat.text,
                                                    border: `1px solid ${styleCat.border}`,
                                                    padding: '3px 10px',
                                                    borderRadius: '12px',
                                                    fontSize: '11px',
                                                    fontWeight: 700,
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {ann.category || 'General'}
                                                </span>
                                                {ann.isImportant && (
                                                    <span style={{ background: '#EF4444', color: '#fff', padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 700 }}>
                                                        IMPORTANT
                                                    </span>
                                                )}
                                            </div>

                                            <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500 }}>
                                                <i className="far fa-calendar-alt" style={{ marginRight: '5px' }}></i>{formattedDate}
                                            </span>
                                        </div>

                                        <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700, color: '#1E1760' }}>
                                            {ann.title}
                                        </h4>

                                        <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#4B5563', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                                            {ann.content || ann.description}
                                        </p>

                                        {fileUrl && (
                                            <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '12px' }}>
                                                <a
                                                    href={resolveAssetUrl(fileUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        padding: '7px 14px',
                                                        borderRadius: '8px',
                                                        background: '#EEF2FF',
                                                        color: '#4F46E5',
                                                        textDecoration: 'none',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        border: '1px solid #C7D2FE',
                                                        transition: 'all 0.15s ease'
                                                    }}
                                                >
                                                    <i className="fas fa-paperclip"></i>
                                                    <span>Download Official Attachment</span>
                                                    <i className="fas fa-download" style={{ fontSize: '10px' }}></i>
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </DashboardLayout>
    );
}
