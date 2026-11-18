const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export const getPagination = (query, defaultLimit = DEFAULT_LIMIT) => {
    const pageValue = Number(query.page ?? 1);
    const limitValue = Number(query.limit ?? defaultLimit);

    const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
    const limit = Number.isInteger(limitValue) && limitValue > 0
        ? Math.min(limitValue, MAX_LIMIT)
        : Math.min(defaultLimit, MAX_LIMIT);

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

export const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
