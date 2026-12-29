/** The message to show for a failed request, including which field was not valid. */
export const apiErrorMessage = (error, fallback) => {
    const data = error.response?.data;
    return data?.details?.[0]?.message || data?.error || fallback;
};
