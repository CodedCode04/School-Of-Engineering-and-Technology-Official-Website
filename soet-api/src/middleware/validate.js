export const validate = (schema) => (req, res, next) => {
    try {
        const parsed = schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        // Keep only validated fields so extra keys can never reach the database.
        if (parsed.body) req.body = parsed.body;
        next();
    } catch (error) {
        return res.status(400).json({
            error: 'Validation Error',
            details: error.issues || error.errors || [{ message: 'Invalid request' }]
        });
    }
};
