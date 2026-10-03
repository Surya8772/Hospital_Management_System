import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Award,
  Stethoscope,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export const DoctorCard = ({ doctor }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col group">
      {/* Doctor Image & Badges */}
      <div className="relative h-56 bg-slate-100 overflow-hidden">
        <img
          src={doctor.profileImage}
          alt={doctor.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-sky-700 shadow-xs">
            <Stethoscope className="w-3 h-3 mr-1" />
            {doctor.specialization}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="text-xs text-sky-300 font-medium">{doctor.department}</div>
          <h3 className="text-lg font-bold truncate">{doctor.name}</h3>
        </div>
      </div>

      {/* Doctor Info Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Qualifications & Experience */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="truncate font-medium text-slate-700">
              {doctor.qualifications?.join(', ')}
            </span>
            <span className="flex items-center text-teal-600 font-semibold flex-shrink-0">
              <Award className="w-3.5 h-3.5 mr-1" />
              {doctor.experienceYears}+ yrs exp
            </span>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {doctor.biography}
          </p>
        </div>

        {/* Schedule & Consultation Fee */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Consultation Fee</span>
              <span className="text-base font-bold text-slate-900">
                ${doctor.consultationFee}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block font-medium">Working Days</span>
              <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                {doctor.weeklyAvailability?.length || 5} Days / Wk
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              to={`/doctors/${doctor._id}`}
              className="px-3 py-2 text-center text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              View Profile
            </Link>
            <Link
              to={`/doctors/${doctor._id}?book=true`}
              className="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-sm transition"
            >
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              Book Slot
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
