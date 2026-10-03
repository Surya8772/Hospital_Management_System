import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Search,
  Check,
  X,
  FileText,
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';

export const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Status update modal / notes
  const [actionAppt, setActionAppt] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState('');

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 15);

      if (selectedStatus !== 'all') {
        params.append('status', selectedStatus);
      }

      const res = await api.get(`/appointments/admin/all?${params.toString()}`);
      if (res.data?.data) {
        setAppointments(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
        setTotalCount(res.data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [selectedStatus, currentPage]);

  const handleStatusUpdate = async (appt, status) => {
    setActionAppt(appt);
    setNewStatus(status);
    setAdminNotes(appt.adminNotes || '');
    setCancellationReason('');
    setActionError('');
  };

  const handleConfirmStatusChange = async (e) => {
    e.preventDefault();
    if (!actionAppt || !newStatus) return;

    try {
      setUpdating(true);
      setActionError('');

      await api.patch(`/appointments/admin/${actionAppt._id}/status`, {
        status: newStatus,
        adminNotes,
        ...(cancellationReason && { cancellationReason }),
      });

      setActionAppt(null);
      fetchAppointments();
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Failed to update appointment status'
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Appointment Management</h1>
          <p className="text-xs text-slate-500">
            Review incoming consultation bookings, prevent double-bookings, and mark completions
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
          Total Bookings: <span className="text-sky-600 font-bold">{totalCount}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setSelectedStatus(tab);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition flex-shrink-0 ${
              selectedStatus === tab
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Appointments Table */}
      {loading ? (
        <LoadingSpinner text="Querying appointment schedule..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description="There are currently no consultation records under this status filter."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-6">Patient</th>
                  <th className="py-3.5 px-4">Doctor</th>
                  <th className="py-3.5 px-4">Date & Slot</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Reason / Notes</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {appointments.map((appt) => (
                  <tr key={appt._id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-6">
                      <div className="font-bold text-slate-900">{appt.patient?.name}</div>
                      <div className="text-[11px] text-slate-400">{appt.patient?.email}</div>
                      <div className="text-[11px] text-slate-400">{appt.patient?.phone}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{appt.doctor?.name}</div>
                      <div className="text-[11px] text-slate-500">{appt.doctor?.specialization}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{appt.date}</div>
                      <div className="text-[11px] text-sky-600 font-medium">
                        {appt.startTime} - {appt.endTime}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={appt.status} />
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="line-clamp-2 text-slate-600">{appt.reason}</p>
                      {appt.adminNotes && (
                        <p className="text-[10px] text-sky-700 italic mt-0.5">
                          Note: {appt.adminNotes}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-6 text-right space-x-1">
                      {appt.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(appt, 'confirmed')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appt, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {appt.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatusUpdate(appt, 'completed')}
                          className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold"
                        >
                          Mark Done
                        </button>
                      )}

                      <button
                        onClick={() => handleStatusUpdate(appt, appt.status)}
                        className="px-2 py-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        title="Edit Notes"
                      >
                        <FileText className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Action / Status Modal */}
      {actionAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Update Appointment ({actionAppt.patient?.name})
              </h3>
              <button
                onClick={() => setActionAppt(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                {actionError}
              </div>
            )}

            <form onSubmit={handleConfirmStatusChange} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold capitalize text-slate-800"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {['rejected', 'cancelled'].includes(newStatus) && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Reason for Rejection / Cancellation
                  </label>
                  <textarea
                    rows={2}
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="Provide justification recorded in patient records..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  ></textarea>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Administrative / Clinical Notes
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Instructions for receptionist or doctor..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionAppt(null)}
                  disabled={updating}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50"
                >
                  {updating ? 'Saving Changes...' : 'Save & Notify Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointments;
