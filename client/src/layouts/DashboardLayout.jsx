import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DashboardSidebar from '../components/layout/DashboardSidebar';
import DashboardHeader from '../components/layout/DashboardHeader';
import { useAuth } from '../context/AuthContext';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { isAdmin } = useAuth();

  const getPageMeta = () => {
    const path = location.pathname;
    if (path === '/admin') return { title: 'Executive Overview', subtitle: 'Live hospital operations, KPI analytics, and alerts' };
    if (path.includes('/admin/appointments')) return { title: 'Appointment Triage', subtitle: 'Manage consultation bookings, approvals, and schedules' };
    if (path.includes('/admin/doctors')) return { title: 'Medical Staff & Doctors', subtitle: 'Manage specialist directory, consulting fees, and weekly hours' };
    if (path.includes('/admin/patients')) return { title: 'Registered Patient Records', subtitle: 'Patient demographic registry and account controls' };
    if (path.includes('/admin/services')) return { title: 'Hospital Services & Specialties', subtitle: 'Manage clinical departments and published patient services' };
    if (path.includes('/admin/blood-bank')) return { title: 'Blood Bank Inventory', subtitle: 'Monitor stock reserves, log units, and trace audit transactions' };
    if (path.includes('/admin/ambulance')) return { title: 'Ambulance Dispatch Queue', subtitle: 'Real-time emergency triage, crew assignments, and transit status' };
    if (path.includes('/admin/contact')) return { title: 'Patient Inquiries & Desk', subtitle: 'Review visitor messages and manage communications' };

    if (path === '/patient/dashboard') return { title: 'Patient Health Portal', subtitle: 'Welcome to your personalized hospital dashboard' };
    if (path.includes('/patient/appointments')) return { title: 'My Appointments', subtitle: 'Track upcoming visits, history, and status updates' };
    if (path.includes('/patient/ambulance')) return { title: 'Emergency Ambulance History', subtitle: 'View real-time status of your requested ambulances' };
    if (path.includes('/patient/profile')) return { title: 'My Profile & Medical Records', subtitle: 'Manage your personal emergency contacts and health info' };

    return { title: 'Hospital Portal', subtitle: '' };
  };

  const { title, subtitle } = getPageMeta();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <DashboardSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        <DashboardHeader
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
