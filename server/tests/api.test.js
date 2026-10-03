import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import app from '../app.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { BloodInventory } from '../models/BloodInventory.js';

describe('HealthHeaven Hospital Management System - Automated API Test Suite', () => {
  let patientToken = '';
  let patientCookie = '';
  let adminToken = '';
  let adminCookie = '';
  let testDoctorId = '';
  let testPatientId = '';

  const testPatientEmail = `testpatient_${Date.now()}@healthheaven.test`;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@healthheaven.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@HealthHeaven2025!';

  beforeAll(async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/healthheaven';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoURI);
    }

    // Locate seeded doctor
    const doc = await Doctor.findOne({ isActive: true });
    if (doc) {
      testDoctorId = doc._id.toString();
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // 1. Authentication & Registration
  describe('Module 1: Authentication & Authorization', () => {
    it('should register a new patient successfully and return token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Doe',
          email: testPatientEmail,
          password: 'Password123!',
          phone: '+1 (555) 777-8888',
          gender: 'female',
          bloodGroup: 'B+',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(testPatientEmail);
      expect(res.body.data.user.role).toBe('patient');
      expect(res.headers['set-cookie']).toBeDefined();

      patientToken = res.body.token;
      patientCookie = res.headers['set-cookie'][0];
      testPatientId = res.body.data.user._id;
    });

    it('should reject registration with duplicate email (409 Conflict)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Duplicate',
          email: testPatientEmail,
          password: 'Password123!',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should reject registration with weak password (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Invalid Password User',
          email: `invalid_${Date.now()}@test.com`,
          password: '123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should login admin with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: adminEmail,
          password: adminPassword,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('admin');

      adminToken = res.body.token;
      adminCookie = res.headers['set-cookie'][0];
    });

    it('should reject patient from accessing admin dashboard (403 Forbidden)', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard/stats')
        .set('Authorization', `Bearer ${patientToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow admin to access dashboard metrics (200 OK)', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalDoctors).toBeGreaterThanOrEqual(1);
    });
  });

  // 2. Doctor Directory & Availability
  describe('Module 2: Doctor Directory & Availability', () => {
    it('should list active doctors with pagination', async () => {
      const res = await request(app).get('/api/v1/doctors?page=1&limit=5');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.meta.total).toBeDefined();
    });

    it('should calculate availability slots for a doctor on a future date', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);
      const dateStr = futureDate.toISOString().split('T')[0];

      const res = await request(app).get(
        `/api/v1/doctors/${testDoctorId}/availability?date=${dateStr}`
      );

      expect(res.status).toBe(200);
      expect(res.body.data.date).toBe(dateStr);
      expect(Array.isArray(res.body.data.slots)).toBe(true);
    });
  });

  // 3. Appointment Scheduling & Concurrency Prevention
  describe('Module 3: Appointment Booking & Concurrency Prevention', () => {
    it('should reject appointment bookings in the past (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          doctorId: testDoctorId,
          date: '2020-01-01',
          startTime: '10:00',
          endTime: '10:30',
          reason: 'Test past appointment booking',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('past');
    });

    it('should book an appointment and prevent double-booking the same slot (409 Conflict)', async () => {
      // Find a doctor that works on Mondays
      const doctor = await Doctor.findOne({
        'weeklyAvailability.day': 'Monday',
        isActive: true,
      });

      expect(doctor).toBeDefined();

      // Find next Monday date (dynamic future week to guarantee freshness)
      const d = new Date();
      d.setDate(d.getDate() + ((1 + 7 - d.getDay()) % 7 || 7));
      const nextMondayStr = d.toISOString().split('T')[0];

      // Ensure test slot is clean before running booking assertion
      await Appointment.deleteMany({
        doctor: doctor._id,
        date: nextMondayStr,
        startTime: '11:00',
      });

      // First booking: Successful
      const res1 = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({
          doctorId: doctor._id.toString(),
          date: nextMondayStr,
          startTime: '11:00',
          endTime: '11:30',
          reason: 'Initial consultation checkup',
        });

      expect(res1.status).toBe(201);
      expect(res1.body.success).toBe(true);

      // Register a second patient to test race condition / double booking
      const secondPatientEmail = `second_${Date.now()}@healthheaven.test`;
      const reg2 = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Second Patient',
          email: secondPatientEmail,
          password: 'Password123!',
        });

      const secondToken = reg2.body.token;

      // Second booking for the exact same doctor, date, and startTime: MUST BE REJECTED
      const res2 = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${secondToken}`)
        .send({
          doctorId: doctor._id.toString(),
          date: nextMondayStr,
          startTime: '11:00',
          endTime: '11:30',
          reason: 'Conflicting booking attempt',
        });

      expect(res2.status).toBe(409);
      expect(res2.body.success).toBe(false);
      expect(res2.body.message).toContain('reserved');
    });
  });

  // 4. Blood Bank & Negative Stock Prevention
  describe('Module 4: Blood Bank Inventory & Negative Stock Prevention', () => {
    it('should return public blood inventory with 8 groups', async () => {
      const res = await request(app).get('/api/v1/blood-inventory');
      expect(res.status).toBe(200);
      expect(res.body.data.inventory.length).toBe(8);
      expect(res.body.data.totalUnits).toBeGreaterThanOrEqual(1);
    });

    it('should reject stock issue if requested units exceed available stock (Prevent Negative Stock)', async () => {
      const item = await BloodInventory.findOne({ bloodGroup: 'AB-' });
      const currentAvailable = item.availableUnits;
      const excessiveDispense = currentAvailable + 100;

      const res = await request(app)
        .post('/api/v1/blood-inventory/transactions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          bloodGroup: 'AB-',
          unitsChanged: -excessiveDispense, // Attempting to deduct more than exists
          transactionType: 'issued',
          reason: 'Excessive blood draw test',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('available');
    });

    it('should allow valid stock addition with audit log', async () => {
      const res = await request(app)
        .post('/api/v1/blood-inventory/transactions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          bloodGroup: 'O+',
          unitsChanged: 5,
          transactionType: 'donation',
          reason: 'Voluntary mobile blood bank donation camp',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transaction.performedBy).toBeDefined();
    });
  });

  // 5. Ambulance Request & Emergency Service
  describe('Module 5: Emergency Ambulance Service', () => {
    it('should submit an emergency ambulance request with emergency disclaimer', async () => {
      const res = await request(app)
        .post('/api/v1/ambulance-requests')
        .send({
          requesterName: 'Michael Scott',
          contactNumber: '+1 (555) 999-0000',
          pickupAddress: '1725 Slough Avenue, Scranton',
          landmark: 'Dunder Mifflin Office Park',
          emergencyDescription: 'Severe chest discomfort and dizziness',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.notice).toContain('DISPATCH NOTICE');
    });
  });

  // 6. Contact Us & Inquiries
  describe('Module 6: Contact & Inquiries', () => {
    it('should submit contact message successfully', async () => {
      const res = await request(app)
        .post('/api/v1/contact')
        .send({
          name: 'Alice Johnson',
          email: 'alice@example.com',
          phone: '+1 (555) 333-2211',
          subject: 'Health checkup inquiry',
          message: 'Can you provide the pricing details for executive full-body health checkup?',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });
});
