/** An error whose message is safe to show to the user. */
export const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });
