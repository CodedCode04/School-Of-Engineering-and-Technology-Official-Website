import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import StudentVerificationList from '../components/StudentVerificationList';
import EnquiryInbox from '../components/EnquiryInbox';
import SuccessStories from './SuccessStories';
import Dialog from '../components/shared/Dialog';
import { deleteUser, resetPassword, waiveEmail } from '../services/admin.service';

// Accounts the admin can delete from this page, with the label used in the dialog.
const DELETABLE_ROLES = { student: 'student', alumni: 'alumni', teacher: 'teacher' };

/** What the admin needs to check who is asking for access. */
function UserDetails({ user }) {
    const d = { ...user, ...user.details };
    const facts = [
        ['Enrolment no.', d.enrollmentNo],
        ['Passing year', d.passingYear],
        ['Employee ID', d.employeeId],
        ['Designation', d.designation],
        ['Works at', [user.details?.role, d.company].filter(Boolean).join(', ')],
        ['Phone', d.phone]
    ].filter(([, value]) => value);
    return (
        <div style={{ fontSize: '13px', color: 'var(--text-body)', marginTop: '4px' }}>
            {facts.length > 0
                ? facts.map(([label, value]) => <div key={label}>{label}: <strong>{value}</strong></div>)
                : 'No details sent'}
        </div>
    );
}

