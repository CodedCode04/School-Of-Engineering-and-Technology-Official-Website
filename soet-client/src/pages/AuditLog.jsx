import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';

const NO_FILTERS = { actor: '', action: '', startDate: '', endDate: '', entity: '' };

export default function AuditLog() {
    const { api } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState(NO_FILTERS);

    const navItems = getRoleNavItems('admin', 'audit-logs');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async (params = filters) => {
        setLoading(true);
        try {
            const res = await api.get('/audit-logs', { params: { ...params, limit: 100 } });
            setLogs(res.data);
        } catch (error) {
            toast.error('Failed to fetch audit logs');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const applyFilters = (e) => {
        e.preventDefault();
        fetchLogs();
    };

    const clearFilters = () => {
        setFilters(NO_FILTERS);
        fetchLogs(NO_FILTERS);
    };

    const getActionBadge = (action) => {
        switch (action) {
            case 'CREATE':
                return { bg: 'var(--ok-100)', color: 'var(--ok-700)', border: 'var(--ok-100)' };
            case 'UPDATE':
                return { bg: 'var(--warn-100)', color: 'var(--warn-700)', border: 'var(--warn-100)' };
            case 'DELETE':
                return { bg: 'var(--danger-100)', color: 'var(--danger-700)', border: 'var(--danger-100)' };
            default:
                return { bg: 'var(--line)', color: 'var(--text-body)', border: 'var(--line-strong)' };
        }
    };

    return (
        <DashboardLayout
            title="Activity log"
            subtitle="Immutable security trail of administrative actions, curriculum updates, and user authorizations"
            navItems={navItems}
            activeKey="audit-logs"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="audit-chat-btn"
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
                </div>
            }
        >
            {/* Filter Bar */}
            <div
                style={{
                    background: '#ffffff',
                    borderRadius: '6px',
                    border: '1px solid var(--line)',
                    padding: '20px 24px',
                    marginBottom: '24px',
                    boxShadow: 'none'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', fontWeight: 700, color: 'var(--indigo-900)', fontSize: '15px' }}>
                    <i className="fas fa-filter" style={{ color: 'var(--indigo-800)' }} />
                    <span>Find changes</span>
                </div>

                <form onSubmit={applyFilters} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'flex-end' }}>
                    <div>
                        <label htmlFor="auditlog-field-1" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Action</label>
                        <select id="auditlog-field-1"
                            name="action"
                            value={filters.action}
                            onChange={handleFilterChange}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All actions</option>
                            <option value="CREATE">CREATE</option>
                            <option value="UPDATE">UPDATE</option>
                            <option value="DELETE">DELETE</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="auditlog-field-2" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Record</label>
                        <select id="auditlog-field-2"
                            name="entity"
                            value={filters.entity}
                            onChange={handleFilterChange}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All records</option>
                            <option value="Syllabus">Syllabus</option>
                            <option value="Announcement">Announcement</option>
                            <option value="User">User</option>
                            <option value="StudentProfile">Student profile</option>
                            <option value="Branch">Branch</option>
                            <option value="Enquiry">Enquiry</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="auditlog-field-3" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>From</label>
                        <input id="auditlog-field-3"
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label htmlFor="auditlog-field-4" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>To</label>
                        <input id="auditlog-field-4"
                            type="date"
                            name="endDate"
                            value={filters.endDate}
                            onChange={handleFilterChange}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            type="submit"
                            style={{
                                flex: 1,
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
                            <i className="fas fa-search" /> Filter
                        </button>
                        <button
                            type="button"
                            onClick={clearFilters}
                            style={{
                                padding: '9px 14px',
                                background: 'var(--line)',
                                color: 'var(--text-body)',
                                border: '1px solid var(--line-strong)',
                                borderRadius: '6px',
                                fontWeight: 600,
                                fontSize: '14px',
                                cursor: 'pointer'
                            }}
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </div>

            {/* Audit Log Table */}
            <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', overflow: 'hidden', boxShadow: 'none' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                        Showing {logs.length} logged system events
                    </span>
                    {loading && (
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            <i className="fas fa-circle-notch fa-spin" /> Querying logs...
                        </span>
                    )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--cream-50)', borderBottom: '1px solid var(--line-strong)', color: 'var(--text-body)', fontWeight: 700 }}>
                                <th style={{ padding: '12px 20px' }}>Timestamp</th>
                                <th style={{ padding: '12px 20px' }}>Actor</th>
                                <th style={{ padding: '12px 20px' }}>Action</th>
                                <th style={{ padding: '12px 20px' }}>Record</th>
                                <th style={{ padding: '12px 20px' }}>Changes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => {
                                const b = getActionBadge(log.action);
                                return (
                                    <tr key={log._id} style={{ borderBottom: '1px solid var(--line)', verticalAlign: 'top' }}>
                                        <td style={{ padding: '14px 20px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                            <i className="fas fa-clock" style={{ marginRight: '6px', color: 'var(--text-muted)' }} />
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                        <td style={{ padding: '14px 20px' }}>
                                            {log.actor ? (
                                                <div>
                                                    <div style={{ fontWeight: 700, color: 'var(--indigo-900)' }}>{log.actor.name}</div>
                                                    <span style={{ fontSize: '13px', color: 'var(--indigo-800)', background: 'var(--indigo-100)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600, textTransform: 'capitalize' }}>
                                                        {log.actor.role}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Automatic</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '14px 20px' }}>
                                            <span
                                                style={{
                                                    padding: '3px 8px',
                                                    borderRadius: '6px',
                                                    fontSize: '13px',
                                                    fontWeight: 700,
                                                    background: b.bg,
                                                    color: b.color,
                                                    border: `1px solid ${b.border}`
                                                }}
                                            >
                                                {log.action}
                                            </span>
                                        </td>
                                        <td style={{ padding: '14px 20px', fontWeight: 600, color: 'var(--indigo-900)' }}>
                                            {log.entity}
                                        </td>
                                        <td style={{ padding: '14px 20px' }}>
                                            <details style={{ cursor: 'pointer' }}>
                                                <summary style={{ color: 'var(--indigo-800)', fontWeight: 600, fontSize: '13px' }}>
                                                    View changes
                                                </summary>
                                                <div style={{ marginTop: '10px', background: 'var(--cream-50)', padding: '12px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '13px' }}>
                                                    {log.beforeSummary && (
                                                        <div style={{ marginBottom: '8px' }}>
                                                            <strong style={{ color: 'var(--danger-700)' }}>Previous State:</strong>
                                                            <pre style={{ margin: '4px 0 0 0', background: '#fff', padding: '8px', borderRadius: '4px', border: '1px solid var(--line-strong)', overflowX: 'auto' }}>
                                                                {JSON.stringify(log.beforeSummary, null, 2)}
                                                            </pre>
                                                        </div>
                                                    )}
                                                    {log.afterSummary && (
                                                        <div>
                                                            <strong style={{ color: 'var(--ok-700)' }}>Updated State:</strong>
                                                            <pre style={{ margin: '4px 0 0 0', background: '#fff', padding: '8px', borderRadius: '4px', border: '1px solid var(--line-strong)', overflowX: 'auto' }}>
                                                                {JSON.stringify(log.afterSummary, null, 2)}
                                                            </pre>
                                                        </div>
                                                    )}
                                                </div>
                                            </details>
                                        </td>
                                    </tr>
                                );
                            })}

                            {!loading && logs.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <i className="fas fa-clipboard-check fa-2x" style={{ marginBottom: '8px', display: 'block', color: 'var(--line-strong)' }} />
                                        No audit events found matching the specified parameters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
