import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Home from './pages/Home';
const About = lazy(() => import('./pages/About'));
const Academics = lazy(() => import('./pages/Academics'));
const Activities = lazy(() => import('./pages/Activities'));
const PlacementCell = lazy(() => import('./pages/PlacementCell'));
const Announcements = lazy(() => import('./pages/Announcements'));
const Contact = lazy(() => import('./pages/Contact'));
const Facilities = lazy(() => import('./pages/Facilities'));
const Syllabus = lazy(() => import('./pages/Syllabus'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const RefundPaymentPolicy = lazy(() => import('./pages/RefundPaymentPolicy'));
const Sitemap = lazy(() => import('./pages/Sitemap'));

const VerifyIdCard = lazy(() => import('./pages/VerifyIdCard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ConfirmEmail = lazy(() => import('./pages/ConfirmEmail'));
const AwaitingApproval = lazy(() => import('./pages/AwaitingApproval'));
const ProfileCompletion = lazy(() => import('./pages/ProfileCompletion'));

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const HodDashboard = lazy(() => import('./pages/HodDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const StudentDocs = lazy(() => import('./pages/StudentDocs'));
const StudentPortfolio = lazy(() => import('./pages/StudentPortfolio'));
const TpoDashboard = lazy(() => import('./pages/TpoDashboard'));
const AlumniDashboard = lazy(() => import('./pages/AlumniDashboard'));
const Departments = lazy(() => import('./pages/Departments'));
const Department = lazy(() => import('./pages/Department'));
const Admissions = lazy(() => import('./pages/Admissions'));
const AlumniProfileCompletion = lazy(() => import('./pages/AlumniProfileCompletion'));
const AlumniDirectory = lazy(() => import('./pages/AlumniDirectory'));
const JobReferrals = lazy(() => import('./pages/JobReferrals'));
const MentorshipRequests = lazy(() => import('./pages/MentorshipRequests'));
const SuccessStories = lazy(() => import('./pages/SuccessStories'));
const ManageAnnouncements = lazy(() => import('./pages/ManageAnnouncements'));
const ManageSyllabus = lazy(() => import('./pages/ManageSyllabus'));
const AccountPassword = lazy(() => import('./pages/AccountPassword'));
const AuditLog = lazy(() => import('./pages/AuditLog'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SendNotificationPage = lazy(() => import('./pages/SendNotificationPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const ChatModeration = lazy(() => import('./pages/ChatModeration'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Toaster position="top-right" />
          <Suspense fallback={<div className="loading-spinner" role="status">Loading...</div>}>
          <Routes>
          {/* Public Routes with Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/faculty" element={<About />} />
            <Route path="/academics" element={<Academics />} />
            <Route path="/programs" element={<Academics />} />
            <Route path="/courses" element={<Academics />} />
            <Route path="/admissions" element={<Admissions />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/departments/:slug" element={<Department />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/placement-cell" element={<PlacementCell />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/facilities" element={<Facilities />} />
            <Route path="/syllabus" element={<Syllabus />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsConditions />} />
            <Route path="/refund-and-payment-policy" element={<RefundPaymentPolicy />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/verify/:code" element={<VerifyIdCard />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<Navigate to="/login" replace />} />
          <Route path="/register" element={<Navigate to="/register/student" replace />} />
          <Route path="/register/:role" element={<Register />} />
          <Route path="/confirm-email" element={<ConfirmEmail />} />
          <Route path="/awaiting-approval" element={<AwaitingApproval />} />

          {/* Student Profile Flow */}
          <Route path="/student/profile-completion" element={<ProtectedRoute allowedRoles={['student']}><ProfileCompletion /></ProtectedRoute>} />
          <Route path="/student/verification-pending" element={<Navigate to="/awaiting-approval" replace />} />

          {/* Protected Dashboard Routes */}
          <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/hod-dashboard" element={<ProtectedRoute allowedRoles={['hod']}><HodDashboard /></ProtectedRoute>} />
          <Route path="/teacher-dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/student-dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/docs" element={<ProtectedRoute allowedRoles={['student']}><StudentDocs /></ProtectedRoute>} />
          <Route path="/student/portfolio" element={<ProtectedRoute allowedRoles={['student']}><StudentPortfolio /></ProtectedRoute>} />
          <Route path="/tpo-dashboard" element={<ProtectedRoute allowedRoles={['tpo']}><TpoDashboard /></ProtectedRoute>} />
          <Route path="/alumni-dashboard" element={<Navigate to="/alumni" replace />} />
          <Route path="/alumni/*" element={<ProtectedRoute allowedRoles={['alumni']}><AlumniDashboard /></ProtectedRoute>} />
          <Route path="/alumni/profile-completion" element={<ProtectedRoute allowedRoles={['alumni']}><AlumniProfileCompletion /></ProtectedRoute>} />
          <Route path="/manage-announcements" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'tpo']}><ManageAnnouncements /></ProtectedRoute>} />
          <Route path="/manage-syllabus" element={<ProtectedRoute allowedRoles={['admin', 'hod']}><ManageSyllabus /></ProtectedRoute>} />
          <Route path="/audit-logs" element={<ProtectedRoute allowedRoles={['admin']}><AuditLog /></ProtectedRoute>} />
          <Route path="/account/password" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'teacher', 'student', 'tpo', 'alumni']}><AccountPassword /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'teacher', 'student', 'tpo', 'alumni']}><NotificationsPage /></ProtectedRoute>} />
          <Route path="/notifications/send" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'tpo']}><SendNotificationPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'teacher', 'student', 'tpo', 'alumni']}><ChatPage /></ProtectedRoute>} />
          <Route path="/admin/chat-moderation" element={<ProtectedRoute allowedRoles={['admin']}><ChatModeration /></ProtectedRoute>} />

          {/* Cross-role Alumni Features */}
          <Route path="/alumni-directory" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'tpo', 'student', 'alumni']}><AlumniDirectory /></ProtectedRoute>} />
          <Route path="/job-referrals" element={<ProtectedRoute allowedRoles={['admin', 'hod', 'student', 'tpo', 'alumni']}><JobReferrals /></ProtectedRoute>} />
          <Route path="/mentorship-requests" element={<ProtectedRoute allowedRoles={['student', 'alumni']}><MentorshipRequests /></ProtectedRoute>} />
          <Route path="/success-stories" element={<Layout><SuccessStories standalone /></Layout>} />

          {/* Dev-only UI Kit Showcase */}
          {import.meta.env.DEV && (
            <Route
              path="/__ui"
              element={
                <React.Suspense fallback={<div style={{ padding: '40px', color: '#1E1760', fontFamily: 'Inter, sans-serif' }}>Loading UI Kit...</div>}>
                  {React.createElement(React.lazy(() => import('./dev/UiKitPage')))}
                </React.Suspense>
              }
            />
          )}

          {/* Legacy redirects */}
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/pages/about.html" element={<Navigate to="/about" replace />} />
          <Route path="/about.html" element={<Navigate to="/about" replace />} />
        </Routes>
          </Suspense>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
