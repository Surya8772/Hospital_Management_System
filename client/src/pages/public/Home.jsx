import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  PhoneCall,
  ShieldCheck,
  Award,
  Users,
  Activity,
  ArrowRight,
  HeartPulse,
  Clock,
  Ambulance,
  Droplet,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import DoctorCard from '../../components/common/DoctorCard';
import ServiceCard from '../../components/common/ServiceCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const Home = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({ doctors: 0, services: 0, bloodUnits: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [docsRes, servRes, bloodRes] = await Promise.all([
          api.get('/doctors?limit=4'),
          api.get('/services'),
          api.get('/blood-inventory'),
        ]);

        if (docsRes.data?.data) {
          setFeaturedDoctors(docsRes.data.data.slice(0, 4));
          setStats((prev) => ({ ...prev, doctors: docsRes.data.meta?.total || docsRes.data.data.length }));
        }

        if (servRes.data?.data) {
          setServices(servRes.data.data.slice(0, 6));
          setStats((prev) => ({ ...prev, services: servRes.data.data.length }));
        }

        if (bloodRes.data?.data) {
          setStats((prev) => ({ ...prev, bloodUnits: bloodRes.data.data.totalUnits || 0 }));
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 text-sky-800 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                <span>Next-Generation Healthcare Management</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Compassionate Care,{' '}
                <span className="bg-gradient-to-r from-sky-600 to-teal-500 bg-clip-text text-transparent">
                  Clinical Excellence
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                HealthHeaven integrates advanced digital consultation scheduling, real-time emergency
                ambulance dispatch, automated blood inventory tracking, and dedicated specialist care
                under one seamless platform.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  to="/doctors"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-lg shadow-sky-600/25 transition hover:shadow-xl hover:shadow-sky-600/30"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Book Doctor Consultation
                </Link>

                <Link
                  to="/ambulance"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-2xl text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition"
                >
                  <Ambulance className="w-4 h-4 mr-2 text-rose-600" />
                  Request Ambulance
                </Link>
              </div>

              {/* Trust highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">24/7</div>
                  <div className="text-xs text-slate-500 font-medium">Emergency Care</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">100%</div>
                  <div className="text-xs text-slate-500 font-medium">Verified Doctors</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">Immediate</div>
                  <div className="text-xs text-slate-500 font-medium">Online Scheduling</div>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800"
                    alt="Medical Consultation at HealthHeaven"
                    className="w-full h-[440px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent"></div>

                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-teal-500/90 text-white text-xs font-semibold mb-2">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      Multidisciplinary Hospital
                    </span>
                    <h3 className="text-lg font-bold">HealthHeaven Central Campus</h3>
                    <p className="text-xs text-slate-200">100 HealthHeaven Blvd, Medical City</p>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -left-4 bg-white p-3.5 rounded-2xl shadow-xl border border-slate-100 flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">Live Availability</span>
                    <span className="text-[11px] text-emerald-600 font-semibold">OPD & ER Open</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Emergency Helpline Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-sky-700 via-sky-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-teal-300 flex-shrink-0">
              <PhoneCall className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-bold tracking-wider uppercase text-sky-300">
                Emergency & Rapid Response
              </span>
              <h2 className="text-xl sm:text-2xl font-bold">Need Immediate Medical Assistance?</h2>
              <p className="text-xs sm:text-sm text-sky-100/80">
                Call our direct trauma helpline or submit an instant online ambulance dispatch request.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:+18005550199"
              className="px-5 py-3 rounded-xl bg-white text-slate-900 text-sm font-bold hover:bg-sky-50 transition shadow-sm"
            >
              Call +1 (800) 555-0199
            </a>
            <Link
              to="/ambulance"
              className="px-5 py-3 rounded-xl bg-teal-500 text-white text-sm font-bold hover:bg-teal-600 transition shadow-sm"
            >
              Online Ambulance Request
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Clinical Specializations
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Comprehensive Medical Services
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Equipped with modern laboratories, advanced intensive care, and specialized medical departments.
            </p>
          </div>
          <Link
            to="/services"
            className="mt-4 md:mt-0 text-sm font-semibold text-sky-600 hover:text-sky-800 inline-flex items-center"
          >
            Explore all services
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading medical services..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Featured Doctors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
              Expert Consultants
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Meet Our Specialist Physicians
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-xl">
              Board-certified practitioners with extensive clinical experience across complex healthcare specialties.
            </p>
          </div>
          <Link
            to="/doctors"
            className="mt-4 md:mt-0 text-sm font-semibold text-sky-600 hover:text-sky-800 inline-flex items-center"
          >
            View all doctors
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading doctors directory..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Live Hospital Statistics & Blood Bank Quick Access */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                Hospital Telemetry
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Real-Time Operational Capacity</h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Live platform metrics reflecting verified consultants, specialized clinical units,
                and current blood bank inventory reserves.
              </p>
              <div className="pt-2">
                <Link
                  to="/blood-bank"
                  className="inline-flex items-center text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/60 px-4 py-2 rounded-xl border border-rose-800/60 transition"
                >
                  <Droplet className="w-4 h-4 mr-1.5" />
                  Inspect Blood Bank Inventory
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/60">
                <div className="text-3xl font-extrabold text-sky-400">{stats.doctors}</div>
                <div className="text-xs text-slate-300 font-semibold mt-1">Consultant Doctors</div>
                <div className="text-[11px] text-slate-500 mt-1">Active across OPD</div>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/60">
                <div className="text-3xl font-extrabold text-teal-400">{stats.services}</div>
                <div className="text-xs text-slate-300 font-semibold mt-1">Clinical Services</div>
                <div className="text-[11px] text-slate-500 mt-1">Diagnostic & Surgical</div>
              </div>
              <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700/60 col-span-2 sm:col-span-1">
                <div className="text-3xl font-extrabold text-rose-400">{stats.bloodUnits}</div>
                <div className="text-xs text-slate-300 font-semibold mt-1">Blood Units in Stock</div>
                <div className="text-[11px] text-slate-500 mt-1">Across 8 blood groups</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose HealthHeaven */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Why HealthHeaven
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
            Setting Standards in Healthcare
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Built upon four core pillars: precision diagnosis, swift emergency coordination, verified medical staff, and patient safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Zero Wait Scheduling</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real-time slot reservation eliminates double bookings and guarantees confirmed appointments directly with doctors.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Data Privacy & Security</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Encrypted patient credentials, secure HTTP-only cookies, and strict role-based access protect medical records.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <Ambulance className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Rapid Ambulance Triage</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Instant incident intake connects distress calls with ambulance operators and maintains live dispatch status.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Droplet className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Audited Blood Reserve</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Traceable donation and dispatch audit logs prevent stock anomalies and alert coordinators to low inventory.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Demonstration Testimonials Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-100/80 rounded-3xl p-8 border border-slate-200">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Demonstration Showcase
            </span>
            <h3 className="text-xl font-bold text-slate-900">Patient Experiences & Feedback</h3>
            <p className="text-xs text-slate-500">
              The testimonials below represent demonstration content designed to showcase the platform's review and patient feedback interface.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 space-y-3">
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Booking an appointment with Dr. Reed took less than a minute. The system instantly confirmed my slot and I received timely notification."
              </p>
              <div className="flex items-center space-x-2.5 pt-2 border-t border-slate-100">
                <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-xs">
                  SC
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Sarah C.</div>
                  <div className="text-[10px] text-slate-400">Cardiology Patient</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 space-y-3">
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "The transparent blood bank inventory allowed us to quickly confirm unit availability before surgical coordination. Outstanding system."
              </p>
              <div className="flex items-center space-x-2.5 pt-2 border-t border-slate-100">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-xs">
                  DW
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">David W.</div>
                  <div className="text-[10px] text-slate-400">Surgical Coordinator</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80 space-y-3">
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Dr. Priya Sharma's pediatric consultation schedule was clearly visible. The patient dashboard makes tracking past visits effortless."
              </p>
              <div className="flex items-center space-x-2.5 pt-2 border-t border-slate-100">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-xs">
                  MR
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Michael R.</div>
                  <div className="text-[10px] text-slate-400">Pediatric Care Parent</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
