import React, { useState, useEffect } from 'react';
import { Users, Search, ShieldAlert, CheckCircle, Ban } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';
import StatusBadge from '../../components/common/StatusBadge';

export const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 15);
      if (searchTerm) params.append('search', searchTerm);

      const res = await api.get(`/patients?${params.toString()}`);
      if (res.data?.data) {
        setPatients(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
        setTotalCount(res.data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [currentPage, searchTerm]);

  const handleToggleStatus = async (patient) => {
    const nextStatus = patient.accountStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/patients/${patient._id}/status`, { status: nextStatus });
      fetchPatients();
    } catch (err) {
      alert('Failed to update patient account status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Registered Patient Records</h1>
          <p className="text-xs text-slate-500">
            Confidential registry of registered patients, demographics, and account controls
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
          Total Patients: <span className="text-sky-600 font-bold">{totalCount}</span>
        </div>
      </div>

      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <SearchInput
          value={searchTerm}
          onChange={(val) => {
            setSearchTerm(val);
            setCurrentPage(1);
          }}
          placeholder="Search by patient name, email, or telephone..."
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Querying patient directory..." />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No patients found"
          description="No registered patient records match your criteria."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-6">Patient</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Demographics</th>
                  <th className="py-3.5 px-4">Emergency Contact</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-6 text-right">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {patients.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-6">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-400">
                        Joined {new Date(p.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>{p.email}</div>
                      <div className="text-[11px] text-slate-400">{p.phone || 'No phone'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md mr-1.5">
                        {p.profile?.bloodGroup || 'Unknown'}
                      </span>
                      <span className="text-[11px] text-slate-500 capitalize">
                        {p.profile?.gender || 'N/A'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">
                        {p.profile?.emergencyContactName || 'None listed'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {p.profile?.emergencyContactPhone || ''}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.accountStatus} />
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                          p.accountStatus === 'active'
                            ? 'text-rose-600 hover:bg-rose-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {p.accountStatus === 'active' ? 'Suspend' : 'Activate'}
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
    </div>
  );
};

export default AdminPatients;
