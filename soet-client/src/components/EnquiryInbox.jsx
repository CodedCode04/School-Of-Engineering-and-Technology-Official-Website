import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['Pending', 'Reviewed', 'Resolved'];

/** Messages sent through the public contact form. */
export default function EnquiryInbox() {
    const { api } = useAuth();
    const [filter, setFilter] = useState('');
    const [page, setPage] = useState(1);
    const [result, setResult] = useState({ data: [], pagination: { total: 0, pages: 0 } });
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/enquiries', { params: { page, status: filter || undefined } });
            setResult(res.data);
        } catch {
            toast.error('Could not load enquiries');
        } finally {
            setLoading(false);
        }
    }, [api, page, filter]);

    useEffect(() => { load(); }, [load]);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/admin/enquiries/${id}/status`, { status });
            toast.success(`Marked as ${status.toLowerCase()}`);
            load();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Could not update the enquiry');
        }
    };

    const { data: enquiries, pagination } = result;

    return (
        <div style={{ display: 'grid', gap: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                Show
                <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} style={{ padding: '8px 10px' }}>
                    <option value="">All enquiries</option>
                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
            </label>

            {loading && <p role="status">Loading enquiries</p>}
            {!loading && enquiries.length === 0 && <p>No enquiries here.</p>}

            {!loading && enquiries.map((item) => (
                <article key={item._id} className="soet-story">
                    <header>
                        <div>
                            <h2>{item.subject}</h2>
                            <p className="soet-story__meta">
                                {item.name}, <a href={`mailto:${item.email}`}>{item.email}</a>
                                {item.phone && <>, <a href={`tel:${item.phone}`}>{item.phone}</a></>}
                            </p>
                            <p className="soet-story__meta">
                                {new Date(item.createdAt).toLocaleString('en-IN')}{item.inquiryType && `, ${item.inquiryType}`}
                            </p>
                        </div>
                        <select
                            aria-label={`Status of enquiry from ${item.name}`}
                            value={item.status}
                            onChange={(e) => updateStatus(item._id, e.target.value)}
                            style={{ padding: '8px 10px', alignSelf: 'flex-start' }}
                        >
                            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                    </header>
                    <p className="soet-story__body">{item.message}</p>
                </article>
            ))}

            {pagination.pages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button type="button" className="soet-btn soet-btn-secondary soet-btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span>Page {page} of {pagination.pages}</span>
                    <button type="button" className="soet-btn soet-btn-secondary soet-btn-sm" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            )}
        </div>
    );
}
