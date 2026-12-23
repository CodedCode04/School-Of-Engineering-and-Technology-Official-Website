import { useState } from 'react';

/** Roving-focus tablist: arrow keys, Home and End move between tabs. */
export default function useTabs(ids, prefix) {
    const [active, setActive] = useState(ids[0]);

    const tabProps = (id) => ({
        id: `${prefix}-tab-${id}`,
        type: 'button',
        role: 'tab',
        'aria-selected': active === id,
        'aria-controls': `${prefix}-panel`,
        tabIndex: active === id ? 0 : -1,
        onClick: () => setActive(id),
        onKeyDown: (e) => {
            const i = ids.indexOf(id);
            const next = {
                ArrowRight: (i + 1) % ids.length,
                ArrowLeft: (i - 1 + ids.length) % ids.length,
                Home: 0,
                End: ids.length - 1,
            }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setActive(ids[next]);
            document.getElementById(`${prefix}-tab-${ids[next]}`)?.focus();
        },
    });

    const panelProps = { id: `${prefix}-panel`, role: 'tabpanel', 'aria-labelledby': `${prefix}-tab-${active}` };
    return { active, tabProps, panelProps };
}
