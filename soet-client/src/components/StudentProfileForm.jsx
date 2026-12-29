import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import useBranches from '../hooks/useBranches';

const EMPTY = {
    enrollmentNo: '',
    name: '',
    fatherName: '',
    course: '',
    department: '',
    sessionBatch: '',
    phone: '',
    validUntil: '',
    email: '',
    currentYear: '',
    semester: '',
    branch: ''
};

/**
 * All the details the school needs from a student. Used once at registration
 * (askPassword), and again when a rejected student corrects their details.
 * onSubmit receives the finished FormData.
 */
export default function StudentProfileForm({
    initialValues,
    existingPhotoUrl = '',
    askPassword = false,
    emailLocked = false,
    isSubmitting = false,
    submitLabel,
    onSubmit
}) {
    const { branches, loading: branchesLoading, error: branchesError } = useBranches();
    const [formData, setFormData] = useState(EMPTY);
    const [password, setPassword] = useState('');
    const [photo, setPhoto] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // Fill in what is already known without losing what has been typed.
    useEffect(() => {
        if (!initialValues) return;
        const known = Object.fromEntries(Object.keys(EMPTY)
            .filter(key => initialValues[key])
            .map(key => [key, initialValues[key]]));
        setFormData(prev => ({ ...prev, ...known }));
    }, [initialValues]);

    // Clean up photo object URL to prevent memory leaks
    useEffect(() => {
        if (!photo) {
            setPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(photo);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [photo]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCourseChange = (e) => {
        const newCourse = e.target.value;
        const currentBranchObj = branches.find(b => b._id === formData.branch);
        const branchStillValid = currentBranchObj && currentBranchObj.program === newCourse;

        setFormData(prev => ({
            ...prev,
            course: newCourse,
            branch: branchStillValid ? prev.branch : ''
        }));
    };

    const handleBranchChange = (e) => {
        const branchId = e.target.value;
        const selected = branches.find(b => b._id === branchId);
        let dept = formData.department;
        if (selected) {
            dept = selected.name
                .replace(/^M\.Tech \(WP\) /, '')
                .replace(/^M\.Tech /, '')
                .replace(/^Diploma in /, '');
        }
        setFormData(prev => ({
            ...prev,
            branch: branchId,
            course: selected?.program || prev.course,
            department: dept || prev.department
        }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) {
            setPhoto(null);
            return;
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
        if (!validTypes.includes(file.type)) {
            toast.error("Invalid file type. Only JPG, PNG, and GIF are allowed.");
            e.target.value = '';
            setPhoto(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("File size exceeds 5MB limit.");
            e.target.value = '';
            setPhoto(null);
            return;
        }

        setPhoto(file);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!photo && !existingPhotoUrl) {
            toast.error('Photo is required');
            return;
        }

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (askPassword) data.append('password', password);
        if (photo) data.append('photo', photo);
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit} noValidate={false}>
            {/* Section 1: Personal Details */}
            <fieldset className="form-section-fieldset">
                <legend className="form-section-legend">
                    <span className="form-section-icon-circle" aria-hidden="true">
                        <i className="fas fa-user"></i>
                    </span>
                    <span className="form-section-title">Personal Details</span>
                </legend>
                <div className="form-fields-grid">
                    <div className="form-field-group">
                        <label htmlFor="studentName" className="form-field-label">
                            Full Name <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentName"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            autoComplete="name"
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentFatherName" className="form-field-label">
                            Father's Name <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentFatherName"
                            type="text"
                            name="fatherName"
                            value={formData.fatherName}
                            onChange={handleChange}
                            required
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentEmail" className="form-field-label">
                            Email <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentEmail"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            readOnly={emailLocked}
                            autoComplete="email"
                            className="form-input-control"
                        />
                    </div>
                    {askPassword && (
                        <div className="form-field-group">
                            <label htmlFor="studentPassword" className="form-field-label">
                                Password <span className="form-field-required" aria-hidden="true">*</span>
                            </label>
                            <input
                                id="studentPassword"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                className="form-input-control"
                            />
                        </div>
                    )}
                    <div className="form-field-group">
                        <label htmlFor="studentPhone" className="form-field-label">
                            Phone Number <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentPhone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="form-input-control"
                        />
                    </div>
                </div>
            </fieldset>

            {/* Section 2: Academic Details */}
            <fieldset className="form-section-fieldset">
                <legend className="form-section-legend">
                    <span className="form-section-icon-circle" aria-hidden="true">
                        <i className="fas fa-graduation-cap"></i>
                    </span>
                    <span className="form-section-title">Academic Details</span>
                </legend>
                <div className="form-fields-grid">
                    <div className="form-field-group">
                        <label htmlFor="studentEnrollmentNo" className="form-field-label">
                            Enrollment Number <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentEnrollmentNo"
                            type="text"
                            name="enrollmentNo"
                            value={formData.enrollmentNo}
                            onChange={handleChange}
                            required
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentCourse" className="form-field-label">
                            Course / Program <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <select
                            id="studentCourse"
                            name="course"
                            value={formData.course}
                            onChange={handleCourseChange}
                            required
                            className={`form-select-control ${!formData.course ? 'is-placeholder' : ''}`}
                        >
                            <option value="">Select Program</option>
                            <option value="B.Tech">B.Tech (Bachelor of Technology)</option>
                            <option value="M.Tech">M.Tech (Master of Technology)</option>
                            <option value="M.Tech (Working Professionals)">M.Tech (Working Professionals)</option>
                            <option value="Diploma">Diploma in Engineering</option>
                        </select>
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentBranch" className="form-field-label">
                            Branch / Specialization <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <select
                            id="studentBranch"
                            name="branch"
                            value={formData.branch}
                            onChange={handleBranchChange}
                            required
                            className={`form-select-control ${!formData.branch ? 'is-placeholder' : ''}`}
                        >
                            <option value="">{branchesLoading ? 'Loading branches...' : 'Select Branch'}</option>
                            {formData.course ? (
                                branches
                                    .filter(b => b.program === formData.course)
                                    .map(b => (
                                        <option key={b._id} value={b._id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))
                            ) : (
                                ['B.Tech', 'M.Tech', 'M.Tech (Working Professionals)', 'Diploma'].map(prog => {
                                    const progBranches = branches.filter(b => b.program === prog);
                                    if (progBranches.length === 0) return null;
                                    return (
                                        <optgroup key={prog} label={prog}>
                                            {progBranches.map(b => (
                                                <option key={b._id} value={b._id}>
                                                    {b.name} ({b.code})
                                                </option>
                                            ))}
                                        </optgroup>
                                    );
                                })
                            )}
                        </select>
                        {branchesError && <span role="alert" className="form-field-helper-msg">{branchesError}</span>}
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentDepartment" className="form-field-label">
                            Department <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentDepartment"
                            type="text"
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            required
                            placeholder="Auto-filled or department name"
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentSessionBatch" className="form-field-label">
                            Session / Batch <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentSessionBatch"
                            type="text"
                            name="sessionBatch"
                            value={formData.sessionBatch}
                            onChange={handleChange}
                            required
                            placeholder="e.g. 2023-2027"
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentCurrentYear" className="form-field-label">
                            Current Year <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentCurrentYear"
                            type="text"
                            name="currentYear"
                            value={formData.currentYear}
                            onChange={handleChange}
                            required
                            className="form-input-control"
                        />
                    </div>
                    <div className="form-field-group">
                        <label htmlFor="studentSemester" className="form-field-label">
                            Semester <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentSemester"
                            type="text"
                            name="semester"
                            value={formData.semester}
                            onChange={handleChange}
                            required
                            className="form-input-control"
                        />
                    </div>
                </div>
            </fieldset>

            {/* Section 3: ID Card Details */}
            <fieldset className="form-section-fieldset">
                <legend className="form-section-legend">
                    <span className="form-section-icon-circle" aria-hidden="true">
                        <i className="fas fa-id-card"></i>
                    </span>
                    <span className="form-section-title">ID Card Details</span>
                </legend>
                <div className="form-fields-grid">
                    <div className="form-field-group">
                        <label htmlFor="studentValidUntil" className="form-field-label">
                            Valid Until <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="studentValidUntil"
                            type="date"
                            name="validUntil"
                            value={formData.validUntil}
                            onChange={handleChange}
                            required
                            min={new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())}
                            aria-describedby="validUntilHelp"
                            className="form-date-control"
                        />
                        <span id="validUntilHelp" className="form-field-helper-msg">
                            The date your course ends, not your date of birth.
                        </span>
                    </div>
                    <div className="form-field-group form-field-span-full">
                        <label htmlFor="studentPhoto" className="form-field-label">
                            Photo <span className="form-field-required" aria-hidden="true">*</span>
                        </label>
                        <span id="photoHelperText" className="form-field-helper-msg" style={{ marginTop: '-4px', marginBottom: '8px' }}>
                            (JPG/PNG/GIF, max 5MB)
                        </span>
                        <div className="form-file-upload-block">
                            <div className="form-file-preview-tile" aria-hidden="true">
                                {previewUrl || existingPhotoUrl ? (
                                    <img
                                        src={previewUrl || existingPhotoUrl}
                                        alt="Preview"
                                        className="form-file-preview-img"
                                    />
                                ) : (
                                    <div className="form-file-empty-icon">
                                        <i className="fas fa-image"></i>
                                    </div>
                                )}
                            </div>
                            <div className="form-file-actions-col">
                                <div className="form-file-trigger-row">
                                    <label
                                        htmlFor="studentPhoto"
                                        className="form-file-trigger-btn"
                                        tabIndex={0}
                                        role="button"
                                        aria-label="Choose profile photo"
                                        onKeyDown={(e) => {
                                            if (e.key === ' ' || e.key === 'Enter') {
                                                e.preventDefault();
                                                document.getElementById('studentPhoto')?.click();
                                            }
                                        }}
                                    >
                                        <i className="fas fa-folder-open" aria-hidden="true"></i>
                                        <span>Choose file</span>
                                    </label>
                                    <span className={`form-file-chosen-name ${!photo && !existingPhotoUrl ? 'is-empty' : ''}`}>
                                        {photo ? photo.name : (existingPhotoUrl ? 'Previous photo attached' : 'No file chosen')}
                                    </span>
                                </div>
                            </div>
                            <input
                                id="studentPhoto"
                                type="file"
                                name="photo"
                                accept="image/jpeg, image/png, image/gif"
                                onChange={handlePhotoChange}
                                required={!existingPhotoUrl}
                                aria-describedby="photoHelperText"
                                className="visually-hidden-file-input"
                            />
                        </div>
                    </div>
                </div>
            </fieldset>

            <div className="form-submit-row">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="form-submit-btn"
                    aria-busy={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <i className="fas fa-circle-notch fa-spin form-submit-arrow-icon" aria-hidden="true"></i>
                            <span>Submitting...</span>
                        </>
                    ) : (
                        <>
                            <span>{submitLabel}</span>
                            <i className="fas fa-arrow-right form-submit-arrow-icon" aria-hidden="true"></i>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
