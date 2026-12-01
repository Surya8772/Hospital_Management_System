import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Services from './pages/public/Services';
import Doctors from './pages/public/Doctors';
import DoctorDetail from './pages/public/DoctorDetail';
import BloodBank from './pages/public/BloodBank';
import Ambulance from './pages/public/Ambulance';
import Contact from './pages/public/Contact';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Patient Dashboard Pages
import PatientOverview from './pages/patient/PatientOverview';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientAmbulance from './pages/patient/PatientAmbulance';
import PatientProfile from './pages/patient/PatientProfile';

// Admin Dashboard Pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminPatients from './pages/admin/AdminPatients';
import AdminServices from './pages/admin/AdminServices';
import AdminBloodBank from './pages/admin/AdminBloodBank';
import AdminAmbulance from './pages/admin/AdminAmbulance';
import AdminContact from './pages/admin/AdminContact';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export const App = () => {
  return (
    <>
      <ScrollToTop />
      <Routes>
      {/* Public Pages Layout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorDetail />} />
        <Route path="/blood-bank" element={<BloodBank />} />
        <Route path="/ambulance" element={<Ambulance />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Patient Dashboard Routes */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute requiredRole="patient">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="dashboard" element={<PatientOverview />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="ambulance" element={<PatientAmbulance />} />
        <Route path="profile" element={<PatientProfile />} />
      </Route>

      {/* Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="blood-bank" element={<AdminBloodBank />} />
        <Route path="ambulance" element={<AdminAmbulance />} />
        <Route path="contact" element={<AdminContact />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;
