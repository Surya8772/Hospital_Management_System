import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  Calendar,
  Clock,
  Ambulance,
  Droplet,
  AlertTriangle,
  ArrowUpRight,
  Activity,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#0284c7',
  completed: '#10b981',
  cancelled: '#f43f5e',
  rejected: '#64748b',
};

export const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminOverview = async () => {
      try {
        setLoading(true);
        const [statsRes, apptsRes, docDistRes] = await Promise.all([
          api.get('/admin/dashboard/stats'),
          api.get('/admin/dashboard/appointments'),
          api.get('/admin/dashboard/doctor-distribution'),
        ]);

        if (statsRes.data?.data) {
          setStats(statsRes.data.data);
        }

        if (apptsRes.data?.data) {
          setCharts({
            ...apptsRes.data.data,
            doctorDistribution: docDistRes.data?.data || [],
          });
        }
      } catch (err) {
        console.error('Failed to load admin overview metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminOverview();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Aggregating hospital metrics and database records..." />;
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Patients */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Patients</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats?.totalPatients || 0}</div>
          <p className="text-[10px] text-slate-400">Registered</p>
        </div>

        {/* Active Doctors */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Doctors</span>
            <Stethoscope className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats?.totalDoctors || 0}</div>
          <p className="text-[10px] text-slate-400">Active Staff</p>
        </div>

        {/* Today's Appointments */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Today</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats?.todayAppointments || 0}</div>
          <p className="text-[10px] text-slate-400">Booked today</p>
        </div>

        {/* Pending Approval */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">{stats?.pendingAppointments || 0}</div>
          <p className="text-[10px] text-slate-400">Requires review</p>
        </div>

        {/* Ambulance Queue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Ambulance</span>
            <Ambulance className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600">
            {stats?.pendingAmbulanceRequests || 0}
          </div>
          <p className="text-[10px] text-slate-400">Active requests</p>
        </div>

        {/* Blood Stock Warnings */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Low Blood</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600">
            {stats?.lowStockBloodAlerts || 0}
          </div>
          <p className="text-[10px] text-slate-400">Low stock groups</p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Appointments Trend Chart (Bar/Area) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">7-Day Appointment Activity</h2>
              <p className="text-xs text-slate-500">Total appointments booked across recent days</p>
            </div>
            <Link
              to="/admin/appointments"
              className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center"
            >
              Manage
              <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.trends || []}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Bar dataKey="total" name="Total Appointments" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="confirmed" name="Confirmed" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status Distribution (Donut Chart) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Status Distribution</h2>
            <p className="text-xs text-slate-500">Breakdown of all consultation records</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {charts?.statusDistribution?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.statusDistribution}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {charts.statusDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[entry.status] || '#94a3b8'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No appointments recorded</p>
            )}
          </div>
        </div>
      </div>

      {/* Second Row: Doctor Distribution & Recent Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Doctor Specialization Distribution */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Specialist Distribution</h2>
            <Link to="/admin/doctors" className="text-xs text-sky-600 hover:underline">
              Doctors Directory
            </Link>
          </div>

          <div className="space-y-3">
            {charts?.doctorDistribution?.map((item) => (
              <div key={item.specialization} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{item.specialization}</span>
                  <span className="text-sky-600">{item.count} Physicians</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full"
                    style={{
                      width: `${Math.min(100, (item.count / (stats?.totalDoctors || 1)) * 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Appointments Triage */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Appointments</h2>
              <p className="text-xs text-slate-500">Incoming bookings awaiting coordination</p>
            </div>
            <Link
              to="/admin/appointments"
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              View Full Table
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {charts?.recentAppointments?.map((appt) => (
              <div key={appt._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{appt.patient?.name}</p>
                  <p className="text-slate-500 text-[11px]">
                    with {appt.doctor?.name} on {appt.date} ({appt.startTime})
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <StatusBadge status={appt.status} />
                  <Link
                    to="/admin/appointments"
                    className="text-sky-600 hover:text-sky-800 font-semibold text-[11px]"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