export default function AdminDashboard() {
    const { user, api } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentTabParam = searchParams.get('tab') || 'users';
    const [activeTab, setActiveTab] = useState(currentTabParam);
    const [userRoleTab, setUserRoleTab] = useState('hod');
    const [usersList, setUsersList] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    // The user whose password is being reset, then also their temporaryPassword.
    const [passwordReset, setPasswordReset] = useState(null);
    const [resetting, setResetting] = useState(false);

    // Sync tab when search params change
    useEffect(() => {
        const tab = searchParams.get('tab') || 'users';
        setActiveTab(tab);
    }, [searchParams]);

    useEffect(() => {
        if (activeTab === 'users') {
            fetchUsers(userRoleTab);
        }
    }, [activeTab, userRoleTab]);

    const fetchUsers = async (role) => {
        setLoadingUsers(true);
        try {
            const res = await api.get(`/admin/users?role=${role}`);
            setUsersList(res.data);
        } catch {
            toast.error('Failed to fetch users');
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const res = await api.put(`/admin/users/${id}/status`, { status });
            toast.success(`User marked as ${res.data.user.status}`);
            fetchUsers(userRoleTab);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Status update failed');
        }
    };

    const handleDeleteUser = async () => {
        if (!userToDelete || deleting) return;
        setDeleting(true);
        try {
            await deleteUser(api, userToDelete._id);
            toast.success(`${userToDelete.name} has been deleted`);
            setUserToDelete(null);
            fetchUsers(userRoleTab);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete user');
        } finally {
            setDeleting(false);
        }
    };

    const handleWaiveEmail = async (person) => {
        try {
            await waiveEmail(api, person._id);
            toast.success(`${person.name} no longer has to confirm the email`);
            fetchUsers(userRoleTab);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Could not save');
        }
    };

    const handleResetPassword = async () => {
        setResetting(true);
        try {
            const { data } = await resetPassword(api, passwordReset._id);
            setPasswordReset(prev => ({ ...prev, temporaryPassword: data.temporaryPassword }));
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to reset the password');
        } finally {
            setResetting(false);
        }
    };

    const handleVerificationScopeUpdate = async (hod, canVerifyAllBranches) => {
        try {
            await api.put(`/admin/users/${hod._id}/verification-scope`, { canVerifyAllBranches });
            toast.success(
                canVerifyAllBranches
                    ? `${hod.name} can verify students from all branches`
                    : `${hod.name} is restricted to their assigned branch`
            );
            fetchUsers(userRoleTab);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update HOD verification scope');
        }
    };

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        setSearchParams(tabKey === 'users' ? {} : { tab: tabKey });
    };

    const navItems = getRoleNavItems('admin', activeTab);

    const filteredUsers = usersList.filter(u => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
            (u.name && u.name.toLowerCase().includes(q)) ||
            (u.email && u.email.toLowerCase().includes(q)) ||
            (u.branch?.name && u.branch.name.toLowerCase().includes(q))
        );
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'approved':
                return { bg: 'var(--ok-100)', color: 'var(--ok-700)', border: 'var(--ok-100)', icon: 'fa-check-circle' };
            case 'pending':
                return { bg: 'var(--warn-100)', color: 'var(--warn-700)', border: 'var(--warn-100)', icon: 'fa-clock' };
            case 'blocked':
                return { bg: 'var(--danger-100)', color: 'var(--danger-700)', border: 'var(--danger-100)', icon: 'fa-ban' };
            default:
                return { bg: 'var(--line)', color: 'var(--text-body)', border: 'var(--line-strong)', icon: 'fa-info-circle' };
        }
    };

    return (
        <DashboardLayout
            title="Admin"
            subtitle="User approvals, system governance, student records, and chat moderation"
            navItems={navItems}
            activeKey={activeTab}
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <Link
                        to="/chat"
                        id="admin-chat-btn"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--indigo-800)',
                            color: '#ffffff',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            boxShadow: 'none',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <i className="fas fa-comments" />
                        <span>Chat</span>
                        <span style={{
                            background: 'var(--ok-700)',
                            color: '#fff',
                            fontSize: '12px',
                            padding: '2px 5px',
                            borderRadius: '6px',
                            textTransform: 'capitalize'
                        }}>Live</span>
                    </Link>

                    <Link
                        to="/admin/chat-moderation"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--warn-700)',
                            color: '#ffffff',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            boxShadow: 'none'
                        }}
                    >
                        <i className="fas fa-shield-alt" />
                        <span>Chat moderation</span>
                    </Link>

                    <Link
                        to="/notifications/send"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--indigo-900)',
                            color: '#ffffff',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none'
                        }}
                    >
                        <i className="fas fa-paper-plane" />
                        <span>Send a notice</span>
                    </Link>
                </div>
            }
        >
            {/* Top Navigation Tabs */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '2px solid var(--line)', paddingBottom: '12px' }}>
                <button
                    onClick={() => handleTabChange('users')}
                    style={{
                        padding: '10px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        background: activeTab === 'users' ? 'var(--indigo-900)' : 'transparent',
                        color: activeTab === 'users' ? '#ffffff' : 'var(--text-muted)',
                        fontWeight: 700,
                        fontSize: '15px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <i className="fas fa-users-cog" /> Approvals
                </button>
                <button
                    onClick={() => handleTabChange('student-verification')}
                    style={{
                        padding: '10px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        background: activeTab === 'student-verification' ? 'var(--indigo-900)' : 'transparent',
                        color: activeTab === 'student-verification' ? '#ffffff' : 'var(--text-muted)',
                        fontWeight: 700,
                        fontSize: '15px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <i className="fas fa-user-check" /> Student checks
                </button>
                <button
                    onClick={() => handleTabChange('success-stories')}
                    style={{
                        padding: '10px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        background: activeTab === 'success-stories' ? 'var(--indigo-900)' : 'transparent',
                        color: activeTab === 'success-stories' ? '#ffffff' : 'var(--text-muted)',
                        fontWeight: 700,
                        fontSize: '15px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <i className="fas fa-star" /> Alumni stories
                </button>
                <button
                    onClick={() => handleTabChange('enquiries')}
                    style={{
                        padding: '10px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        background: activeTab === 'enquiries' ? 'var(--indigo-900)' : 'transparent',
                        color: activeTab === 'enquiries' ? '#ffffff' : 'var(--text-muted)',
                        fontWeight: 700,
                        fontSize: '15px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <i className="fas fa-inbox" /> Enquiries
                </button>
            </div>

            {/* TAB 1: USER APPROVALS */}
            {activeTab === 'users' && (
                <div>
                    {/* Role selector & Search Bar */}
                    <div
                        style={{
                            background: '#ffffff',
                            borderRadius: '6px',
                            padding: '18px 24px',
                            border: '1px solid var(--line)',
                            marginBottom: '20px',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '16px',
                            boxShadow: 'none'
                        }}
                    >
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {[
                                { role: 'hod', label: 'Heads of department', icon: 'fa-user-tie' },
                                { role: 'teacher', label: 'Faculty', icon: 'fa-chalkboard-teacher' },
                                { role: 'alumni', label: 'Alumni', icon: 'fa-user-graduate' },
                                { role: 'student', label: 'Students', icon: 'fa-user' },
                                { role: 'tpo', label: 'Placement officers', icon: 'fa-briefcase' }
                            ].map(item => (
                                <button
                                    key={item.role}
                                    onClick={() => setUserRoleTab(item.role)}
                                    style={{
                                        padding: '8px 16px',
                                        borderRadius: '6px',
                                        border: '1px solid',
                                        borderColor: userRoleTab === item.role ? 'var(--indigo-900)' : 'var(--line-strong)',
                                        background: userRoleTab === item.role ? 'var(--indigo-900)' : 'var(--cream-50)',
                                        color: userRoleTab === item.role ? '#ffffff' : 'var(--text-body)',
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <i className={`fas ${item.icon}`} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        <div style={{ position: 'relative', minWidth: '260px' }}>
                            <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }} />
                            <input
                                type="text"
                                placeholder={`Search ${userRoleTab} by name or email...`}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '8px 12px 8px 34px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--line-strong)',
                                    fontSize: '14px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                    </div>

                    {/* Users Table */}
                    <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', overflow: 'hidden', boxShadow: 'none' }}>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                                Showing {filteredUsers.length} {userRoleTab.toUpperCase()} records
                            </span>
                            {loadingUsers && (
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    <i className="fas fa-circle-notch fa-spin" /> Updating...
                                </span>
                            )}
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table className="soet-stack" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'var(--cream-50)', borderBottom: '1px solid var(--line-strong)', color: 'var(--text-body)', fontWeight: 700 }}>
                                        <th style={{ padding: '12px 20px' }}>Name</th>
                                        <th style={{ padding: '12px 20px' }}>Email</th>
                                        <th style={{ padding: '12px 20px' }}>Department</th>
                                        <th style={{ padding: '12px 20px' }}>Status</th>
                                        <th style={{ padding: '12px 20px', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(u => {
                                        const s = getStatusStyle(u.status);
                                        return (
                                            <tr key={u._id} style={{ borderBottom: '1px solid var(--line)', transition: 'background 0.1s ease' }}>
                                                <td style={{ padding: '14px 20px' }}>
                                                    <div style={{ fontWeight: 700, color: 'var(--indigo-900)', fontSize: '15px' }}>{u.name}</div>
                                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>ID: {u._id}</div>
                                                    <UserDetails user={u} />
                                                </td>
                                                <td data-label="Email" style={{ padding: '14px 20px', color: 'var(--text-body)' }}>
                                                    {u.email}
                                                    <div style={{ fontSize: '13px', color: u.emailVerified ? 'var(--ok-700)' : 'var(--warn-700)' }}>
                                                        {u.emailVerified ? 'Email confirmed' : u.awaitingEmail ? 'Waiting for the person to confirm' : 'Email not confirmed'}
                                                    </div>
                                                    {u.awaitingEmail && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleWaiveEmail(u)}
                                                            title="Only if you know this person and they cannot get the email"
                                                            style={{ marginTop: '4px', padding: '3px 8px', background: '#fff', border: '1px solid var(--line-strong)', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                                                        >
                                                            Allow without email
                                                        </button>
                                                    )}
                                                </td>
                                                <td data-label="Department" style={{ padding: '14px 20px', color: 'var(--text-body)' }}>
                                                    <span style={{ background: 'var(--indigo-100)', color: 'var(--indigo-800)', padding: '3px 8px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>
                                                        {u.branch?.name || (typeof u.branch === 'string' ? u.branch : 'General')}
                                                    </span>
                                                </td>
                                                <td data-label="Status" style={{ padding: '14px 20px' }}>
                                                    <span
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '5px',
                                                            padding: '4px 10px',
                                                            borderRadius: '6px',
                                                            fontSize: '13px',
                                                            fontWeight: 700,
                                                            textTransform: 'capitalize',
                                                            background: s.bg,
                                                            color: s.color,
                                                            border: `1px solid ${s.border}`
                                                        }}
                                                    >
                                                        <i className={`fas ${s.icon}`} />
                                                        {u.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                                                    <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                                        {userRoleTab === 'hod' && (
                                                            <button
                                                                onClick={() => handleVerificationScopeUpdate(u, !u.canVerifyAllBranches)}
                                                                title={u.canVerifyAllBranches ? 'Restrict to assigned branch' : 'Allow verification across all branches'}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: u.canVerifyAllBranches ? 'var(--indigo-900)' : 'var(--indigo-100)',
                                                                    color: u.canVerifyAllBranches ? '#fff' : 'var(--indigo-800)',
                                                                    border: '1px solid var(--indigo-100)',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    whiteSpace: 'nowrap'
                                                                }}
                                                            >
                                                                {u.canVerifyAllBranches ? 'Restrict to assigned branch' : 'Allow all branches'}
                                                            </button>
                                                        )}
                                                        {/* Students are approved once, in Student checks, where their details are shown. */}
                                                        {u.role === 'student' && u.status === 'pending' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleTabChange('student-verification')}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: 'var(--indigo-800)',
                                                                    color: '#fff',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600
                                                                }}
                                                            >
                                                                Check details
                                                            </button>
                                                        )}
                                                        {u.status !== 'approved' && (u.role !== 'student' || u.status === 'rejected') && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(u._id, 'approved')}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: 'var(--indigo-800)',
                                                                    color: '#fff',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <i className="fas fa-check" /> Approve
                                                            </button>
                                                        )}
                                                        {u.status !== 'rejected' && u.role !== 'student' && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(u._id, 'rejected')}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: 'var(--danger-700)',
                                                                    color: '#fff',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <i className="fas fa-times" /> Reject
                                                            </button>
                                                        )}
                                                        {u.status !== 'blocked' ? (
                                                            <button
                                                                onClick={() => handleStatusUpdate(u._id, 'blocked')}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: '#374151',
                                                                    color: '#fff',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <i className="fas fa-ban" /> Block
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleStatusUpdate(u._id, 'approved')}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: 'var(--indigo-800)',
                                                                    color: '#fff',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <i className="fas fa-unlock" /> Unblock
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => setPasswordReset(u)}
                                                            aria-label={`Reset password of ${u.name}`}
                                                            style={{
                                                                padding: '6px 12px',
                                                                background: '#fff',
                                                                color: 'var(--indigo-800)',
                                                                border: '1px solid var(--indigo-800)',
                                                                borderRadius: '6px',
                                                                cursor: 'pointer',
                                                                fontSize: '13px',
                                                                fontWeight: 600
                                                            }}
                                                        >
                                                            Reset password
                                                        </button>
                                                        {DELETABLE_ROLES[u.role] && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setUserToDelete(u)}
                                                                aria-label={`Delete ${u.name}`}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    background: '#fff',
                                                                    color: 'var(--danger-700)',
                                                                    border: '1px solid var(--danger-700)',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    fontWeight: 600,
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <i className="fas fa-trash" /> Delete
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                                <i className="fas fa-inbox fa-2x" style={{ marginBottom: '8px', display: 'block', color: 'var(--line-strong)' }} />
                                                No users found matching current filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: STUDENT PROFILE VERIFICATION */}
            {activeTab === 'student-verification' && (
                <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '24px', boxShadow: 'none' }}>
                    <StudentVerificationList />
                </div>
            )}

            {/* TAB 3: SUCCESS STORIES MODERATION */}
            {activeTab === 'success-stories' && (
                <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '24px', boxShadow: 'none' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                            Alumni stories to review
                        </h3>
                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
                            Review, verify, and publish inspiring alumni achievements and career milestones across the portal.
                        </p>
                    </div>
                    <SuccessStories />
                </div>
            )}

            {/* TAB 4: CONTACT FORM MESSAGES */}
            {activeTab === 'enquiries' && <EnquiryInbox />}

            <Dialog
                isOpen={Boolean(userToDelete)}
                onClose={() => { if (!deleting) setUserToDelete(null); }}
                title={`Delete this ${DELETABLE_ROLES[userToDelete?.role] || 'user'} account?`}
                confirmText="Delete permanently"
                onConfirm={handleDeleteUser}
                isDestructive
                loading={deleting}
            >
                <p style={{ margin: '0 0 12px 0' }}>
                    <strong>{userToDelete?.name}</strong> ({userToDelete?.email})
                </p>
                <p style={{ margin: 0 }}>
                    This removes the account and its profile records, and cannot be undone.
                    To stop access but keep the records, use Block instead.
                </p>
            </Dialog>

            <Dialog
                isOpen={Boolean(passwordReset)}
                onClose={() => { if (!resetting) setPasswordReset(null); }}
                title={passwordReset?.temporaryPassword ? 'Temporary password' : 'Reset this password?'}
                cancelText={passwordReset?.temporaryPassword ? 'Done' : 'Cancel'}
                confirmText="Reset password"
                onConfirm={passwordReset?.temporaryPassword ? undefined : handleResetPassword}
                loading={resetting}
            >
                <p style={{ margin: '0 0 12px 0' }}>
                    <strong>{passwordReset?.name}</strong> ({passwordReset?.email})
                </p>
                {passwordReset?.temporaryPassword ? (
                    <p style={{ margin: 0 }}>
                        <code style={{ fontSize: '18px', userSelect: 'all' }}>{passwordReset.temporaryPassword}</code><br />
                        It is shown only now. Give it to the person yourself; they choose a new one after logging in.
                    </p>
                ) : (
                    <p style={{ margin: 0 }}>Make sure the request really comes from this person. Their old password stops working and they are logged out.</p>
                )}
            </Dialog>
        </DashboardLayout>
    );
}
