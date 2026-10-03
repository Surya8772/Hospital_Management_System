import React, { useState, useEffect } from 'react';
import {
  Droplet,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle,
  History,
  FileSpreadsheet,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AdminBloodBank = () => {
  const [inventory, setInventory] = useState([]);
  const [totalUnits, setTotalUnits] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stock Adjustment Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('O+');
  const [actionType, setActionType] = useState('donation'); // 'donation' or 'issued'
  const [units, setUnits] = useState(1);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchBloodData = async () => {
    try {
      setLoading(true);
      const [invRes, transRes] = await Promise.all([
        api.get('/blood-inventory'),
        api.get('/blood-inventory/transactions/history?limit=20'),
      ]);

      if (invRes.data?.data) {
        setInventory(invRes.data.data.inventory || []);
        setTotalUnits(invRes.data.data.totalUnits || 0);
      }

      if (transRes.data?.data) {
        setTransactions(transRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load blood bank data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloodData();
  }, []);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setModalError('');

      const unitsChanged = actionType === 'issued' ? -Math.abs(Number(units)) : Math.abs(Number(units));

      await api.post('/blood-inventory/transactions', {
        bloodGroup: selectedGroup,
        unitsChanged,
        transactionType: actionType,
        reason: reason.trim(),
      });

      setModalOpen(false);
      setReason('');
      fetchBloodData();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update blood stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const openAdjust = (group, type) => {
    setSelectedGroup(group);
    setActionType(type);
    setUnits(1);
    setReason(
      type === 'donation'
        ? 'Voluntary hospital blood drive donation'
        : 'Emergency transfusion dispensation'
    );
    setModalError('');
    setModalOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Blood Bank Depository</h1>
          <p className="text-xs text-slate-500">
            Monitor reserve levels, record verified intake/dispensations, and audit stock transactions
          </p>
        </div>
        <button
          onClick={() => openAdjust('O+', 'donation')}
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Record Stock Transaction
        </button>
      </div>

      {/* Inventory Grid */}
      {loading ? (
        <LoadingSpinner text="Querying blood depository levels..." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {inventory.map((item) => {
            const isLow = item.availableUnits <= item.lowStockThreshold;

            return (
              <div
                key={item._id}
                className={`p-5 rounded-3xl bg-white border flex flex-col justify-between space-y-3 ${
                  isLow ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 font-extrabold text-base flex items-center justify-center">
                    {item.bloodGroup}
                  </div>
                  {isLow ? (
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Low Stock
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Normal
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-3xl font-black text-slate-900">{item.availableUnits}</div>
                  <div className="text-[11px] text-slate-400">Available Units (Min: {item.lowStockThreshold})</div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => openAdjust(item.bloodGroup, 'donation')}
                    className="py-1 px-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3 mr-0.5" /> Add
                  </button>
                  <button
                    onClick={() => openAdjust(item.bloodGroup, 'issued')}
                    disabled={item.availableUnits === 0}
                    className="py-1 px-2 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-40 text-[11px] font-bold flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3 mr-0.5" /> Issue
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Transaction History Audit Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <History className="w-4 h-4 mr-2 text-sky-600" />
              Depository Audit Trail
            </h2>
            <p className="text-xs text-slate-500">Immutable ledger of blood unit changes</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Group</th>
                <th className="py-3 px-4">Change</th>
                <th className="py-3 px-4">Stock Level</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {transactions.map((tr) => (
                <tr key={tr._id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(tr.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-rose-700">{tr.bloodGroup}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-black ${
                        tr.unitsChanged > 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tr.unitsChanged > 0 ? `+${tr.unitsChanged}` : tr.unitsChanged} Units
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {tr.previousUnits} → <strong>{tr.newUnits}</strong>
                  </td>
                  <td className="py-3 px-4 capitalize font-semibold">{tr.transactionType}</td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-600">{tr.reason}</td>
                  <td className="py-3 px-4 text-slate-500">{tr.performedBy?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjustment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {actionType === 'donation' ? 'Add Blood Stock' : 'Dispense / Issue Blood'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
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

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Number of Units</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Transaction Nature</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  <option value="donation">Donation / Inward Intake (+)</option>
                  <option value="issued">Clinical Transfusion Issue (-)</option>
                  <option value="adjustment">Stock Audit Adjustment</option>
                  <option value="disposed">Expired / Disposed (-)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Clinical Justification / Audit Reason
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Record donor drive ID, patient transfusion ID, or audit note..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
                >
                  {submitting ? 'Recording...' : 'Commit Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBloodBank;
