import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance as AmbulanceIcon,
  PhoneCall,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const Ambulance = () => {
  const { user, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    requesterName: user?.name || '',
    contactNumber: user?.phone || '',
    pickupAddress: user?.profile?.address?.street
      ? `${user.profile.address.street}, ${user.profile.address.city || ''}`
      : '',
    landmark: '',
    emergencyDescription: '',
  });

  const [loading, setLoading] = useState(false);
  const [successResponse, setSuccessResponse] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');

      const res = await api.post('/ambulance-requests', formData);
      if (res.data?.data) {
        setSuccessResponse(res.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to submit ambulance request. Please try calling emergency numbers directly.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Critical Emergency Banner */}
      <div className="p-5 rounded-3xl bg-rose-600 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center flex-shrink-0">
            <PhoneCall className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Life-Threatening Emergency?</h2>
            <p className="text-xs text-rose-100">
              Do not rely solely on online web forms. Call our 24/7 hotline immediately.
            </p>
          </div>
        </div>
        <a
          href="tel:+18005550199"
          className="px-5 py-3 rounded-2xl bg-white text-rose-700 text-sm font-extrabold hover:bg-rose-50 shadow-sm transition flex-shrink-0"
        >
          Call +1 (800) 555-0199
        </a>
      </div>

      {/* Main Request Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-6">
        <div>
          <div className="flex items-center space-x-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
            <AmbulanceIcon className="w-4 h-4" />
            <span>Emergency Services</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Ambulance & Trauma Transit Request
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Provide the pickup location and nature of distress. Our hospital triage unit will acknowledge
            and assign a paramedic crew.
          </p>
        </div>

        {successResponse ? (
          <div className="p-8 bg-emerald-50 rounded-3xl border border-emerald-200 text-center space-y-4 animate-in fade-in">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-emerald-900">
              Ambulance Request Successfully Logged!
            </h3>
            <p className="text-xs text-emerald-800 leading-relaxed max-w-lg mx-auto">
              {successResponse.notice}
            </p>

            <div className="p-4 bg-white/80 rounded-2xl border border-emerald-100 text-xs text-left max-w-md mx-auto space-y-1.5 text-slate-700">
              <div><strong>Requester:</strong> {successResponse.request.requesterName}</div>
              <div><strong>Contact:</strong> {successResponse.request.contactNumber}</div>
              <div><strong>Pickup:</strong> {successResponse.request.pickupAddress}</div>
              <div><strong>Status:</strong> <span className="text-amber-700 font-bold capitalize">{successResponse.request.status}</span></div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row justify-center gap-3">
              {isAuthenticated && (
                <Link
                  to="/patient/ambulance"
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition"
                >
                  View My Ambulance Requests
                </Link>
              )}
              <button
                onClick={() => setSuccessResponse(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Submit another request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Caller / Patient Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.requesterName}
                  onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                  placeholder="Full name of caller"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Emergency Contact Telephone <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Precise Pickup Location Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                value={formData.pickupAddress}
                onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                placeholder="Street address, building number, apartment/flat number..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                required
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nearest Notable Landmark (Optional)
              </label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                placeholder="e.g. Opposite City Park, next to Metro Station"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Medical Distress Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={formData.emergencyDescription}
                onChange={(e) =>
                  setFormData({ ...formData, emergencyDescription: e.target.value })
                }
                placeholder="Describe patient symptoms (e.g. difficulty breathing, loss of consciousness, traumatic injury)..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                required
              ></textarea>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Academic Demonstration Note:</strong> Submitting this form creates an active
                record in the hospital database for paramedic triage simulation. It does not
                physically dispatch a municipal ambulance.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 transition shadow-md shadow-rose-600/25 flex items-center justify-center space-x-2"
            >
              <AmbulanceIcon className="w-5 h-5" />
              <span>{loading ? 'Submitting Emergency Request...' : 'Dispatch Request to Trauma Unit'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Ambulance;
