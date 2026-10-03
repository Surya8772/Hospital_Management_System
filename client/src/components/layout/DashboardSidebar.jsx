import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Stethoscope,
  Activity,
  Droplet,
  Ambulance,
  Mail,
  User,
  LogOut,
  ChevronRight,
  HeartPulse,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DashboardSidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminNav = [
    { name: 'Dashboard Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'Appointments', path: '/admin/appointments', icon: Calendar },
    { name: 'Doctors Directory', path: '/admin/doctors', icon: Stethoscope },
    { name: 'Patient Records', path: '/admin/patients', icon: Users },
    { name: 'Hospital Services', path: '/admin/services', icon: Activity },
    { name: 'Blood Bank Inventory', path: '/admin/blood-bank', icon: Droplet },
    { name: 'Ambulance Dispatch', path: '/admin/ambulance', icon: Ambulance },
    { name: 'Visitor Inquiries', path: '/admin/contact', icon: Mail },
  ];

  const patientNav = [
    { name: 'Patient Overview', path: '/patient/dashboard', icon: LayoutDashboard, exact: true },
    { name: 'My Appointments', path: '/patient/appointments', icon: Calendar },
    { name: 'Book Appointment', path: '/doctors', icon: Stethoscope },
    { name: 'Ambulance Requests', path: '/patient/ambulance', icon: Ambulance },
    { name: 'My Profile & Records', path: '/patient/profile', icon: User },
  ];

  const navItems = isAdmin ? adminNav : patientNav;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-20 px-6 border-b border-slate-800">
        <NavLink to="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white shadow-md">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold text-white tracking-tight">
              Health<span className="text-sky-400">Heaven</span>
            </span>
            <span className="block text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              {isAdmin ? 'Admin Console' : 'Patient Portal'}
            </span>
          </div>
        </NavLink>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Navigation
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.exact}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-sky-600 text-white font-semibold shadow-sm shadow-sky-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`
            }
          >
            <div className="flex items-center space-x-3">
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          </NavLink>
        ))}
      </div>

      {/* User profile snippet & logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sky-400 text-sm flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-400 capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop static sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardSidebar;
