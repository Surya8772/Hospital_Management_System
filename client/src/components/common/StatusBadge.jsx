import React from 'react';

export const StatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase();

  const statusStyles = {
    // Appointments & General
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    rejected: 'bg-slate-100 text-slate-700 border-slate-200',

    // Ambulance
    requested: 'bg-amber-50 text-amber-700 border-amber-200',
    acknowledged: 'bg-blue-50 text-blue-700 border-blue-200',
    dispatched: 'bg-purple-50 text-purple-700 border-purple-200',

    // Contact
    unread: 'bg-rose-50 text-rose-700 border-rose-200',
    read: 'bg-slate-100 text-slate-700 border-slate-200',
    'in-progress': 'bg-blue-50 text-blue-700 border-blue-200',
    resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',

    // Account
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    inactive: 'bg-slate-100 text-slate-600 border-slate-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const style = statusStyles[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70"></span>
      {label}
    </span>
  );
};

export default StatusBadge;
