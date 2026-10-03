import React, { useState, useEffect } from 'react';
import {
  Droplet,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Send,
  ShieldAlert,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

export const BloodBank = () => {
  const [inventory, setInventory] = useState([]);
  const [totalUnits, setTotalUnits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Enquiry modal form
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('O+');
  const [formData, setFormData] = useState({
    requesterName: '',
    contactNumber: '',
    email: '',
    unitsNeeded: 1,
    hospitalName: '',
    patientCondition: '',
    urgency: 'standard',
  });
  const [submitting, setSubmitting] = useState(false);
  const [enquiryResponse, setEnquiryResponse] = useState(null);
  const [enquiryError, setEnquiryError] = useState('');

  const fetchBloodInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/blood-inventory');
      if (res.data?.data) {
        setInventory(res.data.data.inventory || []);
        setTotalUnits(res.data.data.totalUnits || 0);
      }
    } catch (err) {
      setError('Failed to fetch blood bank inventory levels.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloodInventory();
  }, []);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setEnquiryError('');

      const res = await api.post('/blood-inventory/enquiries', {
        ...formData,
        bloodGroup: selectedGroup,
        unitsNeeded: Number(formData.unitsNeeded),
      });

      if (res.data?.data) {
        setEnquiryResponse(res.data.data);
      }
    } catch (err) {
      setEnquiryError(
        err.response?.data?.message || 'Failed to submit blood availability enquiry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-rose-600 flex items-center justify-center">
          <Droplet className="w-3.5 h-3.5 mr-1" />
          Central Depository
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Blood Bank & Inventory Reserves
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Transparent, real-time inventory monitoring across all standard ABO/Rh blood groups.
          Submit clinical blood availability enquiries for immediate hospital verification.
        </p>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <Droplet className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{totalUnits} Units</div>
            <div className="text-xs text-slate-500 font-medium">Total Blood Units in Stock</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
            8 / 8
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">Groups Monitored</div>
            <div className="text-xs text-slate-500 font-medium">A, B, AB, O Positive & Negative</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-slate-900">Need Urgent Blood?</div>
            <div className="text-xs text-slate-500">Submit an urgent request form</div>
          </div>
          <button
            onClick={() => {
              setEnquiryOpen(true);
              setEnquiryResponse(null);
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition"
          >
            Submit Enquiry
          </button>
        </div>
      </div>

      {/* Inventory Grid */}
      {loading ? (
        <LoadingSpinner text="Retrieving blood reserves from database..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchBloodInventory} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {inventory.map((item) => {
            const isLow = item.availableUnits <= item.lowStockThreshold;
            const isCritical = item.availableUnits === 0;

            return (
              <div
                key={item._id}
                className={`p-6 rounded-3xl bg-white border transition-all flex flex-col justify-between ${
                  isCritical
                    ? 'border-rose-300 ring-2 ring-rose-100'
                    : isLow
                    ? 'border-amber-300 ring-2 ring-amber-100'
                    : 'border-slate-100 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 font-extrabold text-lg flex items-center justify-center">
                    {item.bloodGroup}
                  </div>
                  {isCritical ? (
                    <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Depleted
                    </span>
                  ) : isLow ? (
                    <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Low Stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Adequate
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-3xl font-black text-slate-900">{item.availableUnits}</div>
                  <div className="text-xs text-slate-500 font-medium">Available Units</div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Threshold: {item.lowStockThreshold} units</span>
                  <button
                    onClick={() => {
                      setSelectedGroup(item.bloodGroup);
                      setEnquiryOpen(true);
                      setEnquiryResponse(null);
                    }}
                    className="font-bold text-rose-600 hover:underline"
                  >
                    Request
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Academic Disclaimer Card */}
      <div className="p-6 bg-slate-100/80 rounded-3xl border border-slate-200 flex items-start space-x-3 text-xs text-slate-600 leading-relaxed">
        <Info className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900 block font-semibold mb-1">
            Important Blood Depository Notice
          </strong>
          This blood inventory module demonstrates real-time stock tracking, audit transaction
          logging, and hospital intake inquiry workflows. It is intended for educational and
          demonstration purposes, and does not perform autonomous biological compatibility or
          transfusion screening.
        </div>
      </div>

      {/* Blood Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 bg-rose-600 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Blood Availability Enquiry</h3>
                <p className="text-xs text-rose-100 mt-0.5">
                  Request unit verification for clinical or surgical needs
                </p>
              </div>
              <button
                onClick={() => setEnquiryOpen(false)}
                className="text-white/80 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {enquiryResponse ? (
                <div className="space-y-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900">Enquiry Successfully Logged</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {enquiryResponse.referenceNotice}
                  </p>
                  <div className="p-4 bg-slate-50 rounded-2xl text-xs text-left space-y-1">
                    <div><strong>Blood Group:</strong> {enquiryResponse.bloodGroup}</div>
                    <div><strong>Units Requested:</strong> {enquiryResponse.unitsRequested}</div>
                    <div><strong>Hospital:</strong> {enquiryResponse.hospitalName}</div>
                    <div><strong>Current Units in Depository:</strong> {enquiryResponse.currentlyInStock}</div>
                    <div><strong>Availability Status:</strong> {enquiryResponse.availabilityStatus}</div>
                  </div>
                  <button
                    onClick={() => setEnquiryOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  {enquiryError && (
                    <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
                      {enquiryError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Blood Group Needed
                      </label>
                      <select
                        value={selectedGroup}
                        onChange={(e) => setSelectedGroup(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Units Required
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={formData.unitsNeeded}
                        onChange={(e) => setFormData({ ...formData, unitsNeeded: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Requester Name
                      </label>
                      <input
                        type="text"
                        placeholder="Dr. / Attendant Name"
                        value={formData.requesterName}
                        onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={formData.contactNumber}
                        onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Hospital / Nursing Home Name
                    </label>
                    <input
                      type="text"
                      placeholder="Receiving hospital name & department"
                      value={formData.hospitalName}
                      onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Urgency Level
                    </label>
                    <select
                      value={formData.urgency}
                      onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                    >
                      <option value="standard">Standard (Next 24 Hours)</option>
                      <option value="urgent">Urgent (Within 4 Hours)</option>
                      <option value="immediate">Immediate / Active Surgical Need</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Patient Condition Summary
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Brief medical diagnosis or indication for transfusion..."
                      value={formData.patientCondition}
                      onChange={(e) => setFormData({ ...formData, patientCondition: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                      required
                    ></textarea>
                  </div>

                  <div className="pt-2 flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodBank;
