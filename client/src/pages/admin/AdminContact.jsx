import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, Clock, AlertCircle, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export const AdminContact = () => {
  const [messages, setMessages] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Response modal
  const [activeMsg, setActiveMsg] = useState(null);
  const [statusVal, setStatusVal] = useState('read');
  const [responseNotes, setResponseNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 15);
      if (selectedStatus !== 'all') {
        params.append('status', selectedStatus);
      }

      const res = await api.get(`/contact/admin/messages?${params.toString()}`);
      if (res.data?.data) {
        setMessages(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load contact messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [selectedStatus, currentPage]);

  const openRespond = (msg) => {
    setActiveMsg(msg);
    setStatusVal(msg.status === 'unread' ? 'read' : msg.status);
    setResponseNotes(msg.adminResponse || '');
  };

  const handleResponseSubmit = async (e) => {
    e.preventDefault();
    if (!activeMsg) return;

    try {
      setSaving(true);
      await api.patch(`/contact/admin/messages/${activeMsg._id}/status`, {
        status: statusVal,
        adminResponse: responseNotes,
      });

      setActiveMsg(null);
      fetchMessages();
    } catch (err) {
      alert('Failed to update inquiry status');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Visitor & Patient Inquiries</h1>
        <p className="text-xs text-slate-500">
          Review visitor contact messages, health package queries, and track staff follow-up
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {['all', 'unread', 'read', 'in-progress', 'resolved'].map((tab) => (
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

      {/* Messages List */}
      {loading ? (
        <LoadingSpinner text="Loading messages..." />
      ) : messages.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No messages found"
          description="There are currently no visitor messages under this filter."
        />
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center space-x-3">
                  <h3 className="text-sm font-bold text-slate-900">{msg.name}</h3>
                  <StatusBadge status={msg.status} />
                  <span className="text-[11px] text-slate-400">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="text-xs text-slate-500 flex flex-wrap gap-4">
                  <span>Email: <strong className="text-slate-700">{msg.email}</strong></span>
                  {msg.phone && <span>Phone: <strong className="text-slate-700">{msg.phone}</strong></span>}
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                  <strong className="text-slate-900 block font-semibold mb-1">
                    Subject: {msg.subject}
                  </strong>
                  <p className="text-slate-600 leading-relaxed">{msg.message}</p>
                </div>

                {msg.adminResponse && (
                  <p className="text-[11px] text-teal-800 bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-100">
                    <strong>Internal Response Note:</strong> {msg.adminResponse}
                  </p>
                )}
              </div>

              <div className="flex-shrink-0">
                <button
                  onClick={() => openRespond(msg)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                >
                  Manage Status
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

      {/* Response Modal */}
      {activeMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Update Inquiry Status ({activeMsg.name})
              </h3>
              <button
                onClick={() => setActiveMsg(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResponseSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Follow-up Status</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold capitalize"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read / Reviewed</option>
                  <option value="in-progress">In-Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Internal Hospital Staff Notes
                </label>
                <textarea
                  rows={3}
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                  placeholder="Record call summary, email sent date, or coordinator reply..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveMsg(null)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Update Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContact;
