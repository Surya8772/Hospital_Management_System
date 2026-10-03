import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Stethoscope, Filter, Search } from 'lucide-react';
import api from '../../services/api';
import DoctorCard from '../../components/common/DoctorCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
];

export const Doctors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSpec = searchParams.get('specialization') || 'All';

  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpec, setSelectedSpec] = useState(initialSpec);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('page', currentPage);
        params.append('limit', 8);

        if (searchTerm) params.append('search', searchTerm);
        if (selectedSpec && selectedSpec !== 'All') params.append('specialization', selectedSpec);

        const res = await api.get(`/doctors?${params.toString()}`);
        if (res.data?.data) {
          setDoctors(res.data.data);
          setTotalPages(res.data.meta?.totalPages || 1);
          setTotalRecords(res.data.meta?.total || 0);
        }
      } catch (err) {
        console.error('Failed to load doctors:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [searchTerm, selectedSpec, currentPage]);

  const handleSpecSelect = (spec) => {
    setSelectedSpec(spec);
    setCurrentPage(1);
    if (spec === 'All') {
      searchParams.delete('specialization');
    } else {
      searchParams.set('specialization', spec);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Medical Directory
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Find a Consultant Physician
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Book appointments with qualified doctors, review credentials, check weekly consultation
          slots, and receive continuous medical attention.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <SearchInput
          value={searchTerm}
          onChange={(val) => {
            setSearchTerm(val);
            setCurrentPage(1);
          }}
          placeholder="Search by doctor name or specialty..."
        />

        {/* Specialization Filter Pills */}
        <div className="flex items-center flex-wrap gap-1.5 overflow-x-auto w-full md:w-auto">
          {SPECIALIZATIONS.map((spec) => (
            <button
              key={spec}
              onClick={() => handleSpecSelect(spec)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex-shrink-0 ${
                selectedSpec === spec
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Total count badge */}
      <div className="text-xs font-medium text-slate-500">
        Showing <span className="font-bold text-slate-900">{doctors.length}</span> of{' '}
        <span className="font-bold text-slate-900">{totalRecords}</span> active doctors
      </div>

      {/* Doctors Grid */}
      {loading ? (
        <LoadingSpinner text="Searching doctors directory..." />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors match your criteria"
          description="Try broadening your search term or selecting 'All' specialties."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </>
      )}
    </div>
  );
};

export default Doctors;
