// The login page has three tabs. Each one accepts only the roles listed here.
const PORTALS = {
    student: { roles: ['student'], tab: 'Student' },
    alumni: { roles: ['alumni'], tab: 'Alumni' },
    staff: { roles: ['admin', 'hod', 'teacher', 'tpo'], tab: 'Faculty, HOD or Admin' }
};

export const PORTAL_NAMES = Object.keys(PORTALS);

/** Returns an error message when the account belongs to another tab, or null. */
export const loginPortalError = (role, portal) => {
    if (!portal || PORTALS[portal]?.roles.includes(role)) return null;
    const own = Object.values(PORTALS).find(({ roles }) => roles.includes(role));
    return `This account can't log in here. Use the "${own?.tab}" tab.`;
};
