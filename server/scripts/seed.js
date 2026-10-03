import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { PatientProfile } from '../models/PatientProfile.js';
import { Doctor } from '../models/Doctor.js';
import { Service } from '../models/Service.js';
import { BloodInventory, BLOOD_GROUPS } from '../models/BloodInventory.js';
import { BloodInventoryTransaction } from '../models/BloodInventoryTransaction.js';
import { Appointment } from '../models/Appointment.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { AmbulanceRequest } from '../models/AmbulanceRequest.js';
import { Notification } from '../models/Notification.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/healthheaven';
    console.log(`[Seed] Connecting to database: ${mongoURI}`);
    await mongoose.connect(mongoURI);

    console.log('[Seed] Cleaning existing data...');
    await User.deleteMany({});
    await PatientProfile.deleteMany({});
    await Doctor.deleteMany({});
    await Service.deleteMany({});
    await BloodInventory.deleteMany({});
    await BloodInventoryTransaction.deleteMany({});
    await Appointment.deleteMany({});
    await ContactMessage.deleteMany({});
    await AmbulanceRequest.deleteMany({});
    await Notification.deleteMany({});

    console.log('[Seed] Creating Administrator...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@healthheaven.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@HealthHeaven2025!';
    const adminName = process.env.ADMIN_NAME || 'HealthHeaven Administrator';

    const adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: process.env.ADMIN_PHONE || '+1 (555) 019-2831',
      accountStatus: 'active',
    });

    console.log(`[Seed] Admin created: ${adminUser.email}`);

    console.log('[Seed] Creating Demo Patient...');
    const patientUser = await User.create({
      name: 'Sarah Connor',
      email: 'patient@healthheaven.com',
      password: 'Patient@HealthHeaven2025!',
      role: 'patient',
      phone: '+1 (555) 234-5678',
      accountStatus: 'active',
    });

    await PatientProfile.create({
      user: patientUser._id,
      dateOfBirth: new Date('1990-05-14'),
      gender: 'female',
      bloodGroup: 'O+',
      address: {
        street: '742 Evergreen Terrace',
        city: 'Metro City',
        state: 'CA',
        postalCode: '90210',
      },
      emergencyContactName: 'John Connor',
      emergencyContactPhone: '+1 (555) 987-6543',
      medicalNotes: 'Seasonal pollen allergies. No known medication allergies.',
      allergies: ['Pollen'],
    });

    console.log(`[Seed] Demo Patient created: ${patientUser.email}`);

    console.log('[Seed] Creating Doctors...');
    const doctorsData = [
      {
        name: 'Dr. Evelyn Reed',
        email: 'evelyn.reed@healthheaven.com',
        phone: '+1 (555) 101-2001',
        specialization: 'Cardiology',
        qualifications: ['MBBS', 'MD - Cardiology', 'FACC'],
        experienceYears: 14,
        consultationFee: 120,
        department: 'Cardiovascular Institute',
        roomNumber: 'Suite 302',
        biography:
          'Senior consultant cardiologist specializing in preventive cardiology, coronary interventions, and comprehensive cardiovascular assessment.',
        profileImage:
          'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
        isFeatured: true,
        weeklyAvailability: [
          { day: 'Monday', startTime: '09:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '13:00', slotDurationMinutes: 30, isAvailable: true },
        ],
      },
      {
        name: 'Dr. Marcus Vance',
        email: 'marcus.vance@healthheaven.com',
        phone: '+1 (555) 101-2002',
        specialization: 'Neurology',
        qualifications: ['MBBS', 'DM - Neurology', 'Ph.D.'],
        experienceYears: 18,
        consultationFee: 150,
        department: 'Neurological Sciences',
        roomNumber: 'Suite 405',
        biography:
          'Specialist in diagnostic neurology, neurodegenerative conditions, migraine management, and complex neurological rehabilitation.',
        profileImage:
          'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
        isFeatured: true,
        weeklyAvailability: [
          { day: 'Monday', startTime: '10:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Wednesday', startTime: '10:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Friday', startTime: '10:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
        ],
      },
      {
        name: 'Dr. Priya Sharma',
        email: 'priya.sharma@healthheaven.com',
        phone: '+1 (555) 101-2003',
        specialization: 'Pediatrics',
        qualifications: ['MBBS', 'MD - Pediatrics', 'DNB'],
        experienceYears: 9,
        consultationFee: 80,
        department: 'Pediatric & Child Health',
        roomNumber: 'Suite 108',
        biography:
          'Compassionate pediatrician focused on neonatal care, childhood developmental milestones, immunization programs, and pediatric wellness.',
        profileImage:
          'https://images.unsplash.com/photo-1594824813580-c114e9f73367?auto=format&fit=crop&q=80&w=400',
        isFeatured: true,
        weeklyAvailability: [
          { day: 'Monday', startTime: '08:30', endTime: '15:30', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Tuesday', startTime: '08:30', endTime: '15:30', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Wednesday', startTime: '08:30', endTime: '15:30', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Thursday', startTime: '08:30', endTime: '15:30', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Saturday', startTime: '09:00', endTime: '13:00', slotDurationMinutes: 30, isAvailable: true },
        ],
      },
      {
        name: 'Dr. Robert Chen',
        email: 'robert.chen@healthheaven.com',
        phone: '+1 (555) 101-2004',
        specialization: 'Orthopedics',
        qualifications: ['MBBS', 'MS - Orthopedic Surgery', 'FRCS'],
        experienceYears: 16,
        consultationFee: 130,
        department: 'Orthopedic & Joint Center',
        roomNumber: 'Suite 210',
        biography:
          'Orthopedic surgeon with extensive clinical focus on joint preservation, sports injury arthroscopy, and minimally invasive fracture care.',
        profileImage:
          'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
        isFeatured: true,
        weeklyAvailability: [
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '16:00', slotDurationMinutes: 30, isAvailable: true },
        ],
      },
      {
        name: 'Dr. Angela Miller',
        email: 'angela.miller@healthheaven.com',
        phone: '+1 (555) 101-2005',
        specialization: 'General Medicine',
        qualifications: ['MBBS', 'MD - Internal Medicine'],
        experienceYears: 11,
        consultationFee: 65,
        department: 'Internal Medicine & Wellness',
        roomNumber: 'Suite 102',
        biography:
          'Primary care physician dedicated to comprehensive preventive health assessments, chronic disease management, and adult primary care.',
        profileImage:
          'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&q=80&w=400',
        isFeatured: false,
        weeklyAvailability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30, isAvailable: true },
        ],
      },
    ];

    const createdDoctors = await Doctor.insertMany(doctorsData);
    console.log(`[Seed] Created ${createdDoctors.length} doctors`);

    console.log('[Seed] Creating Hospital Services...');
    const servicesData = [
      {
        name: 'Cardiology Care',
        slug: 'cardiology-care',
        category: 'Cardiology',
        icon: 'HeartPulse',
        image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600',
        description:
          'Full-range cardiac diagnostics, echocardiograms, stress testing, and expert consultative care for heart health.',
        isActive: true,
      },
      {
        name: 'Emergency & Trauma Care',
        slug: 'emergency-trauma-care',
        category: 'Emergency Care',
        icon: 'Ambulance',
        image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&q=80&w=600',
        description:
          '24/7 dedicated acute emergency resuscitation and medical response unit equipped with modern triage facilities.',
        isActive: true,
      },
      {
        name: 'Neurology & Neurosciences',
        slug: 'neurology-neurosciences',
        category: 'Neurology',
        icon: 'Brain',
        image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=600',
        description:
          'Advanced neuro-diagnostic monitoring, electroencephalograms, and personalized therapies for brain and nerve disorders.',
        isActive: true,
      },
      {
        name: 'Orthopedics & Joint Clinic',
        slug: 'orthopedics-joint-clinic',
        category: 'Orthopedics',
        icon: 'Bone',
        image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
        description:
          'Comprehensive musculoskeletal rehabilitation, arthroscopic interventions, and specialized sports injury treatment.',
        isActive: true,
      },
      {
        name: 'Pediatrics & Neonatal Care',
        slug: 'pediatrics-neonatal-care',
        category: 'Pediatrics',
        icon: 'Baby',
        image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600',
        description:
          'Child-friendly healthcare providing preventive immunizations, routine growth tracking, and acute pediatric care.',
        isActive: true,
      },
      {
        name: 'Diagnostic Laboratory & Imaging',
        slug: 'diagnostic-laboratory-imaging',
        category: 'Diagnostic Services',
        icon: 'Microscope',
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
        description:
          'High-accuracy clinical pathology, biochemistry, digital X-rays, ultrasound imaging, and rapid report turnaround.',
        isActive: true,
      },
    ];

    const createdServices = await Service.insertMany(servicesData);
    console.log(`[Seed] Created ${createdServices.length} services`);

    console.log('[Seed] Initializing Blood Bank Inventory...');
    const bloodStocks = [
      { bloodGroup: 'A+', availableUnits: 14, lowStockThreshold: 5 },
      { bloodGroup: 'A-', availableUnits: 4, lowStockThreshold: 5 }, // Low stock sample
      { bloodGroup: 'B+', availableUnits: 18, lowStockThreshold: 5 },
      { bloodGroup: 'B-', availableUnits: 6, lowStockThreshold: 5 },
      { bloodGroup: 'AB+', availableUnits: 8, lowStockThreshold: 4 },
      { bloodGroup: 'AB-', availableUnits: 2, lowStockThreshold: 4 }, // Low stock sample
      { bloodGroup: 'O+', availableUnits: 25, lowStockThreshold: 6 },
      { bloodGroup: 'O-', availableUnits: 3, lowStockThreshold: 5 }, // Low stock sample
    ];

    for (const stock of bloodStocks) {
      const item = await BloodInventory.create(stock);
      await BloodInventoryTransaction.create({
        bloodGroup: stock.bloodGroup,
        unitsChanged: stock.availableUnits,
        previousUnits: 0,
        newUnits: stock.availableUnits,
        transactionType: 'donation',
        reason: 'Initial community voluntary blood drive donation inventory',
        performedBy: adminUser._id,
      });
    }
    console.log(`[Seed] Initialized ${BLOOD_GROUPS.length} blood groups with audit trails`);

    console.log('[Seed] Creating Sample Appointments...');
    // Create appointments for tomorrow and day after
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    const dayAfterStr = dayAfter.toISOString().split('T')[0];

    const appt1 = await Appointment.create({
      patient: patientUser._id,
      doctor: createdDoctors[0]._id, // Dr. Evelyn Reed
      date: tomorrowStr,
      startTime: '10:00',
      endTime: '10:30',
      reason: 'Routine annual cardiovascular checkup and blood pressure monitoring.',
      status: 'confirmed',
      adminNotes: 'Patient advised to bring past lipid panel reports.',
    });

    const appt2 = await Appointment.create({
      patient: patientUser._id,
      doctor: createdDoctors[2]._id, // Dr. Priya Sharma
      date: dayAfterStr,
      startTime: '11:00',
      endTime: '11:30',
      reason: 'Pediatric developmental assessment consultation.',
      status: 'pending',
    });

    console.log(`[Seed] Created sample appointments for patient`);

    console.log('[Seed] Creating Sample Ambulance Request...');
    await AmbulanceRequest.create({
      patient: patientUser._id,
      requesterName: 'Sarah Connor',
      contactNumber: '+1 (555) 234-5678',
      pickupAddress: '742 Evergreen Terrace, Sector 4, Metro City',
      landmark: 'Next to Springfield Library',
      emergencyDescription: 'Elderly family member experiencing acute dizziness and shortness of breath.',
      status: 'dispatched',
      assignedVehicle: 'Ambulance Unit HH-04',
      assignedDriver: 'David Miller',
      adminNotes: 'Driver dispatched with paramedic unit on duty.',
    });

    console.log('[Seed] Creating Sample Contact Message...');
    await ContactMessage.create({
      name: 'James Wilson',
      email: 'james.wilson@example.com',
      phone: '+1 (555) 443-8822',
      subject: 'Inquiry regarding cardiac rehabilitation package',
      message:
        'Hello HealthHeaven team, I would like to enquire about your post-surgical cardiac wellness and dietary consultation programs.',
      status: 'unread',
    });

    console.log('[Seed] Creating Initial Notifications...');
    await Notification.create([
      {
        recipient: patientUser._id,
        title: 'Appointment Confirmed',
        message: `Your appointment with ${createdDoctors[0].name} on ${tomorrowStr} at 10:00 AM has been confirmed.`,
        type: 'appointment',
        link: '/patient/appointments',
      },
      {
        recipient: patientUser._id,
        title: 'Ambulance Dispatched',
        message: 'Ambulance Unit HH-04 has been dispatched to your pickup address.',
        type: 'ambulance',
        link: '/patient/ambulance',
      },
    ]);

    console.log('----------------------------------------------------');
    console.log('✅ HealthHeaven Database successfully seeded!');
    console.log(`   Admin Login:   ${adminEmail}  /  ${adminPassword}`);
    console.log(`   Patient Login: ${patientUser.email} /  Patient@HealthHeaven2025!`);
    console.log('----------------------------------------------------');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Failed to seed database: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
};

seedDatabase();
