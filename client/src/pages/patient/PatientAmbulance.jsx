import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance,
  Phone,
  Clock,
  MapPin,
  CheckCircle,
  Truck,
  Plus,
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export const PatientAmbulance = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const res = await api.get('/ambulance-requests/my');
        if (res.data?.data) {
          setRequests(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load ambulance requests:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Emergency Transit & Ambulance History
          </h1>
          <p className="text-xs text-slate-500">
            Real-time status and logs of your ambulance dispatch calls
          </p>
        </div>
        <Link
          to="/ambulance"
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Ambulance Request
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading ambulance requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Ambulance}
          title="No ambulance requests on record"
          description="You have not submitted any emergency transit requests under your patient account."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <Ambulance className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Emergency Pickup Request
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Requested at: {new Date(req.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="flex items-start space-x-2 text-slate-600">
                    <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <strong className="text-slate-900 block font-semibold">Pickup Address:</strong>
                      <span>{req.pickupAddress}</span>
                      {req.landmark && <span className="block text-slate-400">Landmark: {req.landmark}</span>}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-slate-600">
                    <Phone className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <div>
                      <strong className="text-slate-900">Contact Number: </strong>
                      <span>{req.contactNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <strong className="text-slate-900 block mb-0.5">Emergency Description:</strong>
                    <span className="text-slate-600">{req.emergencyDescription}</span>
                  </div>

                  {req.assignedVehicle && (
                    <div className="p-3 bg-sky-50 rounded-2xl border border-sky-100 flex items-center space-x-2 text-sky-800">
                      <Truck className="w-4 h-4 text-sky-600 flex-shrink-0" />
                      <div>
                        <strong>Unit Assigned: </strong>
                        <span>{req.assignedVehicle} {req.assignedDriver ? `(Driver: ${req.assignedDriver})` : ''}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientAmbulance;
