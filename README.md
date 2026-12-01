# HealthHeaven — Hospital Management System (MERN Stack)

**Live Demo:** [https://hospital-management-system-rust-five.vercel.app/](https://hospital-management-system-rust-five.vercel.app/)  
*(Note: The deployed backend runs on a free-tier instance and may take 15–20 seconds to wake up on the initial request.)*

HealthHeaven is a complete, full-stack, enterprise-grade **Hospital Management System** architected with the **MERN Stack** (MongoDB, Express.js, React.js with Vite & Tailwind CSS, Node.js). Designed for academic BCA projects, portfolio showcases, and technical architecture interviews.

HealthHeaven provides an integrated digital healthcare environment where:
- **Visitors** explore verified clinical departments, search specialist doctors, inspect real-time blood depository reserves, and request emergency transit.
- **Patients** register, securely log in via HTTP-only cookies, book non-conflicting consultation time slots, track real-time booking statuses, manage their health profile, and view ambulance dispatch records.
- **Administrators** control hospital operations via an analytics-driven executive dashboard featuring real MongoDB aggregation charts, doctor credential and availability management, appointment triage, negative-stock-protected blood bank audits, and emergency ambulance coordination.

---

## Table of Contents
1. [Key Features](#key-features)
2. [Technology Stack](#technology-stack)
3. [Architecture & Folder Structure](#architecture--folder-structure)
4. [Concurrency & Slot Conflict Prevention Strategy](#concurrency--slot-conflict-prevention-strategy)
5. [Prerequisites](#prerequisites)
6. [Quick Start & Setup Instructions](#quick-start--setup-instructions)
7. [Environment Variables](#environment-variables)
8. [Database Seeding & Default Credentials](#database-seeding--default-credentials)
9. [Running the Application](#running-the-application)
10. [Automated Test Suite](#automated-test-suite)
11. [REST API Documentation](#rest-api-documentation)
12. [Security & Application Safeguards](#security--application-safeguards)
13. [Academic & Clinical Disclaimer](#academic--clinical-disclaimer)

---

## Key Features

### 1. Public Hospital Portal
- **Interactive Home Page:** Clinical introduction, 24/7 emergency telephone banner, real-time hospital telemetry metrics (active doctors, clinical services, blood units in stock), featured specialist doctors, why choose HealthHeaven, and transparently labeled demonstration testimonials.
- **About Us:** Mission, vision, facilities, clinical care philosophy, and ethical medical standards.
- **Services Directory:** Hospital specialties with category filtering (Cardiology, Neurology, Pediatrics, Orthopedics, Emergency, Diagnostics).
- **Doctor Directory:** Search by physician name or specialty, qualification badges, consultation fees, and profile pages.
- **Interactive Doctor Profile & Availability Calendar:** Dynamic slot calculation based on weekly availability, real-time database query eliminating already-booked or expired past slots, and one-click booking.
- **Public Blood Bank Reserve:** Real-time visibility into 8 ABO/Rh blood groups with low-stock warnings and an immediate clinical blood availability enquiry modal.
- **Emergency Ambulance Request:** Rapid intake form capturing caller name, phone, pickup location, nearest landmark, and medical emergency description.
- **Contact Us:** Verified inquiry form with office hours and location details.

### 2. Authentication & Authorization
- **Role-Based Access Control (RBAC):** Strictly separates `patient` and `admin` privileges.
- **Secure Authentication Cookies:** Tokens signed via JWT and persisted in secure, `httpOnly`, `SameSite=lax` cookies.
- **Self-Service Registration:** Only permits registering as a `patient`; administrator accounts can only be provisioned through environment-backed seed scripts.
- **Password Protection:** Passwords salted and hashed with `bcryptjs` (10 rounds).
- **Password Reset Flow:** Cryptographic token generation with simulated delivery and verification endpoints.
- **Session Restoration:** Frontend automatically validates session via `/api/v1/auth/me` on refresh.

### 3. Patient Dashboard
- **Executive Overview:** Next scheduled consultation countdown, quick booking actions, emergency transit count, and profile preview.
- **Appointment Management:** Tabular and card views filtered by status (`pending`, `confirmed`, `completed`, `cancelled`), reason for visit, hospital notes, and modal-driven cancellation.
- **Ambulance Tracking:** History of requested ambulances with live status badges (`requested` → `acknowledged` → `dispatched` → `completed`), assigned vehicle IDs, and driver names.
- **Personal Profile & Health Info:** Edit legal name, phone, blood group, gender, home address, emergency contacts, medical notes, and secure password updates.
- **In-App Notification Drawer:** Real-time alert notifications for confirmed bookings, administrative decisions, and ambulance dispatches.

### 4. Admin Management Dashboard
- **Database Aggregation Analytics:** Real MongoDB pipelines computing 7-day appointment trends, status distribution donut chart, doctor distribution across clinical specialties, and KPI cards.
- **Appointment Triage:** Approve/confirm eligible requests, reject or cancel with recorded reasons, mark completed, and record internal coordinator notes.
- **Doctor Management:** Full CRUD interface to add doctors, update weekly schedules and working hours, set consultation fees, and toggle active status.
- **Patient Management:** View registered patient registry, search by contact, inspect emergency demographic records, and toggle active/suspended account statuses.
- **Hospital Services Management:** Add, edit, and publish clinical departments and medical specialties.
- **Blood Bank & Audit Trail:** Real-time stock levels, Add/Dispense stock modal preventing negative inventory, and immutable `BloodInventoryTransaction` audit log.
- **Ambulance Dispatch Queue:** Live triage board to assign ambulance vehicles, dispatch paramedic crew, update transit statuses, and record radio log notes.
- **Contact Inquiries Desk:** Filter visitor messages, mark read or resolved, and record internal staff response notes.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS, React Router DOM v6, Axios, Lucide React, Recharts |
| **Backend** | Node.js (v18+ / v22+), Express.js (REST API v1), Mongoose ODM |
| **Database** | MongoDB (Local service or MongoDB Atlas) |
| **Security** | JWT, HTTP-only Cookies, Bcryptjs, Helmet, Express Rate Limit, CORS, Zod validation |
| **Testing** | Vitest v2, Supertest, React Testing Library, JSDOM |

---

## Architecture & Folder Structure

```
Health Heaven/
├── package.json               # Root scripts to orchestrate client & server
├── .gitignore                 # Standard MERN gitignore
├── README.md                  # Complete technical documentation
│
├── server/                    # Express.js REST API Backend
│   ├── config/
│   │   └── db.js              # Mongoose connection & graceful shutdown
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   ├── patientController.js
│   │   ├── appointmentController.js
│   │   ├── serviceController.js
│   │   ├── bloodBankController.js
│   │   ├── ambulanceController.js
│   │   ├── contactController.js
│   │   ├── notificationController.js
│   │   └── adminDashboardController.js
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── PatientProfile.js
│   │   ├── Doctor.js
│   │   ├── Service.js
│   │   ├── Appointment.js
│   │   ├── BloodInventory.js
│   │   ├── BloodInventoryTransaction.js
│   │   ├── AmbulanceRequest.js
│   │   ├── ContactMessage.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── patientRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── bloodBankRoutes.js
│   │   ├── ambulanceRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── adminRoutes.js
│   ├── scripts/
│   │   └── seed.js            # Comprehensive database seeder
│   ├── tests/
│   │   └── api.test.js        # 15 automated integration tests
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   └── jwt.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── doctorValidator.js
│   │   ├── appointmentValidator.js
│   │   ├── patientValidator.js
│   │   ├── serviceValidator.js
│   │   ├── bloodBankValidator.js
│   │   ├── ambulanceValidator.js
│   │   └── contactValidator.js
│   ├── app.js                 # Express application configuration
│   ├── server.js              # Server entry point & listener
│   └── package.json
│
└── client/                    # React + Vite Frontend
    ├── src/
    │   ├── components/
    │   │   ├── common/        # LoadingSpinner, ErrorMessage, EmptyState, StatusBadge, etc.
    │   │   └── layout/        # Navbar, Footer, DashboardSidebar, DashboardHeader
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── NotificationContext.jsx
    │   ├── layouts/
    │   │   ├── PublicLayout.jsx
    │   │   └── DashboardLayout.jsx
    │   ├── pages/
    │   │   ├── public/        # Home, About, Services, Doctors, DoctorDetail, BloodBank, Ambulance, Contact
    │   │   ├── auth/          # Login, Register, ForgotPassword, ResetPassword
    │   │   ├── patient/       # PatientOverview, PatientAppointments, PatientAmbulance, PatientProfile
    │   │   └── admin/         # AdminOverview, AdminAppointments, AdminDoctors, AdminPatients, AdminServices, AdminBloodBank, AdminAmbulance, AdminContact
    │   ├── routes/
    │   │   └── ProtectedRoute.jsx
    │   ├── services/
    │   │   └── api.js         # Axios client with credentials
    │   ├── test/
    │   │   ├── setup.js
    │   │   └── components.test.jsx
    │   ├── App.jsx            # Declarative routes & route guards
    │   ├── index.css          # Tailwind CSS styling
    │   └── main.jsx           # React DOM root
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Concurrency & Slot Conflict Prevention Strategy

Double bookings and conflicting medical schedules are eliminated through a multi-tier database reservation strategy:

1. **Authoritative Server Availability Calculation:**
   - The browser never computes slot availability independently.
   - When a patient selects a date, `/api/v1/doctors/:id/availability?date=YYYY-MM-DD` determines the Day of Week, loads the doctor's weekly working hours, generates discrete 30-minute intervals, and queries all existing appointments where `status ∈ ['pending', 'confirmed']`.
   - Expired slots on current day are marked unavailable.

2. **Atomic Conflict Verification During Booking:**
   - Prior to creating an appointment in MongoDB, the backend executes an atomic check:
     ```javascript
     const conflict = await Appointment.findOne({
       doctor: doctorId,
       date: requestedDate,
       startTime: requestedSlot,
       status: { $in: ['pending', 'confirmed'] }
     });
     ```
   - If a conflict is discovered, an immediate `409 Conflict` response is returned.

3. **Patient Overlap Prevention:**
   - Prevents a patient from scheduling two overlapping appointments across different doctors at the exact same timestamp.

4. **Compound Index Safeguards:**
   - Compound index `{ doctor: 1, date: 1, startTime: 1, status: 1 }` guarantees high-speed queries even under heavy concurrent traffic.

5. **Confirmation Re-Verification:**
   - When an administrator approves a pending booking, the backend re-validates that no conflicting appointment transitioned to `confirmed` in the interim.

---

## Prerequisites

- **Node.js**: v18.0.0 or higher (v20+ / v22+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB community service (port 27017) or a free MongoDB Atlas connection string.

---

## Quick Start & Setup Instructions

### 1. Clone or Open Project
Open the root directory in your terminal or IDE:
```bash
cd "d:\Health Heaven"
```

### 2. Install Dependencies
Install server and client packages:
```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install --legacy-peer-deps
cd ..
```

---

## Environment Variables

### Server Configuration (`server/.env`)
Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/healthheaven
# Or MongoDB Atlas: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/healthheaven

JWT_SECRET=supersecret_healthheaven_jwt_token_key_change_in_production_12345
JWT_EXPIRES_IN=7d
COOKIE_SECRET=healthheaven_secure_cookie_secret_key_87654321
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax

CLIENT_ORIGIN=http://localhost:5173

ADMIN_NAME=HealthHeaven Administrator
ADMIN_EMAIL=admin@healthheaven.com
ADMIN_PASSWORD=Admin@HealthHeaven2025!
ADMIN_PHONE=+1 (800) 555-0199
```

### Client Configuration (`client/.env`)
Create `client/.env` based on `client/.env.example`:
```env
VITE_API_BASE_URL=/api/v1
```

---

## Database Seeding & Default Credentials

Run the database seed script to populate the database with doctors, hospital departments, initial blood bank reserves, sample appointments, ambulance dispatch records, and default test accounts:

```bash
npm run seed
```

### Seeded Credentials for Testing:

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@healthheaven.com` | `Admin@HealthHeaven2025!` | Full Admin Dashboard, Doctor CRUD, Blood Transactions, Triage |
| **Patient** | `patient@healthheaven.com` | `Patient@HealthHeaven2025!` | Patient Portal, Bookings, Ambulance History, Medical Profile |

*(Note: The login page includes convenient **"Fill Admin"** and **"Fill Patient"** buttons for immediate demonstration during project reviews).*

---

## Running the Application

You can start the backend and frontend independently or concurrently:

### Option A: Independent Terminals

**Terminal 1 (Backend API):**
```bash
cd server
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
# Running on http://localhost:5173
```

### Option B: Root Scripts
From the project root:
- `npm run server` — Starts the backend API with nodemon
- `npm run client` — Starts the Vite development server
- `npm run client:build` — Builds the client for production (`client/dist`)

Open **`http://localhost:5173`** in your web browser.

---

## Automated Test Suite

HealthHeaven includes an automated test suite with **20 comprehensive tests** across backend API integration and frontend component unit tests.

### Run All Tests:
```bash
npm run test
```

### Run Server API Tests (15 Tests):
```bash
npm run test:server
```
- Module 1: Patient registration, duplicate email rejection (409), password length validation (400), admin login, unauthorized patient access prevention (403), admin stats access (200).
- Module 2: Doctor directory pagination, dynamic slot calculation.
- Module 3: Past-date appointment rejection (400), concurrency and double-booking slot reservation prevention (409).
- Module 4: Blood bank inventory 8 groups listing, negative stock dispensation prevention (400), valid stock addition with audit log.
- Module 5: Emergency ambulance submission with triage disclaimer.
- Module 6: Visitor contact message validation.

### Run Client Component Tests (5 Tests):
```bash
npm run test:client
```
- StatusBadge semantic color rendering
- EmptyState with custom call-to-actions
- LoadingSpinner indicator and messaging
- DoctorCard credential and fee display
- ServiceCard clinical category rendering

---

## REST API Documentation

All routes use the `/api/v1` prefix.

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register new patient account |
| `POST` | `/api/v1/auth/login` | Public (Rate-limited) | Sign in & set HTTP-only cookie |
| `POST` | `/api/v1/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/v1/auth/me` | Authenticated | Retrieve session profile |
| `POST` | `/api/v1/auth/forgot-password` | Public | Request password recovery link |
| `POST` | `/api/v1/auth/reset-password` | Public | Reset password using token |
| `PATCH` | `/api/v1/auth/update-password` | Authenticated | Change current password |

### Doctors (`/api/v1/doctors`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/doctors` | Public | List doctors with search & filters |
| `GET` | `/api/v1/doctors/:id` | Public | Get single doctor details |
| `GET` | `/api/v1/doctors/:id/availability` | Public | Calculated slots for a date |
| `POST` | `/api/v1/doctors` | Admin Only | Add doctor profile |
| `PATCH` | `/api/v1/doctors/:id` | Admin Only | Update doctor details & schedule |
| `DELETE` | `/api/v1/doctors/:id` | Admin Only | Deactivate doctor profile |

### Appointments (`/api/v1/appointments`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/appointments` | Patient Only | Book consultation slot |
| `GET` | `/api/v1/appointments/my` | Patient Only | Patient's own appointments |
| `GET` | `/api/v1/appointments/:id` | Owner / Admin | View appointment details |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner / Admin | Cancel appointment with reason |
| `GET` | `/api/v1/appointments/admin/all` | Admin Only | View and filter all appointments |
| `PATCH` | `/api/v1/appointments/admin/:id/status` | Admin Only | Approve, reject, or complete |

### Blood Bank (`/api/v1/blood-inventory`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/blood-inventory` | Public | View 8 groups with stock status |
| `GET` | `/api/v1/blood-inventory/:group` | Public | View specific blood group |
| `POST` | `/api/v1/blood-inventory/enquiries` | Public | Submit urgent clinical enquiry |
| `POST` | `/api/v1/blood-inventory/transactions` | Admin Only | Record donation / dispensation |
| `GET` | `/api/v1/blood-inventory/transactions/history` | Admin Only | Audit trail of all stock modifications |

### Ambulance (`/api/v1/ambulance-requests`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/ambulance-requests` | Public / Patient | Submit emergency transit call |
| `GET` | `/api/v1/ambulance-requests/my` | Patient Only | Patient's ambulance history |
| `GET` | `/api/v1/ambulance-requests/admin/queue` | Admin Only | Dispatch board queue |
| `PATCH` | `/api/v1/ambulance-requests/admin/:id/status` | Admin Only | Assign vehicle/crew & update status |

### Hospital Services (`/api/v1/services`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/services` | Public | List medical departments |
| `POST` | `/api/v1/services` | Admin Only | Create service |
| `PATCH` | `/api/v1/services/:id` | Admin Only | Update service |
| `DELETE` | `/api/v1/services/:id` | Admin Only | Toggle active status |

### Administrative Analytics (`/api/v1/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/admin/dashboard/stats` | Admin Only | Real-time KPI counts |
| `GET` | `/api/v1/admin/dashboard/appointments` | Admin Only | 7-day trend & status distribution |
| `GET` | `/api/v1/admin/dashboard/doctor-distribution` | Admin Only | Doctors count by specialty |

---

## Security & Application Safeguards

- **HTTP-Only Cookies:** Auth JWT tokens stored in browser cookies with `httpOnly: true` to defend against XSS attacks.
- **Helmet Security Headers:** Protections against clickjacking, MIME-type sniffing, and cross-site scripting.
- **CORS Configuration:** Explicit origin verification restricting external origins.
- **Input Sanitization & Zod Schemas:** Every request body is validated strictly against Zod schemas before database queries.
- **Negative Stock Prevention:** The blood bank controller prohibits any stock transaction that would reduce available units below 0.
- **Rate Limiting:** Protects `/api/v1/auth/login` and `/api/v1/auth/forgot-password` against brute-force credential stuffing.
- **Error Minimization:** Stack traces and internal DB schemas are suppressed in production.

---

## Academic & Clinical Disclaimer

> **IMPORTANT NOTICE:** HealthHeaven is an academic software demonstration project built for portfolio evaluation and technical assessment. It is **not** a certified clinical diagnosis or medical dispatch system. In a genuine medical emergency, do not wait for an online form response; immediately dial your regional emergency hotline (e.g., 911 / 112).
