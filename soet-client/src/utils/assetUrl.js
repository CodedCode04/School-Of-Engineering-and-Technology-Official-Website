const API_ORIGIN = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';

export const resolveAssetUrl = (value) => {
    if (!value || /^(https?:|data:|blob:)/i.test(value)) {
        return value || '';
    }

    return `${API_ORIGIN}${value.startsWith('/') ? value : `/${value}`}`;
};
