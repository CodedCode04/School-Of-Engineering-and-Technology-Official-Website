import { z } from 'zod';

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters')
    })
});

export const googleLoginSchema = z.object({
    body: z.object({
        credential: z.string().min(1).max(8192)
    })
});

export const googleRegistrationSchema = z.object({
    body: z.object({
        registrationToken: z.string().min(1).max(4096),
        role: z.enum(['student', 'alumni']).optional(),
        branch: z.string().regex(/^[a-f\d]{24}$/i, 'Select a valid branch')
    })
});

export const registerSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters').max(100),
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        role: z.enum(['hod', 'teacher', 'student', 'alumni'], {
            errorMap: () => ({ message: 'Invalid role' })
        }),
        branch: z.string().optional()
    })
});

export const presignSchema = z.object({
    body: z.object({
        fileName: z.string().min(1),
        contentType: z.string().min(1),
        fileSize: z.number().positive(),
        folder: z.enum(['syllabus', 'notices', 'general']).default('general')
    })
});

export const noticeSchema = z.object({
    body: z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        category: z.enum(['General', 'Exam', 'Event', 'Academic', 'Placement']).optional(),
        expiresAt: z.string().datetime().optional(),
        isPinned: z.boolean().optional(),
        isActive: z.boolean().optional(),
        attachmentKey: z.string().nullable().optional(),
        attachmentName: z.string().nullable().optional()
    })
});

// Matches models/Syllabus.js: branch(ObjectId as string), semester, subjectName, subjectCode, content
export const syllabusSchema = z.object({
    body: z.object({
        branch: z.string().min(1, 'Branch is required'),
        semester: z.coerce.number().int().min(1).max(8),
        subjectName: z.string().min(1, 'Subject name is required'),
        subjectCode: z.string().min(1, 'Subject code is required'),
        content: z.string().optional()
    })
});

export const enquirySchema = z.object({
    body: z.object({
        name: z.string().trim().min(2, 'Enter your full name').max(150),
        email: z.string().trim().email('Enter a valid email address'),
        // Optional on the contact form.
        phone: z.string().trim().max(20)
            .refine((value) => value === '' || value.replace(/\D/g, '').length >= 10, 'Enter a phone number with at least 10 digits')
            .optional(),
        inquiryType: z.string().trim().max(50).optional(),
        subject: z.string().trim().min(2, 'Enter a subject').max(200),
        message: z.string().trim().min(10, 'Write at least 10 characters in your message').max(5000),
        newsletter: z.boolean().optional()
    })
});

const academicRecord = z.object({
    semester: z.coerce.number().int().min(1).max(8),
    sgpa: z.coerce.number().min(0).max(10),
    cgpa: z.coerce.number().min(0).max(10),
    backlogs: z.coerce.number().int().min(0).max(100).default(0)
});

export const academicRecordSchema = z.object({ body: academicRecord });
export const academicRecordUpdateSchema = z.object({
    body: academicRecord.extend({ backlogs: z.coerce.number().int().min(0).max(100) }).partial()
});

export const newsletterSchema = z.object({
    body: z.object({ email: z.string().trim().email('Enter a valid email address') })
});

export const createTpoSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2).max(100),
        email: z.string().trim().email('Invalid email address'),
        password: z.string().min(12, 'Password must be at least 12 characters')
    })
});

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

export const notificationSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1, 'Title is required').max(200),
        message: z.string().trim().min(1, 'Message is required').max(5000),
        type: z.enum(['official', 'branch', 'personal']),
        target: z.discriminatedUnion('scope', [
            z.object({ scope: z.literal('all') }),
            z.object({ scope: z.literal('role'), role: z.enum(['student', 'teacher', 'hod', 'tpo', 'alumni']) }),
            z.object({ scope: z.literal('branch'), branch: objectId }),
            z.object({ scope: z.literal('user'), user: objectId })
        ]),
        attachments: z.array(z.object({
            name: z.string().max(200),
            url: z.string().regex(/^https:\/\//i, 'Attachments must be https links')
        })).max(10).optional()
    })
});
