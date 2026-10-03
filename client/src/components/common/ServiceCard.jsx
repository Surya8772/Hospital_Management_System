import React from 'react';
import { Link } from 'react-router-dom';
import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Ambulance,
  Microscope,
  Activity,
  ArrowRight,
} from 'lucide-react';

export const ServiceCard = ({ service }) => {
  const getIcon = (iconName) => {
    switch (iconName) {
      case 'HeartPulse':
        return <HeartPulse className="w-6 h-6 text-sky-600" />;
      case 'Brain':
        return <Brain className="w-6 h-6 text-teal-600" />;
      case 'Bone':
        return <Bone className="w-6 h-6 text-blue-600" />;
      case 'Baby':
        return <Baby className="w-6 h-6 text-amber-600" />;
      case 'Ambulance':
        return <Ambulance className="w-6 h-6 text-rose-600" />;
      case 'Microscope':
        return <Microscope className="w-6 h-6 text-purple-600" />;
      default:
        return <Activity className="w-6 h-6 text-sky-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center group-hover:scale-110 transition-transform">
            {getIcon(service.icon)}
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">
            {service.category}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-sky-600 transition">
          {service.name}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
          {service.description}
        </p>
      </div>

      <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
        <Link
          to={`/doctors?specialization=${encodeURIComponent(service.category)}`}
          className="text-xs font-semibold text-sky-600 hover:text-sky-800 inline-flex items-center group-hover:translate-x-1 transition-transform"
        >
          Specialist Consultations
          <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Link>
      </div>
    </div>
  );
};

export default ServiceCard;
