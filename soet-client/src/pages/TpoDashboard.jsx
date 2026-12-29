import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { exportCsv, exportXlsx } from '../utils/exportTable';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import { resolveAssetUrl } from '../utils/assetUrl';
import { safeHref } from '../utils/safeHref';
import { fetchAllPages } from '../utils/fetchAllPages';

const COLUMN_LABELS = {
    enrollmentNo: 'Enrolment no.', name: 'Name', branch: 'Branch', currentYear: 'Year', cgpa: 'CGPA',
    placementStatus: 'Placement', email: 'Email', phone: 'Phone', skills: 'Skills',
};

const NotChecked = () => (
    <div style={{ fontSize: '12px', color: 'var(--warn-700)' }} title="Entered by the student">not checked</div>
);

const CheckButton = ({ confirmed, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        style={{ padding: '3px 8px', fontSize: '12px', fontWeight: 600, borderRadius: '6px', cursor: 'pointer', border: '1px solid var(--line-strong)', background: confirmed ? 'var(--ok-100)' : '#fff', color: confirmed ? 'var(--ok-700)' : 'var(--indigo-800)' }}
    >
        {confirmed ? 'Checked ✓' : 'Mark as checked'}
    </button>
);

export default function TpoDashboard() {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [branches, setBranches] = useState([]);
    
    const [students, setStudents] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const [filters, setFilters] = useState({
        search: '',
        branch: '',
        currentYear: '',
        semester: '',
        sessionBatch: '',
        minCgpa: '',
        maxCgpa: '',
        placementStatus: '',
        hasInternship: '',
        achievementCategory: ''
    });
    const [sort, setSort] = useState({ field: 'name', order: 'asc' });

    // Column visibility toggle
    const [columns, setColumns] = useState({
        enrollmentNo: true,
        name: true,
        branch: true,
        currentYear: true,
        cgpa: true,
        placementStatus: true,
        email: false,
        phone: false,
        skills: false
    });

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentDetails, setStudentDetails] = useState(null);

    const navItems = getRoleNavItems('tpo', 'directory');

    useEffect(() => {
        api.get('/branches')
            .then(res => setBranches(res.data))
            .catch(() => toast.error('Failed to load branches'));
    }, []);

    useEffect(() => {
        fetchStudents();
    }, [pagination.page, sort.field, sort.order]);

    const fetchStudents = async (page = pagination.page) => {
        setLoadingStudents(true);
        try {
            const params = {
                page,
                limit: pagination.limit,
                sort: sort.field,
                order: sort.order,
                ...filters
            };
            const res = await api.get('/tpo/students', { params });
            setStudents(res.data.data);
            setPagination(res.data.pagination);
        } catch (error) {
            toast.error('Failed to fetch students');
        } finally {
            setLoadingStudents(false);
        }
    };

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        // Changing the page reloads the list by itself; on page 1 it has to be asked.
        if (pagination.page === 1) fetchStudents();
        else setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handleSort = (field) => {
        setSort(prev => ({
            field,
            order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc'
        }));
    };

    const exportData = (type) => {
        fetchAllPages(params => api.get('/tpo/students', { params: { ...filters, ...params } })).then(async records => {
            const data = records.map(s => ({
                'Enrollment No': s.enrollmentNo,
                'Name': s.name,
                'Email': s.email,
                'Phone': s.phone,
                'Branch': s.branch?.name,
                'Year': s.currentYear,
                'Semester': s.semester,
                'Session': s.sessionBatch,
                'CGPA': s.currentCgpa,
                'CGPA checked': s.cgpaChecked ? 'Yes' : 'No',
                'Placement Status': s.placementStatus,
                'Placement checked': s.placementChecked ? 'Yes' : 'No',
                'Skills': (s.skills || []).join(', ')
            }));
            
            if (type === 'csv') exportCsv(data, 'students_export');
            else await exportXlsx(data, 'students_export');
            toast.success(`Exported ${data.length} records`);
        }).catch(() => toast.error('Export failed'));
    };

    // Students enter these themselves; staff confirm them against the official papers.
    const confirmDetail = async (path, confirmed) => {
        try {
            await api.put(`/tpo/students/${selectedStudent}/${path}`, { confirmed });
            await openStudentDetails(selectedStudent);
            fetchStudents();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Could not save');
        }
    };

    const openStudentDetails = async (id) => {
        setSelectedStudent(id);
        try {
            const res = await api.get(`/tpo/students/${id}`);
            setStudentDetails(res.data);
        } catch (error) {
            toast.error('Failed to load student details');
            setSelectedStudent(null);
        }
    };

    return (
        <DashboardLayout
            title="Training and placement"
            subtitle="Student talent directory, recruitment criteria, and verified skill profiles"
            navItems={navItems}
            activeKey="directory"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <Link
                        to="/chat"
                        id="tpo-chat-btn"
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
            {/* Filter Card */}
            <div
                style={{
                    background: '#ffffff',
                    borderRadius: '6px',
                    border: '1px solid var(--line)',
                    padding: '20px 24px',
                    marginBottom: '20px',
                    boxShadow: 'none'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--indigo-900)', fontSize: '15px' }}>
                        <i className="fas fa-filter" style={{ color: 'var(--indigo-800)' }} />
                        <span>Find students</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            type="button"
                            onClick={() => exportData('xlsx')}
                            style={{
                                padding: '6px 14px',
                                background: 'var(--indigo-800)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fas fa-file-excel" /> Excel
                        </button>
                        <button
                            type="button"
                            onClick={() => exportData('csv')}
                            style={{
                                padding: '6px 14px',
                                background: 'var(--indigo-800)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fas fa-file-csv" /> CSV
                        </button>
                    </div>
                </div>

                <form onSubmit={handleFilterSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'flex-end' }}>
                    <div>
                        <label htmlFor="tpodashboard-field-1" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Search</label>
                        <input id="tpodashboard-field-1"
                            type="text"
                            value={filters.search}
                            onChange={e => setFilters({ ...filters, search: e.target.value })}
                            placeholder="Name, Email, EN..."
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label htmlFor="tpodashboard-field-2" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Branch</label>
                        <select id="tpodashboard-field-2"
                            value={filters.branch}
                            onChange={e => setFilters({ ...filters, branch: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All branches</option>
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

                    <div>
                        <label htmlFor="tpodashboard-field-3" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Year</label>
                        <select id="tpodashboard-field-3"
                            value={filters.currentYear}
                            onChange={e => setFilters({ ...filters, currentYear: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All years</option>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="tpodashboard-field-4" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Min CGPA</label>
                        <input id="tpodashboard-field-4"
                            type="number"
                            step="0.01"
                            value={filters.minCgpa}
                            onChange={e => setFilters({ ...filters, minCgpa: e.target.value })}
                            placeholder="e.g. 7.5"
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label htmlFor="tpodashboard-field-5" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Placement status</label>
                        <select id="tpodashboard-field-5"
                            value={filters.placementStatus}
                            onChange={e => setFilters({ ...filters, placementStatus: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All statuses</option>
                            <option value="Unplaced">Unplaced</option>
                            <option value="Placed">Placed</option>
                            <option value="Not Interested">Not interested</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="tpodashboard-field-6" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Internship</label>
                        <select id="tpodashboard-field-6"
                            value={filters.hasInternship}
                            onChange={e => setFilters({ ...filters, hasInternship: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">Any</option>
                            <option value="true">Has done an internship</option>
                            <option value="false">No internship yet</option>
                        </select>
                    </div>

                    <div>
                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '9px 16px',
                                background: 'var(--indigo-900)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: 700,
                                fontSize: '14px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fas fa-search" /> Show students
                        </button>
                    </div>
                </form>

                {/* Column Visibility Toggles */}
                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--line)', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)' }}>Show columns:</span>
                    {Object.keys(columns).map(col => (
                        <label key={col} style={{ fontSize: '13px', color: 'var(--text-body)', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={columns[col]}
                                onChange={() => setColumns({ ...columns, [col]: !columns[col] })}
                                style={{ accentColor: 'var(--indigo-900)' }}
                            />
                            <span>{COLUMN_LABELS[col] || col}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Students Table */}
            <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', overflow: 'hidden', boxShadow: 'none' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                        Showing {students.length} of {pagination.total} students
                    </span>
                    {loadingStudents && (
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            <i className="fas fa-circle-notch fa-spin" /> Loading
                        </span>
                    )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--cream-50)', borderBottom: '1px solid var(--line-strong)', color: 'var(--text-body)', fontWeight: 700 }}>
                                {columns.enrollmentNo && (
                                    <th style={{ padding: '12px 20px', cursor: 'pointer' }} onClick={() => handleSort('enrollmentNo')}>
                                        EN No {sort.field === 'enrollmentNo' && (sort.order === 'asc' ? '▲' : '▼')}
                                    </th>
                                )}
                                {columns.name && (
                                    <th style={{ padding: '12px 20px', cursor: 'pointer' }} onClick={() => handleSort('name')}>
                                        Student Name {sort.field === 'name' && (sort.order === 'asc' ? '▲' : '▼')}
                                    </th>
                                )}
                                {columns.branch && <th style={{ padding: '12px 20px' }}>Department</th>}
                                {columns.currentYear && (
                                    <th style={{ padding: '12px 20px', cursor: 'pointer' }} onClick={() => handleSort('currentYear')}>
                                        Year {sort.field === 'currentYear' && (sort.order === 'asc' ? '▲' : '▼')}
                                    </th>
                                )}
                                {columns.cgpa && (
                                    <th style={{ padding: '12px 20px', cursor: 'pointer' }} onClick={() => handleSort('currentCgpa')}>
                                        CGPA {sort.field === 'currentCgpa' && (sort.order === 'asc' ? '▲' : '▼')}
                                    </th>
                                )}
                                {columns.placementStatus && (
                                    <th style={{ padding: '12px 20px', cursor: 'pointer' }} onClick={() => handleSort('placementStatus')}>
                                        Placement {sort.field === 'placementStatus' && (sort.order === 'asc' ? '▲' : '▼')}
                                    </th>
                                )}
                                {columns.email && <th style={{ padding: '12px 20px' }}>Email</th>}
                                {columns.phone && <th style={{ padding: '12px 20px' }}>Phone</th>}
                                {columns.skills && <th style={{ padding: '12px 20px' }}>Skills</th>}
                                <th style={{ padding: '12px 20px', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(s => (
                                <tr
                                    key={s._id}
                                    onClick={() => openStudentDetails(s.user?._id || s.user)}
                                    style={{ borderBottom: '1px solid var(--line)', cursor: 'pointer', transition: 'background 0.1s ease' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--cream-50)'}
                                    onMouseLeave={e => e.currentTarget.style.background = '#ffffff'}
                                >
                                    {columns.enrollmentNo && <td style={{ padding: '14px 20px', fontWeight: 600, color: 'var(--indigo-900)' }}>{s.enrollmentNo}</td>}
                                    {columns.name && (
                                        <td style={{ padding: '14px 20px' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--indigo-900)' }}>{s.name}</div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Roll: {s.rollNo || 'N/A'}</div>
                                        </td>
                                    )}
                                    {columns.branch && (
                                        <td style={{ padding: '14px 20px' }}>
                                            <span style={{ background: 'var(--indigo-100)', color: 'var(--indigo-800)', padding: '3px 8px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>
                                                {s.branch?.name || '-'}
                                            </span>
                                        </td>
                                    )}
                                    {columns.currentYear && <td style={{ padding: '14px 20px', color: 'var(--text-body)' }}>Year {s.currentYear} (Sem {s.semester})</td>}
                                    {columns.cgpa && (
                                        <td style={{ padding: '14px 20px' }}>
                                            <span style={{ fontWeight: 800, color: (s.currentCgpa || 0) >= 8 ? 'var(--ok-700)' : (s.currentCgpa || 0) >= 6.5 ? 'var(--indigo-900)' : 'var(--danger-700)' }}>
                                                {s.currentCgpa ? s.currentCgpa.toFixed(2) : 'N/A'}
                                            </span>
                                            {Boolean(s.currentCgpa) && !s.cgpaChecked && <NotChecked />}
                                        </td>
                                    )}
                                    {columns.placementStatus && (
                                        <td style={{ padding: '14px 20px' }}>
                                            <span
                                                style={{
                                                    padding: '3px 8px',
                                                    borderRadius: '6px',
                                                    fontSize: '13px',
                                                    fontWeight: 700,
                                                    background: s.placementStatus === 'Placed' ? 'var(--ok-100)' : s.placementStatus === 'Unplaced' ? 'var(--warn-100)' : 'var(--line)',
                                                    color: s.placementStatus === 'Placed' ? 'var(--ok-700)' : s.placementStatus === 'Unplaced' ? 'var(--warn-700)' : 'var(--text-body)',
                                                    border: `1px solid ${s.placementStatus === 'Placed' ? 'var(--ok-100)' : 'var(--warn-100)'}`
                                                }}
                                            >
                                                {s.placementStatus || 'Unplaced'}
                                            </span>
                                            {s.placementStatus === 'Placed' && !s.placementChecked && <NotChecked />}
                                        </td>
                                    )}
                                    {columns.email && <td style={{ padding: '14px 20px', color: 'var(--text-body)' }}>{s.email}</td>}
                                    {columns.phone && <td style={{ padding: '14px 20px', color: 'var(--text-body)' }}>{s.phone}</td>}
                                    {columns.skills && (
                                        <td style={{ padding: '14px 20px', color: 'var(--text-body)' }}>
                                            {(s.skills || []).slice(0, 3).join(', ')}{(s.skills?.length > 3 ? '...' : '')}
                                        </td>
                                    )}
                                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                                        <button
                                            type="button"
                                            style={{
                                                padding: '5px 10px',
                                                background: 'var(--indigo-100)',
                                                color: 'var(--indigo-800)',
                                                border: 'none',
                                                borderRadius: '6px',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            View profile
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {students.length === 0 && (
                                <tr>
                                    <td colSpan="10" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <i className="fas fa-search fa-2x" style={{ marginBottom: '8px', display: 'block', color: 'var(--line-strong)' }} />
                                        No student records match the active criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination footer */}
                <div style={{ padding: '14px 20px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                        Page {pagination.page} of {pagination.pages || 1} ({pagination.total} records total)
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                            disabled={pagination.page === 1}
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--line-strong)',
                                background: pagination.page === 1 ? 'var(--line)' : '#ffffff',
                                color: pagination.page === 1 ? 'var(--text-muted)' : 'var(--indigo-900)',
                                cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
                                fontSize: '13px',
                                fontWeight: 600
                            }}
                        >
                            Previous
                        </button>
                        <button
                            disabled={pagination.page === pagination.pages || pagination.pages === 0}
                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--line-strong)',
                                background: (pagination.page === pagination.pages || pagination.pages === 0) ? 'var(--line)' : '#ffffff',
                                color: (pagination.page === pagination.pages || pagination.pages === 0) ? 'var(--text-muted)' : 'var(--indigo-900)',
                                cursor: (pagination.page === pagination.pages || pagination.pages === 0) ? 'not-allowed' : 'pointer',
                                fontSize: '13px',
                                fontWeight: 600
                            }}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Student Detail Modal */}
            {selectedStudent && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(20, 16, 58, 0.65)',
                        backdropFilter: 'blur(3px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}
                >
                    <div
                        style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '6px',
                            width: '850px',
                            maxWidth: '100%',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: '28px',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: '16px', marginBottom: '20px' }}>
                            <div>
                                <h2 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                                    Student profile
                                </h2>
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                    Marks, placement and achievements are entered by the student
                                </span>
                            </div>
                            <button
                                onClick={() => { setSelectedStudent(null); setStudentDetails(null); }}
                                style={{
                                    background: 'var(--line)',
                                    border: 'none',
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '18px',
                                    color: 'var(--text-body)',
                                    cursor: 'pointer'
                                }}
                            >
                                &times;
                            </button>
                        </div>
                        
                        {!studentDetails ? (
                            <div style={{ padding: '40px', textAlign: 'center' }}>
                                <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                                <p style={{ margin: 0, fontWeight: 600 }}>Loading comprehensive dossier...</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {/* Profile Info */}
                                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', background: 'var(--cream-50)', padding: '16px', borderRadius: '6px' }}>
                                    {studentDetails.profile?.photo ? (
                                        <img
                                            src={resolveAssetUrl(studentDetails.profile.photo)}
                                            alt="Student"
                                            style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '6px', border: '2px solid var(--line-strong)' }}
                                        />
                                    ) : (
                                        <div style={{ width: '90px', height: '90px', borderRadius: '6px', background: 'var(--indigo-900)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800 }}>
                                            {(studentDetails.profile?.name || 'S').charAt(0)}
                                        </div>
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                                            {studentDetails.profile?.name} ({studentDetails.profile?.enrollmentNo})
                                        </h3>
                                        <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--text-body)' }}>
                                            {studentDetails.profile?.course} • {studentDetails.profile?.department} | Batch: {studentDetails.profile?.sessionBatch}
                                        </p>
                                        <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: 'var(--text-muted)' }}>
                                            Email: {studentDetails.profile?.email} | Phone: {studentDetails.profile?.phone}
                                        </p>
                                        <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
                                            Placement: <strong>{studentDetails.profile?.placementStatus || 'Unplaced'}</strong>{' '}
                                            <CheckButton confirmed={Boolean(studentDetails.profile?.placementChecked)} onClick={() => confirmDetail('placement', !studentDetails.profile?.placementChecked)} />
                                        </p>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            {studentDetails.profile?.resumeFile && (
                                                <a href={resolveAssetUrl(studentDetails.profile.resumeFile)} target="_blank" rel="noreferrer" style={{ background: 'var(--indigo-900)', color: '#fff', padding: '5px 12px', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
                                                    <i className="fas fa-file-pdf" /> View resume
                                                </a>
                                            )}
                                            {studentDetails.profile?.linkedin && (
                                                <a href={safeHref(studentDetails.profile.linkedin)} target="_blank" rel="noreferrer" style={{ background: '#0A66C2', color: '#fff', padding: '5px 12px', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
                                                    <i className="fab fa-linkedin" /> LinkedIn
                                                </a>
                                            )}
                                            {studentDetails.profile?.github && (
                                                <a href={safeHref(studentDetails.profile.github)} target="_blank" rel="noreferrer" style={{ background: '#24292F', color: '#fff', padding: '5px 12px', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
                                                    <i className="fab fa-github" /> GitHub
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    {/* Academics */}
                                    <div style={{ background: '#ffffff', border: '1px solid var(--line)', borderRadius: '6px', padding: '16px' }}>
                                        <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)', borderBottom: '1px solid var(--line)', paddingBottom: '8px' }}>
                                            Semester results
                                        </h4>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                            <tbody>
                                                {studentDetails.academics.map(a => (
                                                    <tr key={a._id} style={{ borderBottom: '1px solid var(--line)' }}>
                                                        <td style={{ padding: '6px 4px', fontWeight: 600 }}>Sem {a.semester}</td>
                                                        <td style={{ padding: '6px 4px' }}>SGPA: <strong>{a.sgpa}</strong></td>
                                                        <td style={{ padding: '6px 4px' }}>CGPA: <strong>{a.cgpa}</strong></td>
                                                        <td style={{ padding: '6px 4px', color: a.backlogs > 0 ? 'var(--danger-700)' : 'var(--ok-700)' }}>
                                                            Backlogs: {a.backlogs}
                                                        </td>
                                                        <td style={{ padding: '6px 4px', textAlign: 'right' }}>
                                                            <CheckButton confirmed={Boolean(a.checkedAt)} onClick={() => confirmDetail(`academics/${a._id}`, !a.checkedAt)} />
                                                        </td>
                                                    </tr>
                                                ))}
                                                {studentDetails.academics.length === 0 && (
                                                    <tr><td colSpan="5" style={{ padding: '12px 0', color: 'var(--text-muted)' }}>No academic records on file.</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Internships & Skills */}
                                    <div style={{ background: '#ffffff', border: '1px solid var(--line)', borderRadius: '6px', padding: '16px' }}>
                                        <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)', borderBottom: '1px solid var(--line)', paddingBottom: '8px' }}>
                                            Internships
                                        </h4>
                                        <div style={{ fontSize: '13px' }}>
                                            <ul style={{ paddingLeft: '18px', margin: '0 0 12px 0', color: 'var(--text-body)' }}>
                                                {studentDetails.profile?.internships?.map((i, idx) => (
                                                    <li key={idx} style={{ marginBottom: '4px' }}>
                                                        <strong>{i.role}</strong> at {i.company} ({i.duration})
                                                    </li>
                                                ))}
                                                {(!studentDetails.profile?.internships || studentDetails.profile.internships.length === 0) && (
                                                    <li style={{ color: 'var(--text-muted)' }}>No industry internships reported</li>
                                                )}
                                            </ul>
                                            
                                            <strong style={{ color: 'var(--indigo-900)' }}>Technical Skills:</strong>
                                            <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)' }}>
                                                {(studentDetails.profile?.skills || []).join(', ') || 'No skills listed'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Achievements */}
                                <div style={{ background: '#ffffff', border: '1px solid var(--line)', borderRadius: '6px', padding: '16px' }}>
                                    <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)', borderBottom: '1px solid var(--line)', paddingBottom: '8px' }}>
                                        Achievements (entered by the student)
                                    </h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                                        {studentDetails.achievements.map(ach => (
                                            <div key={ach._id} style={{ border: '1px solid var(--line-strong)', padding: '12px', borderRadius: '6px', background: 'var(--cream-50)' }}>
                                                <h5 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)' }}>{ach.title}</h5>
                                                <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: 'var(--text-muted)', textTransform: 'capitalize', fontWeight: 600 }}>
                                                    {ach.category} • {new Date(ach.date).toLocaleDateString()}
                                                </p>
                                                <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-body)' }}>{ach.description}</p>
                                                {ach.certificateFile && (
                                                    <a href={resolveAssetUrl(ach.certificateFile)} target="_blank" rel="noreferrer" style={{ fontSize: '13px', color: 'var(--indigo-800)', fontWeight: 600 }}>
                                                        <i className="fas fa-certificate" /> View certificate
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                        {studentDetails.achievements.length === 0 && (
                                            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>No achievements on file.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
