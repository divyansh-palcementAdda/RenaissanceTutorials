import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/mainLayout';
import Login from '../pages/auth/login';
import AllStudents from '../pages/allStudents';
import AllUsers from '../pages/allUsers';
import UserDetail from '../pages/userDetail';
import Certificates from '../pages/certificates';
import Dashboard from '../pages/dashboard';
import NotFound from '../pages/notFound';
import Seminar from '../pages/Seminar';
import SeminarDetail from '../pages/seminarDetail';
import RoleAndPermissions from '../pages/settings/roleAndPermissions';
import StudentForm from '../pages/student/StudentForm';
import Certificate from '../pages/student/Certificate';

/**
 * Route Configuration Object (Useful for programmatic navigation and breadcrumbs)
 */
export const routeConfig = [
  { path: '/', label: 'Student Registration', isPublic: true },
  { path: '/certificate', label: 'Certificate', isPublic: true },
  { path: '/login', label: 'Login', isPublic: true },
  { path: '/dashboard', label: 'Dashboard', isPublic: false },
  { path: '/students', label: 'All Students', isPublic: false },
  { path: '/seminars', label: 'Seminars', isPublic: false },
  { path: '/users', label: 'All Users', isPublic: false },
  { path: '/users/:id', label: 'User Details', isPublic: false },
  { path: '/certificates', label: 'Certificates', isPublic: false },
  { path: '/settings', label: 'Settings', isPublic: false },
  { path: '/settings/roles', label: 'Roles & Permissions', isPublic: false },
];

/**
 * AllRoutes Component
 * Handles all authenticated and public application routes
 */
export default function AllRoutes() {
  return (
    <Routes>
      {/* Public Student Registration & Certificate Routes */}
      <Route path="/" element={<StudentForm />} />
      <Route path="/certificate" element={<Certificate />} />

      {/* Public Authentication Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Admin Layout Routes */}
      <Route element={<MainLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<AllStudents />} />
        <Route path="seminars" element={<Seminar />} />
        <Route path="seminars/:id" element={<SeminarDetail />} />
        <Route path="users" element={<AllUsers />} />
        <Route path="users/:id" element={<UserDetail />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="settings" element={<Dashboard />} />
        {/* Settings sub-routes */}
        <Route path="settings/roles" element={<RoleAndPermissions />} />
        {/* 404 Catch-All inside layout */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Global Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
