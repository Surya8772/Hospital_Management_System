import React from 'react';
import { Link } from 'react-router-dom';
import {
  HeartPulse,
  MapPin,
  Phone,
  Mail,
  Clock,
  Shield,
  Ambulance,
  Droplet,
  ExternalLink,
} from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1: Brand & Overview */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">
                Health<span className="text-sky-400">Heaven</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Providing holistic, patient-centered medical excellence with cutting-edge diagnostics,
              world-class consultants, 24/7 trauma response, and compassionate care.
            </p>
            <div className="pt-2 flex items-center space-x-3 text-xs text-sky-400">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-sky-950/80 border border-sky-800/60">
                <Shield className="w-3.5 h-3.5 mr-1" />
                Verified Hospital Management Platform
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Hospital
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition">About Us</Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-white transition">Find a Doctor</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition">Medical Services</Link>
              </li>
              <li>
                <Link to="/blood-bank" className="hover:text-white transition flex items-center">
                  <Droplet className="w-3.5 h-3.5 mr-1.5 text-rose-400" />
                  Blood Bank
                </Link>
              </li>
              <li>
                <Link to="/ambulance" className="hover:text-white transition flex items-center">
                  <Ambulance className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                  Ambulance Dispatch
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">Contact & Help</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Departments */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Specialties
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Cardiovascular Institute</li>
              <li>Neurology & Neurosciences</li>
              <li>Pediatrics & Neonatal Care</li>
              <li>Orthopedic & Joint Clinic</li>
              <li>Internal Medicine</li>
              <li>Diagnostic Radiology & Lab</li>
            </ul>
          </div>

          {/* Col 4: Contact info */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Emergency & Desk
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4 h-4 text-sky-400 mt-1 flex-shrink-0" />
                <span>100 HealthHeaven Blvd, Medical City, CA 90210</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-slate-200 font-semibold">+1 (800) 555-0199</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>care@healthheaven.com</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Clock className="w-4 h-4 text-teal-400 flex-shrink-0" />
                <span>OPD: 8:00 AM - 8:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} HealthHeaven Hospital Management System. All rights reserved.</p>
          <div className="bg-slate-800/80 px-4 py-2 rounded-xl text-slate-400 max-w-xl text-center md:text-right border border-slate-700/50">
            <span className="font-semibold text-sky-300">Academic Project Disclaimer:</span> HealthHeaven is a full-stack educational demonstration system. In any actual life-threatening medical emergency, immediately contact your regional emergency phone service (e.g. 911 / 112).
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
