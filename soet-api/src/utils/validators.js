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
        name: z.string().min(2),
        email: z.string().email(),
        phone: z.string().min(10),
        subject: z.string().min(2),
        message: z.string().min(10)
    })
});
