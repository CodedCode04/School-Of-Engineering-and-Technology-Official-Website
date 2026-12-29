import { useEffect, useState } from 'react';
import { publicApi } from '../services/api';

/** Load the branch list used by the registration and profile forms. */
export default function useBranches() {
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        publicApi.get('/branches')
            .then(res => {
                if (!Array.isArray(res.data)) throw new Error('Branches response was not a list');
                setBranches(res.data);
            })
            .catch(err => {
                console.error('Failed to fetch branches', err);
                setError('Unable to load branches. Please refresh the page and try again.');
            })
            .finally(() => setLoading(false));
    }, []);

    return { branches, loading, error };
}
