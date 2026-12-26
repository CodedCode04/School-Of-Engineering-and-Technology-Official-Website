/** Returns a link only if it is a normal web address, so stored javascript: URLs never run. */
export const safeHref = (value) => /^https?:\/\//i.test(value || '') ? value : undefined;
