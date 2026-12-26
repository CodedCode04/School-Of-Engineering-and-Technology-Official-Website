const PAGE_SIZE = 100; // the most the API returns in one response

/**
 * Collect every record of a paginated endpoint.
 * @param {(params: { page: number, limit: number }) => Promise<any>} request
 */
export const fetchAllPages = async (request) => {
    const records = [];
    let pages = 1;
    for (let page = 1; page <= pages; page += 1) {
        const { data } = await request({ page, limit: PAGE_SIZE });
        records.push(...data.data);
        pages = data.pagination.pages;
    }
    return records;
};
