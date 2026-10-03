import React, { useState, useEffect } from 'react';
import { Activity, Plus, Edit2, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'General Medicine',
    description: '',
    icon: 'Activity',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/services?activeOnly=false');
      if (res.data?.data) {
        setServices(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openAdd = () => {
    setEditingService(null);
    setFormData({
      name: '',
      category: 'General Medicine',
      description: '',
      icon: 'Activity',
      isActive: true,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const openEdit = (serv) => {
    setEditingService(serv);
    setFormData({
      name: serv.name,
      category: serv.category,
      description: serv.description,
      icon: serv.icon || 'Activity',
      isActive: serv.isActive,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setModalError('');

      if (editingService) {
        await api.patch(`/services/${editingService._id}`, formData);
      } else {
        await api.post('/services', formData);
      }

      setIsModalOpen(false);
      fetchServices();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (serv) => {
    try {
      await api.delete(`/services/${serv._id}`);
      fetchServices();
    } catch (err) {
      alert('Failed to update service active status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Hospital Clinical Services</h1>
          <p className="text-xs text-slate-500">
            Publish medical departments, surgical units, and patient specialties
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add Service
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading hospital services..." />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No services published"
          description="Click 'Add Service' to create your first clinical department."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((serv) => (
            <div
              key={serv._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full uppercase">
                    {serv.category}
                  </span>
                  <button
                    onClick={() => handleToggleActive(serv)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      serv.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {serv.isActive ? 'Published' : 'Deactivated'}
                  </button>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{serv.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {serv.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => openEdit(serv)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-sky-600 bg-slate-50 hover:bg-slate-100 transition"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingService ? 'Edit Hospital Service' : 'Add Hospital Service'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Service / Unit Name</label>
                <input
                  type="text"
                  placeholder="e.g. Cardiology Care"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Department Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  {[
                    'General Medicine',
                    'Cardiology',
                    'Orthopedics',
                    'Pediatrics',
                    'Neurology',
                    'Emergency Care',
                    'Diagnostic Services',
                    'Other',
                  ].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Clinical Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Comprehensive description of treatments and diagnostic facilities..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingService ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServices;
