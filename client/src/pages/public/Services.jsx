import React, { useState, useEffect } from 'react';
import { Activity, Filter } from 'lucide-react';
import api from '../../services/api';
import ServiceCard from '../../components/common/ServiceCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const CATEGORIES = [
  'All',
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Pediatrics',
  'Neurology',
  'Emergency Care',
  'Diagnostic Services',
];

export const Services = () => {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const url =
          selectedCategory === 'All'
            ? '/services'
            : `/services?category=${encodeURIComponent(selectedCategory)}`;
        const res = await api.get(url);
        if (res.data?.data) {
          setServices(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load services:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Clinical Departments
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Hospital Medical Services
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Explore specialized departments providing preventive healthcare, advanced surgery,
          diagnostic imaging, and 24/7 acute trauma stabilization.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-sky-600 text-white shadow-sm shadow-sky-600/25'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {loading ? (
        <LoadingSpinner text="Loading hospital services..." />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No services found in this category"
          description="Try selecting a different specialty category or view all medical services."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Services;
