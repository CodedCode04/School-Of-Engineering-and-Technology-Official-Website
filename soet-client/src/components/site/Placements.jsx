import React, { useState } from 'react';
import Button from '../Button';
import { PLACEMENTS } from '../../constants/placements';

export const NOTABLE_PLACEMENTS = [
    { name: 'Shantanu Nigam', branch: 'Electronics Engineering', company: 'Qualcomm Technologies Inc., Hyderabad', short: 'Qualcomm' },
    { name: 'Geetika Verma', branch: 'Electrical Engineering', company: 'BPCL', short: 'BPCL' },
    { name: 'Syed Danish Ali', branch: 'Civil Engineering', company: 'Indian Railways, Central Railway', short: 'Indian Railways' },
    { name: 'Shubham Sachan', branch: 'Electronics Engineering', company: 'Wipro', short: 'Wipro' },
    { name: 'Ranveer Kumar', branch: 'Electronics Engineering', company: 'Hitachi', short: 'Hitachi' },
    { name: 'Vikas Rathore', branch: 'Electrical Engineering', company: 'H&R Johnson', short: 'H&R Johnson' },
];

export const RECRUITERS = [
    'TCS', 'Infosys', 'L&T Construction', 'ICICI Bank', 'HDFC Bank', "BYJU'S", 'PwC',
    'Motherson Sumi', 'UCO Bank', 'LIC India', 'Max Life Insurance', 'ICICI Lombard',
];

export function PlacementRoll() {
    return (
        <ul className="so-roll">
            {NOTABLE_PLACEMENTS.map((p) => (
                <li key={p.name}>
                    <strong title={p.company}>{p.short}</strong>
                    <span>{p.name}, {p.branch}</span>
                </li>
            ))}
        </ul>
    );
}

export function RecruiterList() {
    return (
        <p className="so-recruiters">
            Students have also been recruited by {RECRUITERS.slice(0, -1).join(', ')} and {RECRUITERS.at(-1)}.
        </p>
    );
}

const BRANCHES = ['All', ...new Set(PLACEMENTS.map(([, branch]) => branch))];
const FIRST = 10;

/** Every placement the university has published, by branch. */
export function PlacementTable() {
    const [branch, setBranch] = useState('All');
    const [showAll, setShowAll] = useState(false);
    const matches = PLACEMENTS.filter(([, b]) => branch === 'All' || b === branch);
    const rows = showAll ? matches : matches.slice(0, FIRST);

    return (
        <>
            <div className="so-tabs" role="group" aria-label="Filter by branch">
                {BRANCHES.map((b) => (
                    <button key={b} type="button" aria-pressed={branch === b} onClick={() => { setBranch(b); setShowAll(false); }}>
                        {b} <span>{b === 'All' ? PLACEMENTS.length : PLACEMENTS.filter(([, x]) => x === b).length}</span>
                    </button>
                ))}
            </div>
            <p className="so-sr" role="status">{rows.length} of {matches.length} placements shown</p>
            <table className="so-table so-people">
                <caption className="so-sr">Placements by graduate, branch and employer</caption>
                <thead><tr><th scope="col">Employer or role</th><th scope="col">Graduate</th><th scope="col">Branch</th></tr></thead>
                <tbody>
                    {rows.map(([name, b, employer]) => <tr key={name}><th scope="row">{employer}</th><td>{name}</td><td>{b}</td></tr>)}
                </tbody>
            </table>
            {rows.length < matches.length && (
                <Button variant="secondary" onClick={() => setShowAll(true)}>Show all {matches.length}</Button>
            )}
        </>
    );
}
