import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DoctorCard from '../components/common/DoctorCard';
import ServiceCard from '../components/common/ServiceCard';

describe('HealthHeaven Frontend UI Component Tests', () => {
  it('renders StatusBadge with capitalized label and proper styling', () => {
    render(<StatusBadge status="confirmed" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });

  it('renders EmptyState with title and description', () => {
    render(
      <EmptyState
        title="No Appointments Found"
        description="Please book an appointment to see your records."
      />
    );
    expect(screen.getByText('No Appointments Found')).toBeInTheDocument();
    expect(
      screen.getByText('Please book an appointment to see your records.')
    ).toBeInTheDocument();
  });

  it('renders LoadingSpinner with customized indicator text', () => {
    render(<LoadingSpinner text="Connecting to HealthHeaven database..." />);
    expect(
      screen.getByText('Connecting to HealthHeaven database...')
    ).toBeInTheDocument();
  });

  it('renders DoctorCard with doctor information and booking links', () => {
    const mockDoctor = {
      _id: 'doc123',
      name: 'Dr. Evelyn Reed',
      specialization: 'Cardiology',
      qualifications: ['MBBS', 'MD'],
      experienceYears: 14,
      consultationFee: 120,
      department: 'Cardiovascular Institute',
      biography: 'Experienced cardiologist focused on patient care.',
      profileImage: 'https://example.com/doc.jpg',
      weeklyAvailability: [
        { day: 'Monday', startTime: '09:00', endTime: '17:00' },
      ],
    };

    render(
      <BrowserRouter>
        <DoctorCard doctor={mockDoctor} />
      </BrowserRouter>
    );

    expect(screen.getByText('Dr. Evelyn Reed')).toBeInTheDocument();
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('$120')).toBeInTheDocument();
    expect(screen.getByText('View Profile')).toBeInTheDocument();
    expect(screen.getByText('Book Slot')).toBeInTheDocument();
  });

  it('renders ServiceCard with category and action', () => {
    const mockService = {
      _id: 'serv123',
      name: 'Cardiology Care',
      category: 'Cardiology',
      description: 'Comprehensive cardiovascular care.',
      icon: 'HeartPulse',
    };

    render(
      <BrowserRouter>
        <ServiceCard service={mockService} />
      </BrowserRouter>
    );

    expect(screen.getByText('Cardiology Care')).toBeInTheDocument();
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('Specialist Consultations')).toBeInTheDocument();
  });
});
