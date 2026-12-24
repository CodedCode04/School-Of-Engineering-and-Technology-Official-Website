import React from 'react';

/** Rows from constants/programs.js, as a real table that restacks on phones. */
export default function ProgrammeTable({ programmes, caption }) {
    return (
        <table className="so-table so-programmes">
            <caption className="so-sr">{caption}</caption>
            <thead>
                <tr>
                    <th scope="col">Programme</th>
                    <th scope="col">What you study</th>
                    <th scope="col">Duration</th>
                    <th scope="col" className="so-num">Seats</th>
                </tr>
            </thead>
            <tbody>
                {programmes.map((p) => (
                    <tr key={p.code}>
                        <th scope="row">{p.name.replace(' (WP)', '')}</th>
                        <td>{p.description}</td>
                        <td className="so-nowrap">{p.duration.toLowerCase()}</td>
                        <td className="so-num"><span className="so-only-phone">Seats: </span>{p.intake}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
