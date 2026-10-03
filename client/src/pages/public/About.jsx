import React from 'react';
import {
  HeartPulse,
  Target,
  Compass,
  Building2,
  Users2,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const About = () => {
  return (
    <div className="space-y-16 pb-20 pt-8">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          About HealthHeaven
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
          Pioneering Advanced Healthcare & Patient Welfare
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
          HealthHeaven Hospital was founded with a foundational commitment to providing ethical,
          accessible, high-standard clinical care powered by modern medical informatics and
          experienced healthcare professionals.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To deliver compassionate, comprehensive, and evidence-based clinical care that improves
              the health and well-being of the communities we serve, ensuring transparent scheduling,
              patient privacy, and dignified treatment for all individuals.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Our Vision</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To be a trusted regional healthcare hub that combines state-of-the-art diagnostic
              modalities with patient-centric digital services, fostering continuous medical learning,
              community emergency preparedness, and clinical safety.
            </p>
          </div>
        </div>
      </section>

      {/* Facilities & Departments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 overflow-hidden relative">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
              Campus Facilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Modern Clinical Infrastructure</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Our campus integrates outpatient consultation suites, emergency triage bays, a certified
              blood bank depository, radiology suites, and digital health records.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
              <h3 className="text-base font-bold text-sky-400">Outpatient Consultation Wings</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Specialized consultation rooms designed for patient comfort, privacy, and thorough diagnostic reviews.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
              <h3 className="text-base font-bold text-teal-400">Emergency & Critical Triage</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Dedicated resuscitation equipment, cardiac monitors, and direct ambulance docking bays.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
              <h3 className="text-base font-bold text-rose-400">Central Blood Depository</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Strict temperature-controlled blood storage supporting 8 major ABO/Rh blood groups.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Medical Care Approach */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Care Philosophy
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            How We Deliver Medical Care
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900">Preventive Assessment</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We emphasize proactive health screenings, early symptom recognition, and lifestyle counseling alongside curative treatments.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900">Interdisciplinary Collaboration</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Complex cases are reviewed collaboratively between cardiologists, neurologists, and general physicians for holistic care.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900">Transparent Communication</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Patients receive thorough explanations of diagnostics, treatment paths, and post-consultation care protocols.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
