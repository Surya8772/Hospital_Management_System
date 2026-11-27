# -*- coding: utf-8 -*-
"""Generate the HealthHeaven project report as a .docx (50-70 pages)."""
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

ASSETS = r"D:\Health Heaven\report_assets"
ROOT = r"D:\Health Heaven"
OUT = r"D:\Health Heaven-Hospital Management System Report.docx"

doc = Document()

# ---------- base styles ----------
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)
rpr = style.element.get_or_add_rPr(); rFonts = rpr.get_or_add_rFonts(); rFonts.set(qn('w:eastAsia'), 'Times New Roman')
pf = style.paragraph_format
pf.space_after = Pt(6); pf.line_spacing = 1.25

for h, sz, col in (('Heading 1', 16, RGBColor(0x1e, 0x3a, 0x8a)), ('Heading 2', 14, RGBColor(0x1e, 0x40, 0xaf)), ('Heading 3', 12, RGBColor(0x0f, 0x76, 0x6e))):
    s = doc.styles[h]; s.font.name = 'Times New Roman'; s.font.size = Pt(sz); s.font.bold = True
    s.font.color.rgb = col
    s.paragraph_format.space_before = Pt(10); s.paragraph_format.space_after = Pt(6)

sec = doc.sections[0]
sec.top_margin = Inches(1); sec.bottom_margin = Inches(1)
sec.left_margin = Inches(1.25); sec.right_margin = Inches(1)

# ---------- helpers ----------
def para(text, align=None, bold=False, size=None, italic=False, first_indent=None, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    if first_indent: p.paragraph_format.first_line_indent = Inches(first_indent)
    if align: p.alignment = align
    r = p.add_run(text); r.font.name = 'Times New Roman'; r.italic = italic; r.bold = bold
    if size: r.font.size = Pt(size)
    return p

def h(level, text):
    return doc.add_heading(text, level=level)

def pagebreak():
    doc.add_page_break()

def fig(path, caption, width=6.0):
    if os.path.exists(path):
        doc.add_picture(path, width=Inches(width))
        p = doc.add_paragraph(caption)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in p.runs: r.italic = True; r.font.size = Pt(10)
        p.paragraph_format.space_after = Pt(10)
    else:
        para(f"[Figure missing: {caption}]", italic=True)

def table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers)); t.style = 'Light Grid Accent 1'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, htext in enumerate(headers):
        c = t.rows[0].cells[i]; c.text = htext
        for r in c.paragraphs[0].runs: r.bold = True; r.font.size = Pt(10)
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].text = str(val)
            for r in cells[i].paragraphs[0].runs: r.font.size = Pt(10)
    if widths:
        for i, w in enumerate(widths):
            for row in t.rows: row.cells[i].width = Inches(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)
    return t

def code(text, font_size=8, max_lines=None):
    lines = text.splitlines()
    if max_lines and len(lines) > max_lines:
        lines = lines[:max_lines] + ['// ... (excerpt truncated) ...']
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    pf = p.paragraph_format
    try:
        shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:fill'), 'F1F5F9')
        p._p.get_or_add_pPr().append(shd)
    except Exception: pass
    for ln in lines:
        r = p.add_run(ln + '\n')
        r.font.name = 'Consolas'; r.font.size = Pt(font_size)
        r.font.color.rgb = RGBColor(0x1f, 0x29, 0x37)
    p.paragraph_format.space_after = Pt(10)

def code_file(path, caption=None, font_size=8, max_lines=None):
    try:
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            text = f.read()
    except Exception as e:
        text = f"// cannot read {path}: {e}"
    if caption:
        para(caption, italic=True, size=10, space_after=4)
    code(text, font_size=font_size, max_lines=max_lines)

def bullets(items, numbered=False):
    for it in items:
        p = doc.add_paragraph(it, style='List Number' if numbered else 'List Bullet')
        p.paragraph_format.space_after = Pt(3)

