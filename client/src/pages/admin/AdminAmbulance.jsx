import React, { useState, useEffect } from 'react';
import {
  Ambulance,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  Truck,
  Edit2,
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export const AdminAmbulance = () => {
  const [requests, setRequests] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Status & Dispatch modal
  const [activeReq, setActiveReq] = useState(null);
  const [statusVal, setStatusVal] = useState('acknowledged');
  const [vehicle, setVehicle] = useState('Unit HH-01');
  const [driver, setDriver] = useState('Staff Operator');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchAmbulances = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 15);
      if (selectedStatus !== 'all') {
        params.append('status', selectedStatus);
      }

      const res = await api.get(`/ambulance-requests/admin/queue?${params.toString()}`);
      if (res.data?.data) {
        setRequests(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load ambulance queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAmbulances();
  }, [selectedStatus, currentPage]);

  const openDispatch = (req) => {
    setActiveReq(req);
    setStatusVal(req.status === 'requested' ? 'acknowledged' : req.status);
    setVehicle(req.assignedVehicle || 'Ambulance Unit HH-02');
    setDriver(req.assignedDriver || 'Paramedic Crew Alpha');
    setAdminNotes(req.adminNotes || '');
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    if (!activeReq) return;

    try {
      setUpdating(true);
      await api.patch(`/ambulance-requests/admin/${activeReq._id}/status`, {
        status: statusVal,
        assignedVehicle: vehicle,
        assignedDriver: driver,
        adminNotes,
      });

      setActiveReq(null);
      fetchAmbulances();
    } catch (err) {
      alert('Failed to update ambulance dispatch status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Emergency Ambulance Dispatch Queue</h1>
        <p className="text-xs text-slate-500">
          Monitor emergency distress calls, assign trauma transit crews, and manage real-time response
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {['all', 'requested', 'acknowledged', 'dispatched', 'completed', 'cancelled'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setSelectedStatus(tab);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition flex-shrink-0 ${
              selectedStatus === tab
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Requests Queue */}
      {loading ? (
        <LoadingSpinner text="Retrieving ambulance queue..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Ambulance}
          title="No ambulance requests in queue"
          description="There are currently no active ambulance requests under this status filter."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center space-x-3">
                  <h3 className="text-sm font-bold text-slate-900">{req.requesterName}</h3>
                  <StatusBadge status={req.status} />
                  <span className="text-[11px] text-slate-400">
                    {new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                    <span>
                      {req.pickupAddress} {req.landmark ? `(Near ${req.landmark})` : ''}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <a href={`tel:${req.contactNumber}`} className="font-bold text-slate-900 hover:underline">
                      {req.contactNumber}
                    </a>
                  </div>
                </div>

                <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <strong className="text-slate-900">Distress Nature:</strong> {req.emergencyDescription}
                </p>

                {req.assignedVehicle && (
                  <p className="text-[11px] text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg inline-block">
                    <strong>Vehicle:</strong> {req.assignedVehicle} • <strong>Driver:</strong> {req.assignedDriver}
                  </p>
                )}
              </div>

              <div className="flex-shrink-0">
                <button
                  onClick={() => openDispatch(req)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition"
                >
                  Manage Dispatch
                </button>
              </div>
            </div>
          ))}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      {/* Dispatch Modal */}
      {activeReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Dispatch Ambulance ({activeReq.requesterName})
              </h3>
              <button
                onClick={() => setActiveReq(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Dispatch Status</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold capitalize"
                >
                  <option value="requested">Requested</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Ambulance Vehicle Unit</label>
                <input
                  type="text"
                  placeholder="e.g. Ambulance Unit HH-02"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Paramedic / Driver</label>
                <input
                  type="text"
                  placeholder="e.g. Officer Alex Parker"
                  value={driver}
                  onChange={(e) => setDriver(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Dispatch Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Internal radio code or routing instruction..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveReq(null)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Commit Status Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAmbulance;
