import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  XCircle,
  Plus,
  Stethoscope,
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationModal from '../../components/common/ConfirmationModal';

export const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cancellation modal states
  const [cancellingAppt, setCancellingAppt] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingLoading, setCancellingLoading] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      const url =
        selectedStatus === 'all'
          ? '/appointments/my'
          : `/appointments/my?status=${selectedStatus}`;
      const res = await api.get(url);
      if (res.data?.data) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      setError('Failed to load your appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [selectedStatus]);

  const handleCancelConfirm = async () => {
    if (!cancellingAppt) return;
    if (!cancelReason.trim()) {
      setCancelError('Please state a reason for cancelling this appointment');
      return;
    }

    try {
      setCancellingLoading(true);
      setCancelError('');
      await api.patch(`/appointments/${cancellingAppt._id}/cancel`, {
        reason: cancelReason.trim(),
      });
      setCancellingAppt(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Failed to cancel appointment');
    } finally {
      setCancellingLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">My Consultation Schedule</h1>
          <p className="text-xs text-slate-500">Track and manage your scheduled hospital visits</p>
        </div>
        <Link
          to="/doctors"
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Book New Appointment
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedStatus(tab)}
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

      {/* Appointments List */}
      {loading ? (
        <LoadingSpinner text="Fetching your appointment records..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description={`You do not have any ${selectedStatus !== 'all' ? selectedStatus : ''} appointments recorded.`}
          action={
            <Link
              to="/doctors"
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600"
            >
              Book a Consultation
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {appointments.map((appt) => {
            const canCancel = ['pending', 'confirmed'].includes(appt.status);

            return (
              <div
                key={appt._id}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs hover:shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Doctor & Clinic Info */}
                <div className="flex items-start space-x-4">
                  <img
                    src={appt.doctor?.profileImage}
                    alt={appt.doctor?.name}
                    className="w-16 h-16 rounded-2xl object-cover flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-slate-900">{appt.doctor?.name}</h3>
                      <StatusBadge status={appt.status} />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {appt.doctor?.specialization} • {appt.doctor?.department}
                    </p>
                    <div className="pt-1 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1 text-sky-600" />
                        {appt.date}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1 text-teal-600" />
                        {appt.startTime} - {appt.endTime}
                      </span>
                      <span className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {appt.doctor?.roomNumber || 'Room 101'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reason & Administrative Notes */}
                <div className="flex-1 max-w-md space-y-1 text-xs">
                  <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <strong className="text-slate-900 block font-semibold mb-0.5">Reason for Visit:</strong>
                    {appt.reason}
                  </p>
                  {appt.adminNotes && (
                    <p className="text-sky-800 bg-sky-50 p-2.5 rounded-xl border border-sky-100">
                      <strong>Hospital Note:</strong> {appt.adminNotes}
                    </p>
                  )}
                  {appt.cancellationReason && (
                    <p className="text-rose-800 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                      <strong>Cancellation Reason:</strong> {appt.cancellationReason}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex md:flex-col items-center md:items-end gap-2 w-full md:w-auto justify-end">
                  {canCancel && (
                    <button
                      onClick={() => {
                        setCancellingAppt(appt);
                        setCancelReason('');
                        setCancelError('');
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition"
                    >
                      Cancel Visit
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal */}
      {cancellingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <XCircle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">Cancel Appointment</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel your appointment with{' '}
              <strong>{cancellingAppt.doctor?.name}</strong> on{' '}
              <strong>{cancellingAppt.date}</strong> at{' '}
              <strong>{cancellingAppt.startTime}</strong>?
            </p>

            {cancelError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                {cancelError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason for Cancellation <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                placeholder="Briefly state why you need to cancel this visit..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                required
              ></textarea>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setCancellingAppt(null)}
                disabled={cancellingLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleCancelConfirm}
                disabled={cancellingLoading}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
              >
                {cancellingLoading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
