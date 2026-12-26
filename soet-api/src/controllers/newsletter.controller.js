import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

export const addSubscriber = async (email) => {
    const address = email.trim().toLowerCase();
    await NewsletterSubscriber.updateOne({ email: address }, { $setOnInsert: { email: address } }, { upsert: true });
};

export const subscribe = async (req, res, next) => {
    try {
        await addSubscriber(req.body.email);
        res.json({ success: true, message: 'Subscribed' });
    } catch (error) {
        next(error);
    }
};
