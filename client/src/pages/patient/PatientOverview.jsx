import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Ambulance,
  ArrowRight,
  Droplet,
  Bell,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const PatientOverview = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [appRes, ambRes] = await Promise.all([
          api.get('/appointments/my?limit=5'),
          api.get('/ambulance-requests/my'),
        ]);

        if (appRes.data?.data) {
          setAppointments(appRes.data.data);
        }
        if (ambRes.data?.data) {
          setAmbulances(ambRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load patient dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const upcomingAppt = appointments.find(
    (a) => a.status === 'confirmed' || a.status === 'pending'
  );

  return (
    <div className="space-y-8">
      {/* Welcome Greeting Banner */}
      <div className="bg-gradient-to-r from-sky-600 to-teal-500 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-100">
            Patient Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/90 max-w-lg">
            Manage your doctor consultations, track medical visits, and access rapid hospital emergency services.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/doctors"
            className="px-5 py-3 rounded-2xl bg-white text-sky-700 text-xs font-bold hover:bg-sky-50 shadow-sm transition"
          >
            Schedule Consultation
          </Link>
          <Link
            to="/ambulance"
            className="px-5 py-3 rounded-2xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 shadow-sm transition"
          >
            Emergency Ambulance
          </Link>
        </div>
      </div>

      {/* Primary KPI / Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Next Appointment Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Next Appointment</span>
            <Calendar className="w-5 h-5 text-sky-600" />
          </div>
          {upcomingAppt ? (
            <div>
              <div className="text-base font-bold text-slate-900">{upcomingAppt.doctor?.name}</div>
              <div className="text-xs text-slate-500">{upcomingAppt.doctor?.specialization}</div>
              <div className="mt-2 text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg inline-block">
                {upcomingAppt.date} at {upcomingAppt.startTime}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 py-2">No upcoming consultation scheduled.</div>
          )}
        </div>

        {/* Total Consultations */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Total Bookings</span>
            <Stethoscope className="w-5 h-5 text-teal-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{appointments.length}</div>
          <div className="text-xs text-slate-500">Recorded medical appointments</div>
        </div>

        {/* Emergency Transit Requests */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-400">Ambulance Calls</span>
            <Ambulance className="w-5 h-5 text-rose-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{ambulances.length}</div>
          <div className="text-xs text-slate-500">Emergency transit requests logged</div>
        </div>
      </div>

      {/* Recent Appointments & Ambulance Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Appointments */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Appointments</h2>
              <p className="text-xs text-slate-500">Your latest medical consultations</p>
            </div>
            <Link
              to="/patient/appointments"
              className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner size="sm" text="Loading appointments..." />
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">You haven't booked any appointments yet.</p>
              <Link
                to="/doctors"
                className="mt-3 inline-block px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600"
              >
                Browse Doctors Directory
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {appointments.slice(0, 4).map((appt) => (
                <div key={appt._id} className="py-3.5 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={appt.doctor?.profileImage}
                      alt={appt.doctor?.name}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{appt.doctor?.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {appt.date} • {appt.startTime} - {appt.endTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <StatusBadge status={appt.status} />
                    <Link
                      to="/patient/appointments"
                      className="text-xs font-semibold text-slate-600 hover:text-sky-600"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Emergency Transits & Health Profile Snippet */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Health Profile</h3>
              <Link to="/patient/profile" className="text-xs text-sky-600 hover:underline">
                Edit
              </Link>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Blood Group:</span>
                <strong className="text-slate-900 font-bold">{user?.profile?.bloodGroup || 'Unknown'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Gender:</span>
                <span className="capitalize">{user?.profile?.gender || 'Not specified'}</span>
              </div>
              <div className="flex justify-between">
                <span>Emergency Contact:</span>
                <span>{user?.profile?.emergencyContactName || 'None listed'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Emergency Transits</h3>
              <Link to="/patient/ambulance" className="text-xs text-sky-600 hover:underline">
                View
              </Link>
            </div>
            {ambulances.length === 0 ? (
              <p className="text-xs text-slate-400">No active ambulance requests.</p>
            ) : (
              <div className="space-y-3">
                {ambulances.slice(0, 2).map((amb) => (
                  <div key={amb._id} className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Unit Request</span>
                      <StatusBadge status={amb.status} />
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{amb.pickupAddress}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientOverview;