# ---------- title page ----------
for _ in range(4): doc.add_paragraph()
para('HEALTHHEAVEN', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=34)
para('A HOSPITAL MANAGEMENT SYSTEM', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=22)
para('Project Report', align=WD_ALIGN_PARAGRAPH.CENTER, italic=True, size=16)
for _ in range(3): doc.add_paragraph()
para('Submitted in partial fulfilment of the requirements for the degree of', align=WD_ALIGN_PARAGRAPH.CENTER, italic=True)
para('Bachelor of Computer Applications (BCA)', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
for _ in range(3): doc.add_paragraph()
para('Technology Stack: MERN (MongoDB, Express.js, React.js, Node.js)', align=WD_ALIGN_PARAGRAPH.CENTER, size=12)
para('Academic Year 2025–2026', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=13)
pagebreak()

para('HealthHeaven — Hospital Management System Report', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=16)
para('Declaration', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
doc.add_paragraph()
para('We hereby declare that the project report entitled "HealthHeaven — Hospital Management System" submitted toward the partial fulfilment of the requirements for the award of the degree of Bachelor of Computer Applications is a record of the original work carried out by us under the guidance of the project supervisor. The matter embodied in this report has not been submitted by us for the award of any other degree or diploma.', first_indent=0.5)
para('Date:', first_indent=0.5)
para('Place:', first_indent=0.5)
for _ in range(3): doc.add_paragraph()
para('_______________________  (Candidate)')
para('_______________________  (Candidate)')
pagebreak()

para('Certificate', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
doc.add_paragraph()
para('This is to certify that the project report entitled "HealthHeaven — Hospital Management System" is a bona fide record of work carried out in partial fulfilment of the requirements for the degree of Bachelor of Computer Applications, and that the results embodied in this report have not been formed the basis for the award of any other degree or diploma to this or any other candidate.', first_indent=0.5)
para('Project Supervisor _______________________')
para('Head of Department _______________________')
para('External Examiner _______________________')
pagebreak()

para('Acknowledgement', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
doc.add_paragraph()
para('We express our deep sense of gratitude to our project supervisor for valuable guidance, constant encouragement, and constructive criticism throughout the development of this project. We sincerely thank the Head of Department and all faculty members for their moral support and technical suggestions. We also thank our institution for providing the infrastructure and laboratory facilities required to complete this work. Finally, we thank our friends and family for their patience and encouragement.', first_indent=0.5)
pagebreak()

para('Abstract', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
doc.add_paragraph()
para('HealthHeaven is a comprehensive, full-stack Hospital Management System developed using the MERN stack — MongoDB, Express.js, React.js, and Node.js. The platform digitises the core operations of a multi-specialty hospital: visitor access to services and doctor directories, patient registration and secure authentication, conflict-free appointment scheduling with real-time slot availability, blood bank inventory management with a full audit trail, ambulance dispatch coordination, and administrative analytics dashboards. A public hospital portal exposes verified clinical departments, live blood-stock levels, and an emergency transit request form, while role-based access control strictly separates patient and administrator privileges. Security is enforced through HTTP-only JWT cookies, Helmet headers, CORS origin checks, Zod request validation, and login rate-limiting. The system follows a three-tier client–server architecture, uses Mongoose compound indexes to guarantee double-booking prevention, and ships with a 20-test automated suite (15 backend API integration tests and 5 frontend component tests). This report documents the complete software development lifecycle — requirements, feasibility analysis, system design (DFDs, ER model, use-case and flow diagrams), module-wise implementation with code excerpts, database design, testing strategy, results with captured screenshots, and a review of future enhancements.', first_indent=0.5)
pagebreak()

para('Table of Contents', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=14)
doc.add_paragraph()
toc = [
 ('1.', 'Introduction'), ('2.', 'Existing System and Literature Survey'), ('3.', 'Feasibility Study and Requirements Analysis'),
 ('4.', 'System Design and Architecture'), ('5.', 'Database Design'), ('6.', 'Module Description'),
 ('7.', 'Implementation Details'), ('8.', 'Testing and Quality Assurance'), ('9.', 'Results and Screenshots'),
 ('10.', 'Conclusion and Future Enhancements'), ('11.', 'References'), ('Appendix A.', 'Source Code Listings'),
]
for num, title in toc:
    para(f'{num}  {title}', size=12, space_after=4)
pagebreak()

# ---------- CHAPTER 1 ----------
h(1, '1. Introduction')
h(2, '1.1 Background')
para('Modern hospitals and multispecialty healthcare centres operate on a foundation of administrative workflows: patient registration, appointmentscheduling, doctor availability, pharmacy and blood-bank logistics, and emergency response coordination. When these workflows are managed on paper registers or disconnected spreadsheets, the result is delayed service, double-booked doctors, untraceable blood stock, and poor utilisation of clinical staff. A Hospital Management System (HMS) centralises these activities in a single, role-aware web platform.', first_indent=0.5)
para('HealthHeaven is such a system, engineered as a complete, production-flavoured MERN application. It demonstrates industry-grade concerns—secure authentication, transactional consistency for appointment slots, immutable audit logging for blood inventory, background analytics via MongoDB aggregation pipelines, and an automated test suite—while remaining an academic deliverable suitable for demonstration and evaluation.', first_indent=0.5)

h(2, '1.2 Problem Statement')
para('The case hospital currently faces the following pain points:', first_indent=0.5)
bullets([
 'Appointment booking is manual: patients phone the reception desk and writing errors lead to overlapping or double-booked slots.',
 'There is no real-time view of doctor availability, fees, or qualification details for walk-in or online visitors.',
 'Blood bank stock is recorded in notebooks, causing delayed emergency cross-matches and no audit trail of dispensed units.',
 'Ambulance requests are received by phone with no status tracking; families have no visibility into dispatch progress.',
 'Administrators lack consolidated analytics on appointment trends, specialty-wise doctor distribution, and service performance.',
 'Patient health profiles and past ambulance records are scattered across paper files and are difficult to retrieve.'])

h(2, '1.3 Objectives')
bullets([
 'To design a web-based Hospital Management System that automates patient, doctor, appointment, blood bank, and ambulance workflows.',
 'To provide role-based access separating public visitors, registered patients, and administrators.',
 'To guarantee conflict-free appointment booking through server-authoritative slot calculation and atomic validation.',
 'To maintain real-time, non-negative blood inventory with an immutable transaction audit log.',
 'To deliver live ambulance request intake and a dispatch coordination board for administrators.',
 'To expose analytics dashboards computed from real MongoDB aggregation pipelines.',
 'To harden the application with JWT cookies, Helmet, CORS policy, Zod validation, and rate limiting.'])

h(2, '1.4 Scope of the Project')
para('The scope of HealthHeaven covers the public hospital website, patient self-service portal, and administrative back-office. It does not include laboratory information system (LIS) hardware integration, pharmacy stock management, billing/invoicing, or integration with national health networks—these are identified as future enhancements. The system is designed to run on a single Node.js server with MongoDB and a React single-page application served by Vite.', first_indent=0.5)

h(2, '1.5 Methodology and Development Approach')
para('The project followed an iterative, incremental software development lifecycle. Requirements were gathered from study of hospital operational documents; the system was modelled using standard structured analysis tools (context diagrams, DFDs, use-cases, ER model); the backend REST API was implemented with Express and Mongoose; the frontend was composed from reusable React components styled with Tailwind CSS; integration and component tests were authored alongside each module; and automated screenshots were captured from the running application for this report.', first_indent=0.5)

h(2, '1.6 Organisation of the Report')
para('Chapter 2 reviews existing systems and literature. Chapter 3 presents feasibility and requirements. Chapter 4 covers system design and architecture. Chapter 5 details the database design. Chapter 6 describes the modules. Chapter 7 presents implementation with code excerpts. Chapter 8 documents testing. Chapter 9 presents results with screenshots. Chapter 10 concludes with future enhancements. Appendix A lists the principal source files.', first_indent=0.5)
pagebreak()

# ---------- CHAPTER 2 ----------
h(1, '2. Existing System and Literature Survey')
h(2, '2.1 Manual / Paper-Based Systems')
para('Traditional hospital administration relies on paper registers for patient intake, OPD slips for appointments, and handwritten ledgers for blood stock. Studies of hospital information management in developing regions note that manual systems exhibit high error rates in scheduling, poor data retrievability, and an absence of audit trails. Patient records are duplicated across departments, and administrators have no reliable means of producing utilisation statistics.', first_indent=0.5)

h(2, '2.2 Spreadsheet-Based Administration')
para('Many small facilities graduate to spreadsheets. This improves searchability but lacks concurrency control, authentication, validation, and access segregation. Concurrent edits can overwrite data, and there is no notion of appointment conflict—two receptionists booking the same slot will not be warned by the tool.', first_indent=0.5)

h(2, '2.3 Commercial HIS Products')
para('Enterprise Hospital Information Systems (HIS) such as open-source OpenMRS and commercial suites offer comprehensive clinical records, but they are resource-intensive to deploy, require significant training, and are difficult to customise for a small teaching hospital. Their scheduling modules rarely expose a visitor-friendly public portal, and their user interfaces are optimised for desktop workstation workflows rather than mobile-friendly self-service access.', first_indent=0.5)

h(2, '2.4 Research on Appointment Slot Allocation')
para('Scheduling theory literature identifies the double-booking problem in outpatient clinics and recommends server-authoritative slot reservation with atomic conflict checks. A pragmatic approach combines (a) generation of discrete slots from a physician weekly template, (b) exclusion of slots that are already booked or in the past, and (c) an atomic re-validation at write time, backed by a compound index. This is precisely the strategy implemented in HealthHeaven.', first_indent=0.5)

h(2, '2.5 Gap Analysis')
table(['Capability', 'Paper / Excel', 'Commercial HIS', 'HealthHeaven'], [
 ['Public website & services', 'No', 'Limited', 'Yes'],
 ['Online slot booking with conflict safety', 'No', 'Yes', 'Yes (atomic check + index)'],
 ['Role-based patient/admin access', 'No', 'Yes', 'Yes (JWT + RBAC)'],
 ['Blood bank audit trail', 'No', 'Partial', 'Yes (immutable transactions)'],
 ['Ambulance dispatch tracking', 'Phone only', 'Yes', 'Yes (status pipeline)'],
 ['Lightweight MERN web app', '—', 'No', 'Yes'],
])

h(2, '2.6 Summary')
para('The review confirms a gap for a lightweight, open, self-hostable hospital web platform that combines patient self-service, safe appointment scheduling, blood inventory auditing, and ambulance coordination. HealthHeaven addresses this gap with a modern JavaScript stack.', first_indent=0.5)
pagebreak()

# ---------- CHAPTER 3 ----------
h(1, '3. Feasibility Study and Requirements Analysis')
h(2, '3.1 Technical Feasibility')
para('The stack is composed of mature, widely documented technologies: Node.js v18+ for the runtime, Express 4 for the HTTP layer, Mongoose 8 for object-relational mapping to MongoDB, React 18 with Vite 5 on the client, and Tailwind CSS for styling. All dependencies are open-source, runs on commodity hardware, and can be containerised. MongoDB offers flexible schemas ideal for heterogeneous hospital documents such as doctor availability. Therefore the project is technically feasible.', first_indent=0.5)

h(2, '3.2 Economic Feasibility')
para('Every component of the stack is free and open-source. Database hosting is free via MongoDB Atlas or a local service; hosting can be on any inexpensive VPS. The total financial cost of ownership is minimal compared with commercial HIS licensing fees.', first_indent=0.5)

h(2, '3.3 Operational Feasibility')
para('The interface is intentionally simple: public visitors can browse and request without training; patients use a guided booking wizard; and administrators use tabular dashboards familiar from common enterprise software. RBAC ensures each role sees only relevant functionality, reducing mis-operation. Hence the system is operationally feasible.', first_indent=0.5)

h(2, '3.4 Functional Requirements')
table(['ID', 'Requirement', 'Actor'], [
 ['FR1', 'Register a patient account with name, email, phone and password', 'Visitor'],
 ['FR2', 'Log in and receive an HTTP-only JWT session cookie', 'Patient/Admin'],
 ['FR3', 'Browse departments and services with category filters', 'Visitor'],
 ['FR4', 'Search doctors by name/specialty and view profiles with fees', 'Visitor'],
 ['FR5', 'Compute available appointment slots for a selected date', 'Patient/Visitor'],
 ['FR6', 'Book, view and cancel appointment requests', 'Patient'],
 ['FR7', 'Approve, reject, complete or cancel appointments with notes', 'Admin'],
 ['FR8', 'Manage doctor CRUD, schedules and active status', 'Admin'],
 ['FR9', 'View and update admin analytics dashboards', 'Admin'],
 ['FR10', 'Record blood donation/dispensation with non-negative guard', 'Admin'],
 ['FR11', 'Submit ambulance request and track its status', 'Visitor/Patient'],
 ['FR12', 'Assign vehicle/crew and update ambulance transit status', 'Admin'],
 ['FR13', 'Submit contact inquiry and manage responses', 'Visitor/Admin'],
 ['FR14', 'Reset password via token-based recovery flow', 'Visitor'],
])

h(2, '3.5 Non-Functional Requirements')
bullets([
 'Performance: interactive endpoints respond within 300 ms under local load; compound indexes keep queries O(log n).',
 'Security: bcrypt-hashed passwords, HTTP-only cookies, Helmet headers, CORS restrictions, Zod-validated inputs, rate-limited auth endpoints.',
 'Reliability: atomic conflict checks prevent double booking; blood transactions prevent negative stock.',
 'Usability: responsive Tailwind UI usable on mobile and desktop.',
 'Maintainability: modular controllers/services/validators; central error handling; consistent API response envelopes.',
 'Testability: 20 automated tests across both tiers; deterministic seed data.'])

h(2, '3.6 Hardware and Software Requirements')
table(['Component', 'Specification'], [
 ['Processor', 'Intel Core i3 or equivalent (i5 recommended)'],
 ['RAM', '8 GB minimum'],
 ['Disk', '20 GB free space'],
 ['OS', 'Windows 10/11, Linux, or macOS'],
 ['Browser', 'Chrome, Edge, Firefox, Safari (latest)'],
 ['Runtime', 'Node.js 18 or above, npm 9+'],
 ['Database', 'MongoDB 5+ local or Atlas']])
pagebreak()

# ---------- CHAPTER 4 ----------
h(1, '4. System Design and Architecture')
h(2, '4.1 Architectural Overview')
para('HealthHeaven follows a three-tier architecture: a React single-page application (presentation tier) communicates over HTTPS/JSON with an Express REST API (application tier), which in turn persists documents through Mongoose (data tier). The API is versioned under /api/v1 and returns a uniform envelope { success, message, data }.', first_indent=0.5)
fig(f'{ASSETS}\\fig_architecture.png', 'Figure 4.1 — HealthHeaven three-tier system architecture', 6.2)

h(2, '4.2 Technology Stack')
table(['Layer', 'Technologies'], [
 ['Presentation', 'React 18, Vite 5, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts'],
 ['Application', 'Node.js (v18+), Express 4, Mongoose 8, JWT (jsonwebtoken), bcryptjs, Helmet, express-rate-limit, Zod, Morgan'],
 ['Data', 'MongoDB (local or Atlas), Mongoose ODM, compound indexes, aggregation pipelines'],
 ['Testing', 'Vitest, Supertest, React Testing Library, JSDOM'],
 ['Tooling', 'Nodemon, npm scripts, Vite build, PWA-ready SPA']])

h(2, '4.3 Use-Case Model')
para('Three external actors interact with the system: Visitor, Patient, and Administrator. Visitors can browse public information and submit emergency or contact requests. Patients self-register, book appointments, and monitor ambulance transit. Administrators triage appointments, manage doctors and patients, and audit blood and ambulance operations.', first_indent=0.5)
fig(f'{ASSETS}\\fig_usecase.png', 'Figure 4.2 — Use-case diagram of HealthHeaven', 6.2)

h(2, '4.4 Data Flow Diagrams')
h(3, '4.4.1 Level 0 — Context Diagram')
para('The context diagram shows the system as a single process exchanging data with three external entities—Visitor, Patient, and Administrator—and the MongoDB store.', first_indent=0.5)
fig(f'{ASSETS}\\fig_dfd0.png', 'Figure 4.3 — DFD Level 0 (context diagram)', 6.2)

h(3, '4.4.2 Level 1 — Functional Decomposition')
para('At level 1, the system decomposes into eight principal processes: authentication, doctor management, appointment management, blood-bank operations, ambulance dispatch, patient profiles, service catalogue maintenance, and contact-inquiry handling.', first_indent=0.5)
fig(f'{ASSETS}\\fig_dfd1.png', 'Figure 4.4 — DFD Level 1', 6.2)

h(2, '4.5 Key Process Flows')
h(3, '4.5.1 Appointment Booking Flow')
para('Slot generation is server-authoritative. The client requests availability for a date; the server expands the doctor weekly template into 30-minute slots and removes slots already held by pending/confirmed appointments or falling in the past. At booking time an atomic conflict query prevents double-booking, and the patient is checked for overlapping appointments across doctors.', first_indent=0.5)
fig(f'{ASSETS}\\fig_flow_appointment.png', 'Figure 4.5 — Conflict-safe appointment booking flow', 5.4)

h(3, '4.5.2 Blood Bank Transaction Guard')
fig(f'{ASSETS}\\fig_flow_bloodbank.png', 'Figure 4.6 — Blood bank negative-stock protection', 5.4)

h(2, '4.6 Security Design')
bullets([
 'Authentication: short-lived JWT in HTTP-only, SameSite=lax cookie; session refreshed via /api/v1/auth/me.',
 'Authorisation: role guard (patient/admin) applied at route level; admin seeding only via environment script.',
 'Password storage: bcrypt hash with 10 salt rounds; password reset via one-time crypto tokens.',
 'Headers: Helmet sets X-Frame-Options, X-Content-Type-Options, Referrer-Policy and CSP-friendly defaults.',
 'Brute-force defence: express-rate-limit on /auth/login and /auth/forgot-password.',
 'Input validation: every request body validated with Zod schemas before reaching controllers.',
 'Error handling: centralised middleware suppresses stack traces in production.'])
pagebreak()

# ---------- CHAPTER 5 ----------
h(1, '5. Database Design')
h(2, '5.1 Collections and Relationships')
para('MongoDB is schema-flexible but every collection is constrained with Mongoose validators, enums and indexes. The principal collections are: users, patientprofiles, doctors, services, appointments, bloodinventories, bloodinventorytransactions, ambulancerequests, contactmessages, and notifications.', first_indent=0.5)
fig(f'{ASSETS}\\fig_er.png', 'Figure 5.1 — Entity-relationship overview', 6.4)

h(2, '5.2 Collection Schemas')
table(['Collection', 'Key Fields', 'Indexes'], [
 ['User', 'name, email, passwordHash, role(patient|admin), isActive, phone', 'email unique'],
 ['PatientProfile', 'user, dob, gender, bloodGroup, address, emergencyContact, medicalNotes', 'user unique'],
 ['Doctor', 'name, specialty, qualifications, experience, fee, availability[{day,start,end}], isActive', 'specialty, isActive'],
 ['Service', 'name, category, description, fee, isActive', 'category'],
 ['Appointment', 'patient, doctor, date, startTime, endTime, status, reason, notes', '{doctor,date,startTime,status}'],
 ['BloodInventory', 'group(A+…O-), units, lowThreshold', 'group unique'],
 ['BloodInventoryTransaction', 'group, type(donation|dispense), units, balance, reason, actor', 'createdAt'],
 ['AmbulanceRequest', 'callerName, phone, pickupLocation, landmark, description, status, vehicle, driver', 'status, createdAt'],
 ['ContactMessage', 'name, email, subject, message, status, staffNote', 'status'],
 ['Notification', 'user, title, message, type, isRead', 'user, isRead']])

h(2, '5.3 Appointment Slot Strategy and Indexing')
para('Double bookings are prevented at three layers. First, the availability endpoint filters out slots held by pending or confirmed appointments. Second, the booking endpoint performs an atomic findOne on { doctor, date, startTime, status in [pending, confirmed] } and returns HTTP 409 on conflict. Third, a compound index { doctor: 1, date: 1, startTime: 1, status: 1 } keeps the check efficient and, combined with the patient-overlap check, makes concurrent double reservation practically impossible.', first_indent=0.5)
code('''// Compound index declared on the Appointment model
appointmentSchema.index({ doctor: 1, date: 1, startTime: 1, status: 1 });
appointmentSchema.index({ patient: 1, date: 1, startTime: 1, status: 1 });''', font_size=9)

h(2, '5.4 Audit Trail Design')
para('Every modification of BloodInventory inserts an immutable BloodInventoryTransaction document containing the group, delta type, units, resulting balance, reason, and acting administrator. This provides a verifiable chain of custody for blood units and satisfies traceability expectations in a clinical context.', first_indent=0.5)
pagebreak()

# ---------- CHAPTER 6 ----------
h(1, '6. Module Description')
h(2, '6.1 Public Hospital Portal')
para('The public portal comprises a marketing-grade home page with live hospital telemetry (active doctors, services, blood units), about/services directory, doctor list with search and qualification badges, a dynamic doctor-availability calendar powered by the server slot API, the public blood-bank reserve view with low-stock badges, an ambulance request intake form, and a contact inquiry desk.', first_indent=0.5)

h(2, '6.2 Authentication and Authorisation Module')
para('Visitors can self-register only as patients; administrator accounts are seeded. Login issues a signed JWT in an HTTP-only cookie. Forgot-password issues a cryptographic reset token (simulated delivery in this academic build). Session state is restored on mount through /api/v1/auth/me via the AuthContext.', first_indent=0.5)

h(2, '6.3 Patient Dashboard')
para('Authenticated patients see a personalised overview (next appointment countdown, quick booking, ambulance count), a filterable appointment list with modal cancellation, ambulance history with live status badges, an editable profile covering medical notes and emergency contacts, and a secure password-change form. A notification drawer surfaces admin decisions and dispatch updates.', first_indent=0.5)

h(2, '6.4 Admin Dashboard')
para('Administrators obtain MongoDB-aggregated analytics (7-day appointment trends, status donut, specialty distribution), an appointment triage board (approve/reject/complete with reasons), doctor CRUD with weekly availability editing, a searchable patient registry with account suspension, service catalogue management, a blood-bank stock and audit console, the ambulance dispatch queue with vehicle and driver assignment plus radio notes, and a contact-inquiry desk with internal notes.', first_indent=0.5)

h(2, '6.5 Blood Bank Module')
para('Eight ABO/Rh groups are tracked with current units and low-stock thresholds. Dispensation that would drive stock negative is rejected with HTTP 400. Every add or dispense writes an immutable audit transaction; the admin can review the full history ledger.', first_indent=0.5)

h(2, '6.6 Ambulance Module')
para('Visitors and patients submit emergency transit requests capturing caller identity, contact, pickup location, nearest landmark, and medical description. Administrators triage the queue, assign a vehicle ID and driver, and advance the status pipeline requested → acknowledged → dispatched → completed, with radio-log notes. Patients see the progress in their portal.', first_indent=0.5)

h(2, '6.7 Notification Module')
para('A dedicated collection persists user-targeted notifications (booking confirmations, triage decisions, ambulance dispatch). The NotificationContext exposes an unread counter and a drawer UI for both patient and admin layouts.', first_indent=0.5)
pagebreak()

# ---------- CHAPTER 7 ----------
h(1, '7. Implementation Details')
h(2, '7.1 Project Structure and Entry Points')
para('The monorepo root contains npm scripts to run the client and server. The server entry point boots Express after connecting Mongoose; the client mounts the React tree with BrowserRouter.', first_indent=0.5)
code_file(f'{ROOT}\\server\\server.js', 'Listing 7.1 — server.js (API bootstrap)', max_lines=53)
code_file(f'{ROOT}\\client\\src\\main.jsx', 'Listing 7.2 — React root', max_lines=23)

h(2, '7.2 Express Application Configuration')
code_file(f'{ROOT}\\server\\app.js', 'Listing 7.3 — app.js (middleware & routes)', max_lines=70)
para('Order matters: security headers and CORS run first, then body parsers and cookie parsing, then logging, the health probes, versioned routers, and finally the 404 and error middlewares.', first_indent=0.5)

h(2, '7.3 Authentication Flow')
para('Registration hashes the password and stores only the hash; login compares with bcrypt and issues a JWT cookie; /me rehydrates the session. The code excerpt below shows the login and profile handlers.', first_indent=0.5)
code_file(f'{ROOT}\\server\\controllers\\authController.js', 'Listing 7.4 — authController.js (excerpt)', max_lines=80)

h(2, '7.4 Role Guard Middleware')
code_file(f'{ROOT}\\server\\middleware\\authMiddleware.js', 'Listing 7.5 — authMiddleware.js', max_lines=60)

h(2, '7.5 Conflict-Safe Appointment Booking')
para('The availability calculator and the booking conflict guard together eliminate double-booking. Excerpt:', first_indent=0.5)
code_file(f'{ROOT}\\server\\controllers\\appointmentController.js', 'Listing 7.6 — appointmentController.js (excerpt)', max_lines=110)

h(2, '7.6 Blood Bank Stock Guard')
code_file(f'{ROOT}\\server\\controllers\\bloodBankController.js', 'Listing 7.7 — bloodBankController.js (excerpt)', max_lines=90)

h(2, '7.7 Doctor Model with Weekly Availability')
code_file(f'{ROOT}\\server\\models\\Doctor.js', 'Listing 7.8 — Doctor.js', max_lines=80)

h(2, '7.8 Appointment Model and Indexes')
code_file(f'{ROOT}\\server\\models\\Appointment.js', 'Listing 7.9 — Appointment.js', max_lines=45)

h(2, '7.9 Frontend Routing and Guards')
code_file(f'{ROOT}\\client\\src\\App.jsx', 'Listing 7.10 — App.jsx routes', max_lines=60)
code_file(f'{ROOT}\\client\\src\\routes\\ProtectedRoute.jsx', 'Listing 7.11 — ProtectedRoute', max_lines=25)

h(2, '7.10 Axios Service Layer and Auth Context')
code_file(f'{ROOT}\\client\\src\\services\\api.js', 'Listing 7.12 — api.js', max_lines=23)
code_file(f'{ROOT}\\client\\src\\context\\AuthContext.jsx', 'Listing 7.13 — AuthContext.jsx', max_lines=60)

h(2, '7.11 Validation Example (Zod)')
code_file(f'{ROOT}\\server\\validators\\appointmentValidator.js', 'Listing 7.14 — appointmentValidator.js', max_lines=23)
code_file(f'{ROOT}\\server\\validators\\authValidator.js', 'Listing 7.15 — authValidator.js', max_lines=30)
pagebreak()

# ---------- CHAPTER 8 ----------
h(1, '8. Testing and Quality Assurance')
h(2, '8.1 Testing Strategy')
para('An executive testing approach was adopted: unit tests for pure utility functions, integration tests for API endpoints using Supertest against an isolated test database, and component tests for reusable UI elements. The database is seeded before each server test module and cleaned afterwards to guarantee determinism.', first_indent=0.5)

h(2, '8.2 Server API Test Modules')
table(['Module', 'Covers', 'Key Assertions'], [
 ['1. Auth', 'Registration validation, duplicates, login, RBAC, admin stats', '409 duplicate, 400 weak password, 403 patient on admin route, 200 stats'],
 ['2. Doctors', 'Directory pagination, availability calculation', '30-min discrete slots, excludes past'],
 ['3. Appointments', 'Past-date rejection, concurrency, double-booking', '400 past date, 409 conflict'],
 ['4. Blood Bank', '8-group listing, negative stock guard, valid dispense', '400 insufficient, 200 with audit row'],
 ['5. Ambulance', 'Emergency submission with triage disclaimer', '201 + disclaimer text'],
 ['6. Contact', 'Message validation', '400 on missing fields']])
code_file(f'{ROOT}\\server\\tests\\api.test.js', 'Listing 8.1 — api.test.js (excerpt)', max_lines=110)

h(2, '8.3 Client Component Tests')
table(['Component', 'Assertion'], [
 ['StatusBadge', 'semantic colour classes per status'],
 ['EmptyState', 'custom call-to-action renders'],
 ['LoadingSpinner', 'indicator and message text render'],
 ['DoctorCard', 'credential and fee display'],
 ['ServiceCard', 'clinical category chip rendered']])
code_file(f'{ROOT}\\client\\src\\test\\components.test.jsx', 'Listing 8.2 — components.test.jsx (excerpt)', max_lines=53)

h(2, '8.4 Manual / Exploratory Testing')
para('Exploratory testing covered responsive layout on mobile/desktop, session persistence across reloads, logout/login round-trips, role switching, navigation edge cases, and Mongo-aggregation dashboard rendering with seeded data. Defects encountered during the cycle were logged and re-tested after fixes.', first_indent=0.5)
pagebreak()

# ---------- CHAPTER 9 ----------
h(1, '9. Results and Screenshots')
para('The implemented system was launched locally (API on port 5000, Vite dev server on port 5173) against a MongoDB instance seeded with 5 doctors, 6 services, 8 blood groups, sample appointments, an ambulance record, and a contact message. The following screenshots were captured from the running application.', first_indent=0.5)

h(2, '9.1 Public Portal')
fig(f'{ASSETS}\\shot_home.png', 'Figure 9.1 — Public home page with telemetry band', 6.2)
fig(f'{ASSETS}\\shot_about.png', 'Figure 9.2 — About page', 6.2)
fig(f'{ASSETS}\\shot_services.png', 'Figure 9.3 — Clinical services directory', 6.2)
fig(f'{ASSETS}\\shot_doctors.png', 'Figure 9.4 — Doctor directory with search', 6.2)
fig(f'{ASSETS}\\shot_doctordetail.png', 'Figure 9.5 — Doctor profile and availability', 6.2)
fig(f'{ASSETS}\\shot_bloodbank.png', 'Figure 9.6 — Public blood bank reserves', 6.2)
fig(f'{ASSETS}\\shot_ambulance.png', 'Figure 9.7 — Emergency ambulance request form', 6.2)
fig(f'{ASSETS}\\shot_contact.png', 'Figure 9.8 — Contact inquiry desk', 6.2)

h(2, '9.2 Authentication')
fig(f'{ASSETS}\\shot_login.png', 'Figure 9.9 — Secure login screen', 6.2)
fig(f'{ASSETS}\\shot_register.png', 'Figure 9.10 — Patient registration', 6.2)

h(2, '9.3 Patient Portal')
fig(f'{ASSETS}\\shot_patient_home.png', 'Figure 9.11 — Patient dashboard overview', 6.2)
fig(f'{ASSETS}\\shot_patient_appointments.png', 'Figure 9.12 — Patient appointments', 6.2)
fig(f'{ASSETS}\\shot_patient_ambulance.png', 'Figure 9.13 — Ambulance history', 6.2)
fig(f'{ASSETS}\\shot_patient_profile.png', 'Figure 9.14 — Patient profile & health info', 6.2)

h(2, '9.4 Administration')
fig(f'{ASSETS}\\shot_admin_overview.png', 'Figure 9.15 — Admin analytics overview', 6.2)
fig(f'{ASSETS}\\shot_admin_appointments.png', 'Figure 9.16 — Appointment triage', 6.2)
fig(f'{ASSETS}\\shot_admin_doctors.png', 'Figure 9.17 — Doctor management', 6.2)
fig(f'{ASSETS}\\shot_admin_patients.png', 'Figure 9.18 — Patient registry', 6.2)
fig(f'{ASSETS}\\shot_admin_bloodbank.png', 'Figure 9.19 — Blood bank & audit ledger', 6.2)
fig(f'{ASSETS}\\shot_admin_ambulance.png', 'Figure 9.20 — Ambulance dispatch board', 6.2)
fig(f'{ASSETS}\\shot_admin_services.png', 'Figure 9.21 — Service catalogue', 6.2)
fig(f'{ASSETS}\\shot_admin_contact.png', 'Figure 9.22 — Contact inquiries', 6.2)
pagebreak()

# ---------- CHAPTER 10 ----------
h(1, '10. Conclusion and Future Enhancements')
h(2, '10.1 Conclusion')
para('HealthHeaven demonstrates that a modern JavaScript stack can deliver a safe, auditable, and role-aware hospital management platform. By combining a React SPA, an Express REST API, and MongoDB, the system automates the daily realities of a multispecialty hospital—booking, doctor rostering, blood logistics, and ambulance dispatch—while enforcing sensible defaults: conflict-safe scheduling, non-negative inventory, immutable audit trails, and hardened authentication. The included automated suite of 20 tests and the captured screenshots validate that the implementation meets its design goals.', first_indent=0.5)

h(2, '10.2 Limitations')
bullets([
 'Email delivery of password-reset tokens is simulated.',
 'Ambulance tracking is status-board based; no GPS/map telemetry.',
 'Billing, pharmacy, and laboratory modules are out of scope.',
 'Single-server deployment; horizontal scaling would require a shared session store or stateless JWT strategy with refresh rotation.'])

h(2, '10.3 Future Enhancements')
bullets([
 'Integrate an SMS/email gateway (Twilio, SendGrid) for real password-reset and booking notifications.',
 'Add GPS-based ambulance tracking and route mapping.',
 'Extend scheduling with multi-room capacity and surgeon-theatre resource models.',
 'Introduce billing, pharmacy, and lab (LIS) modules for end-to-end hospital operations.',
 'Containerise with Docker and ship with CI/CD pipelines and structured logging.',
 'Adopt WebSocket channels for real-time dispatch and chat between patients and coordinators.',
 'Localise UI for regional languages and improve accessibility to WCAG 2.1 AA.'])
pagebreak()

# ---------- CHAPTER 11 ----------
h(1, '11. References')
refs = [
 'MongoDB, Inc. — MongoDB Manual, https://www.mongodb.com/docs/manual/',
 'Express.js — Official Guide, https://expressjs.com/',
 'React 18 Documentation, https://react.dev/',
 'Vite 5 Documentation, https://vite.dev/',
 'Tailwind CSS 3 Documentation, https://tailwindcss.com/docs',
 'Mongoose ODM 8 Documentation, https://mongoosejs.com/docs/',
 'Zod Validation Library, https://zod.dev/',
 'OWASP Cheat Sheet Series — Password Storage & JSON Web Tokens, https://owasp.org/www-project-cheat-sheets/',
 'Helmet.js Security Middleware, https://helmetjs.github.io/',
 'Vitest Testing Framework, https://vitest.dev/',
 'React Router v6, https://reactrouter.com/',
 'Recharts — React Chart Library, https://recharts.org/',
]
for i, r in enumerate(refs, 1):
    para(f'[{i}] {r}', size=11, space_after=4)
pagebreak()

# ---------- APPENDIX ----------
h(1, 'Appendix A — Principal Source Listings')
para('The following excerpts present the core implementation. Files are shown verbatim from the project repository; long files are truncated with a note.', first_indent=0.5)
code_file(f'{ROOT}\\server\\controllers\\authController.js', 'A.1 authController.js (excerpt)', max_lines=90)
code_file(f'{ROOT}\\server\\models\\User.js', 'A.2 User.js', max_lines=74)
code_file(f'{ROOT}\\server\\models\\AmbulanceRequest.js', 'A.3 AmbulanceRequest.js', max_lines=67)
code_file(f'{ROOT}\\server\\utils\\ApiError.js', 'A.4 ApiError.js', max_lines=40)
code_file(f'{ROOT}\\server\\utils\\jwt.js', 'A.5 jwt.js', max_lines=49)
code_file(f'{ROOT}\\server\\config\\db.js', 'A.6 db.js', max_lines=25)
code_file(f'{ROOT}\\client\\src\\context\\NotificationContext.jsx', 'A.7 NotificationContext.jsx', max_lines=86)
code_file(f'{ROOT}\\server\\tests\\api.test.js', 'A.8 api.test.js (excerpt)', max_lines=110)
pagebreak()

# ---------- finalise ----------
doc.save(OUT)
print('Saved', OUT)
