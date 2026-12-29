import { z } from 'zod';
import { PORTAL_NAMES } from './login-portal.js';

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        portal: z.enum(PORTAL_NAMES).optional()
    })
});

export const googleLoginSchema = z.object({
    body: z.object({
        credential: z.string().min(1).max(8192),
        portal: z.enum(PORTAL_NAMES).optional()
    })
});

const text = (label, max = 100) => z.string({ error: `${label} is required` }).trim()
    .min(1, `${label} is required`).max(max, `${label} is too long`);
const branchId = z.string({ error: 'Select a branch' }).regex(/^[a-f\d]{24}$/i, 'Select a valid branch');
const personName = z.string({ error: 'Name is required' }).trim()
    .min(2, 'Name must be at least 2 characters').max(100, 'Name is too long');

// Students and alumni send their full details together with the registration.
const studentDetails = {
    role: z.literal('student'),
    name: personName,
    branch: branchId,
    enrollmentNo: text('Enrollment number', 50),
    fatherName: text("Father's name"),
    course: text('Course'),
    department: text('Department', 150),
    sessionBatch: text('Session / batch', 30),
    phone: text('Phone number', 20),
    validUntil: text('Valid until date', 30),
    currentYear: text('Current year', 20),
    semester: text('Semester', 20)
};
const alumniDetails = {
    role: z.literal('alumni'),
    name: personName,
    branch: branchId,
    enrollmentNo: text('Enrollment number', 50),
    passingYear: z.coerce.number({ error: 'Enter a valid passing year' }).int().min(1950, 'Enter a valid passing year').max(2100, 'Enter a valid passing year'),
    phone: text('Phone number', 20),
    company: z.string().trim().max(150).optional(),
    jobTitle: z.string().trim().max(150).optional(),
    location: z.string().trim().max(150).optional(),
    linkedin: z.string().trim().max(300).optional()
};
// The admin uses these to check that the person really works here.
const staffDetails = {
    name: personName,
    branch: branchId,
    employeeId: text('Employee ID', 50),
    designation: text('Designation'),
    phone: text('Phone number', 20)
};
const newPassword = z.string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');
const credentials = {
    email: z.string({ error: 'Email is required' }).email('Invalid email address'),
    password: newPassword
};
const googleTicket = { registrationToken: z.string().min(1).max(4096) };

export const googleRegistrationSchema = z.object({
    body: z.discriminatedUnion('role', [
        z.object({ ...studentDetails, ...googleTicket }),
        z.object({ ...alumniDetails, ...googleTicket })
    ])
});

export const registerSchema = z.object({
    body: z.discriminatedUnion('role', [
        z.object({ ...studentDetails, ...credentials }),
        z.object({ ...alumniDetails, ...credentials }),
        z.object({ role: z.enum(['teacher', 'hod']), ...staffDetails, ...credentials })
    ])
});

export const changePasswordSchema = z.object({
    body: z.object({
        currentPassword: z.string().max(200).optional(),
        credential: z.string().max(8192).optional(),
        newPassword
    })
});

const { role: _studentRole, ...studentProfile } = studentDetails;
export const studentProfileSchema = z.object({
    body: z.object({ ...studentProfile, email: credentials.email })
});

// Here `role` is the job title, as it is stored in the alumni profile.
const { role: _alumniRole, name: _alumniName, jobTitle, ...alumniProfile } = alumniDetails;
export const alumniProfileSchema = z.object({
    body: z.object({ ...alumniProfile, role: jobTitle, email: credentials.email })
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

export const notificationEditSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1, 'Title is required').max(200).optional(),
        message: z.string().trim().min(1, 'Message is required').max(5000).optional()
    })
});

export const placementCheckSchema = z.object({
    body: z.object({ confirmed: z.boolean() })
});

export const confirmEmailSchema = z.object({
    body: z.object({ token: z.string().min(1).max(2048) })
});

export const jobReferralSchema = z.object({
    body: z.object({
        title: text('Job title', 150),
        company: text('Company', 150),
        description: text('Description', 5000),
        link: text('Application link', 500),
        branch: z.union([z.literal(''), branchId]).optional(),
        expiresAt: z.coerce.date({ error: 'Enter a valid closing date' })
    })
});

export const successStorySchema = z.object({
    body: z.object({ title: text('Title', 150), body: text('Story', 10000) })
});

export const mentorshipSchema = z.object({
    body: z.object({ alumniId: objectId, message: text('Message', 2000) })
});
