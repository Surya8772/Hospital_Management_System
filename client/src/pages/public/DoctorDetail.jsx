import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Award,
  Stethoscope,
  MapPin,
  DollarSign,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

export const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [error, setError] = useState('');

  // Booking states
  const [selectedDate, setSelectedDate] = useState(() => {
    // Default to tomorrow's date
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [availability, setAvailability] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');

  // 1. Fetch Doctor Profile
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoadingDoctor(true);
        const res = await api.get(`/doctors/${id}`);
        if (res.data?.data) {
          setDoctor(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctor profile');
      } finally {
        setLoadingDoctor(false);
      }
    };

    fetchDoctor();
  }, [id]);

  // 2. Fetch Availability Slots whenever doctor or selectedDate changes
  useEffect(() => {
    if (!id || !selectedDate) return;

    const fetchAvailability = async () => {
      try {
        setLoadingSlots(true);
        setSelectedSlot(null);
        setBookingError('');
        const res = await api.get(`/doctors/${id}/availability?date=${selectedDate}`);
        if (res.data?.data) {
          setAvailability(res.data.data);
        }
      } catch (err) {
        setAvailability(null);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchAvailability();
  }, [id, selectedDate]);

  // Handle appointment submission
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    if (!selectedSlot) {
      setBookingError('Please choose an available consultation time slot');
      return;
    }

    if (!reason.trim()) {
      setBookingError('Please provide a brief reason for your consultation visit');
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError('');

      const payload = {
        doctorId: doctor._id,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reason: reason.trim(),
      };

      const res = await api.post('/appointments', payload);
      if (res.data?.data) {
        setBookingSuccess(res.data.data);
      }
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
          'Failed to book appointment. The slot may have just been reserved.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loadingDoctor) {
    return (
      <div className="py-20">
        <LoadingSpinner text="Loading doctor profile and clinic schedule..." />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <ErrorMessage message={error || 'Doctor not found'} />
        <Link
          to="/doctors"
          className="inline-flex items-center text-sm font-semibold text-sky-600 hover:text-sky-800"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Doctors Directory
        </Link>
      </div>
    );
  }

  // Minimum date selectable is today
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Navigation Breadcrumb */}
      <div>
        <Link
          to="/doctors"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-sky-600 transition"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Doctors Directory
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Doctor Profile Details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-6 items-start">
            <img
              src={doctor.profileImage}
              alt={doctor.name}
              className="w-36 h-36 rounded-2xl object-cover object-top shadow-md flex-shrink-0"
            />
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">
                  <Stethoscope className="w-3.5 h-3.5 mr-1" />
                  {doctor.specialization}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
                  <Award className="w-3.5 h-3.5 mr-1" />
                  {doctor.experienceYears} Years Experience
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{doctor.name}</h1>
              <p className="text-xs text-slate-500 font-medium">
                {doctor.qualifications?.join(' • ')}
              </p>

              <div className="pt-2 grid grid-cols-2 gap-3 text-xs text-slate-600 border-t border-slate-100">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-sky-600" />
                  <span>{doctor.roomNumber}, {doctor.department}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>Fee: <strong className="text-slate-900">${doctor.consultationFee}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Biography */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">About {doctor.name}</h2>
            <p className="text-sm text-slate-600 leading-relaxed leading-7">
              {doctor.biography}
            </p>
          </div>

          {/* Weekly Hours Table */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-sky-600" />
              Weekly Consultation Hours
            </h2>
            <div className="divide-y divide-slate-100">
              {doctor.weeklyAvailability?.map((item, index) => (
                <div
                  key={index}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-slate-700">{item.day}</span>
                  {item.isAvailable ? (
                    <span className="font-medium text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md">
                      {item.startTime} - {item.endTime} (30m slots)
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Off Duty</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Booking Card */}
        <div className="lg:col-span-5 sticky top-28">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-sky-600" />
                Schedule Consultation
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select an available date and choose your time slot below.
              </p>
            </div>

            {bookingSuccess ? (
              <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-4 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-emerald-900">
                  Appointment Request Submitted!
                </h3>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Your appointment with <strong>{doctor.name}</strong> for{' '}
                  <strong>{bookingSuccess.date}</strong> at{' '}
                  <strong>{bookingSuccess.startTime}</strong> is pending hospital confirmation.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    to="/patient/appointments"
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 transition"
                  >
                    View in My Appointments
                  </Link>
                  <button
                    onClick={() => {
                      setBookingSuccess(null);
                      setSelectedSlot(null);
                    }}
                    className="text-xs text-emerald-700 hover:underline"
                  >
                    Book another consultation
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                {bookingError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Date Picker */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Select Consultation Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    required
                  />
                </div>

                {/* Slots section */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Available Time Slots
                    </label>
                    {availability?.dayOfWeek && (
                      <span className="text-xs text-sky-600 font-semibold">
                        {availability.dayOfWeek}
                      </span>
                    )}
                  </div>

                  {loadingSlots ? (
                    <div className="py-6">
                      <LoadingSpinner size="sm" text="Querying live doctor availability..." />
                    </div>
                  ) : !availability?.isAvailable ? (
                    <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-500 border border-slate-200">
                      {availability?.message || 'Doctor has no office hours scheduled on this day.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                      {availability.slots?.map((slot, i) => {
                        const isSelected = selectedSlot?.startTime === slot.startTime;
                        return (
                          <button
                            key={i}
                            type="button"
                            disabled={!slot.isAvailable}
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-2 px-2.5 rounded-xl text-xs font-semibold text-center border transition ${
                              isSelected
                                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                                : slot.isBooked
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                                : slot.isPast
                                ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-500 hover:text-sky-600'
                            }`}
                          >
                            {slot.startTime}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Reason for Visit */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Reason for Consultation
                  </label>
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Describe symptoms, health concerns, or follow-up needs..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 placeholder:text-slate-400"
                    required
                  ></textarea>
                </div>

                {/* Consultation Summary */}
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Doctor:</span>
                    <strong className="text-slate-900">{doctor.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Time Slot:</span>
                    <strong className="text-slate-900">
                      {selectedSlot ? `${selectedSlot.startTime} - ${selectedSlot.endTime}` : 'Not selected'}
                    </strong>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5">
                    <span>Consultation Fee:</span>
                    <strong className="text-emerald-700 font-bold">${doctor.consultationFee}</strong>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={bookingLoading || !selectedSlot}
                  className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-sky-600/25 transition"
                >
                  {bookingLoading
                    ? 'Reserving Time Slot...'
                    : isAuthenticated
                    ? 'Confirm & Request Appointment'
                    : 'Sign In to Book Appointment'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;
