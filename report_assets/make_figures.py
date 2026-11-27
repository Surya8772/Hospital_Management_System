"""Generate diagram figures for the HealthHeaven report."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Rectangle, Polygon, Ellipse
import os

OUT = r"D:\Health Heaven\report_assets"
os.makedirs(OUT, exist_ok=True)

def newfig(figsize=(12, 7)):
    fig, ax = plt.subplots(figsize=figsize)
    ax.set_xlim(0, 100); ax.set_ylim(0, 100); ax.axis("off")
    return fig, ax

def box(ax, x, y, w, h, text, color="#dbeafe", ec="#1e3a8a", fs=11, bold=True):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=2",
                                facecolor=color, edgecolor=ec, linewidth=1.8))
    ax.text(x + w/2, y + h/2, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", color="#1e293b", wrap=True)

def arrow(ax, x1, y1, x2, y2, label=None, style="-|>", rad=0.0):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style,
                                 mutation_scale=18, linewidth=1.6, color="#334155",
                                 connectionstyle=f"arc3,rad={rad}"))
    if label:
        ax.text((x1+x2)/2, (y1+y2)/2 + 2, label, ha="center", fontsize=9, color="#475569")

def store(ax, cx, cy, text, w=22, h=6):
    ax.add_patch(Ellipse((cx, cy), w, h, facecolor="#fef3c7", edgecolor="#92400e", linewidth=1.8))
    ax.text(cx, cy, text, ha="center", va="center", fontsize=10, fontweight="bold", color="#78350f")

def actor(ax, cx, cy, text):
    ax.add_patch(Circle((cx, cy+9), 2.2, facecolor="#e2e8f0", edgecolor="#0f172a", linewidth=1.6))
    ax.plot([cx, cx], [cy+6.8, cy+1], color="#0f172a", lw=1.6)
    ax.plot([cx-3.5, cx+3.5], [cy+4.5, cy+4.5], color="#0f172a", lw=1.6)
    ax.plot([cx, cx-3], [cy+1, cy-4], color="#0f172a", lw=1.6)
    ax.plot([cx, cx+3], [cy+1, cy-4], color="#0f172a", lw=1.6)
    ax.text(cx, cy-9, text, ha="center", fontsize=11, fontweight="bold")

# ---------- 1. System Architecture ----------
fig, ax = newfig((13, 8))
ax.text(50, 95, "HealthHeaven — Three-Tier System Architecture", ha="center", fontsize=15, fontweight="bold")
box(ax, 5, 66, 26, 16, "Client Tier\nReact 18 + Vite 5\nTailwind CSS\nReact Router v6", "#dbeafe")
box(ax, 37, 66, 26, 16, "Application Tier\nNode.js + Express.js\nREST API v1\nJWT + Cookie Auth", "#d1fae5", "#065f46")
box(ax, 69, 66, 26, 16, "Data Tier\nMongoDB\nMongoose ODM\nAggregations", "#fef3c7", "#92400e")
box(ax, 20, 40, 26, 14, "Axios HTTP Client\nwithCredentials = true", "#eef2ff", "#3730a3", fs=10)
box(ax, 54, 40, 26, 14, "Middleware Stack\nHelmet | CORS | RateLimit\nZod | Error Handler", "#fce7f3", "#9d174d", fs=10)
box(ax, 20, 14, 60, 14, "Mongoose Models: User, PatientProfile, Doctor, Service, Appointment,\nBloodInventory, BloodInventoryTransaction, AmbulanceRequest, ContactMessage, Notification", "#f1f5f9", "#334155", fs=10)
arrow(ax, 18, 66, 33, 54); arrow(ax, 33, 54, 18, 57)
arrow(ax, 50, 66, 50, 54); arrow(ax, 50, 54, 50, 66)
arrow(ax, 67, 66, 82, 54); arrow(ax, 82, 54, 67, 57)
arrow(ax, 50, 40, 50, 28)
fig.savefig(f"{OUT}\\fig_architecture.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 2. DFD Level 0 ----------
fig, ax = newfig()
ax.text(50, 94, "Data Flow Diagram — Level 0 (Context Diagram)", ha="center", fontsize=14, fontweight="bold")
actor(ax, 12, 55, "Visitor")
actor(ax, 12, 20, "Patient")
actor(ax, 88, 55, "Admin")
box(ax, 30, 22, 40, 44, "HealthHeaven\nHospital\nManagement\nSystem\n(1.0)", "#dbeafe", fs=12)
store(ax, 50, 10, "MongoDB Database")
arrow(ax, 17, 60, 30, 58, "Browse info / Requests")
arrow(ax, 30, 52, 17, 52, "Appointment &\nambergency updates")
arrow(ax, 17, 22, 30, 30, "Profile & booking mgmt")
arrow(ax, 30, 36, 17, 30, "Notifications")
arrow(ax, 83, 60, 70, 58, "Manage doctors,\nappointments, stock")
arrow(ax, 70, 52, 83, 52, "Analytics & queues")
arrow(ax, 50, 22, 50, 13, "Read / Write")
fig.savefig(f"{OUT}\\fig_dfd0.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 3. DFD Level 1 ----------
fig, ax = newfig((13, 8))
ax.text(50, 95, "Data Flow Diagram — Level 1", ha="center", fontsize=14, fontweight="bold")
box(ax, 3, 76, 20, 12, "1.1 Manage\nAuthentication", "#d1fae5", "#065f46")
box(ax, 29, 76, 20, 12, "1.2 Manage\nDoctors", "#d1fae5", "#065f46")
box(ax, 55, 76, 20, 12, "1.3 Manage\nAppointments", "#d1fae5", "#065f46")
box(ax, 78, 76, 19, 12, "1.4 Blood\nBank", "#d1fae5", "#065f46")
box(ax, 3, 46, 20, 12, "1.5 Ambulance\nDispatch", "#d1fae5", "#065f46")
box(ax, 29, 46, 20, 12, "1.6 Patient\nProfile", "#d1fae5", "#065f46")
box(ax, 55, 46, 20, 12, "1.7 Services\nCatalog", "#d1fae5", "#065f46")
box(ax, 78, 46, 19, 12, "1.8 Contact\nInquiries", "#d1fae5", "#065f46")
store(ax, 20, 20, "USERS"); store(ax, 42, 20, "DOCTORS"); store(ax, 63, 20, "APPOINTMENTS"); store(ax, 86, 20, "BLOOD_STOCK")
store(ax, 20, 8, "AMBULANCE"); store(ax, 42, 8, "PATIENTS"); store(ax, 63, 8, "SERVICES"); store(ax, 86, 8, "MESSAGES")
for (x, y) in [(13,76),(39,76),(65,76),(87,76),(13,46),(39,46),(65,46),(87,46)]:
    arrow(ax, x, y, x*0 + (20 if x<40 else (42 if x<60 else (63 if x<80 else 86))), 26, rad=0.1)
fig.savefig(f"{OUT}\\fig_dfd1.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 4. Appointment booking flowchart ----------
fig, ax = newfig((11, 9))
ax.text(50, 96, "Appointment Booking — Conflict-Safe Flow", ha="center", fontsize=13, fontweight="bold")
box(ax, 32, 84, 36, 8, "Patient selects doctor & date", "#eef2ff", "#3730a3", fs=10)
arrow(ax, 50, 84, 50, 78)
box(ax, 32, 70, 36, 8, "GET /doctors/:id/availability", "#dbeafe")
arrow(ax, 50, 70, 50, 64)
ax.add_patch(Polygon([[50, 64], [66, 58], [50, 52], [34, 58]], closed=True, facecolor="#fde68a", edgecolor="#b45309", lw=1.8))
ax.text(50, 58, "Slot free?", ha="center", va="center", fontsize=10, fontweight="bold")
box(ax, 70, 54, 26, 8, "Show unavailable\nsuggest alternatives", "#fee2e2", "#991b1b", fs=10)
arrow(ax, 66, 58, 70, 58, "No")
arrow(ax, 50, 52, 50, 46, "Yes")
box(ax, 32, 38, 36, 8, "POST /appointments (Zod validate)", "#dbeafe")
arrow(ax, 50, 38, 50, 32)
box(ax, 32, 24, 36, 8, "Atomic conflict check (409 on clash)", "#d1fae5", "#065f46")
arrow(ax, 50, 24, 50, 18)
box(ax, 32, 10, 36, 8, "Create booking + Notify + Notify admin", "#d1fae5", "#065f46")
fig.savefig(f"{OUT}\\fig_flow_appointment.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 5. Blood bank transaction safeguard ----------
fig, ax = newfig((11, 8))
ax.text(50, 95, "Blood Bank — Negative Stock Protection", ha="center", fontsize=13, fontweight="bold")
box(ax, 28, 80, 44, 9, "Admin submits Add/Dispense transaction", "#eef2ff", "#3730a3", fs=10)
arrow(ax, 50, 80, 50, 73)
box(ax, 28, 64, 44, 9, "Validate group, type, units > 0", "#dbeafe")
arrow(ax, 50, 64, 50, 57)
ax.add_patch(Polygon([[50, 57], [68, 50], [50, 43], [32, 50]], closed=True, facecolor="#fde68a", edgecolor="#b45309", lw=1.8))
ax.text(50, 50, "resulting stock < 0?", ha="center", va="center", fontsize=10, fontweight="bold")
box(ax, 72, 46, 24, 9, "Reject 400:\nInsufficient stock", "#fee2e2", "#991b1b", fs=10)
arrow(ax, 68, 50, 72, 50, "Yes")
arrow(ax, 50, 43, 50, 36, "No")
box(ax, 28, 27, 44, 9, "Update BloodInventory + write audit\nBloodInventoryTransaction (immutable)", "#d1fae5", "#065f46", fs=10)
arrow(ax, 50, 27, 50, 20)
box(ax, 28, 11, 44, 9, "Return new balance & low-stock flag", "#d1fae5", "#065f46")
fig.savefig(f"{OUT}\\fig_flow_bloodbank.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 6. ER diagram (simplified) ----------
fig, ax = newfig((13, 9))
ax.set_xlim(0, 120); ax.set_ylim(0, 110)
ax.text(60, 104, "Entity–Relationship Overview (Simplified)", ha="center", fontsize=14, fontweight="bold")
def entity(ax, x, y, w, h, title, attrs):
    box(ax, x, y+h-9, w, 9, title, "#dbeafe")
    box(ax, x, y, w, h-9, attrs, "#f8fafc", fs=8, bold=False)
entity(ax, 4, 66, 26, 26, "USER", "_id\nname\nemail\npasswordHash\nrole\nisActive")
entity(ax, 38, 66, 26, 26, "DOCTOR", "_id\nname\nspecialty\nqualifications\nfee\navailability[]")
entity(ax, 72, 66, 26, 26, "APPOINTMENT", "_id\npatient\ndoctor\ndate\nstartTime\nstatus")
entity(ax, 100, 66, 18, 26, "SERVICE", "_id\nname\ncategory\nfee\nisActive")
entity(ax, 4, 22, 26, 26, "BLOOD_INVENTORY", "_id\ngroup\nunits\nlowThreshold")
entity(ax, 38, 22, 26, 26, "AMBULANCE_REQ", "_id\ncallerName\nphone\npickup\nstatus\nvehicle")
entity(ax, 72, 22, 26, 26, "NOTIFICATION", "_id\nuser\ntitle\nmessage\nisRead")
entity(ax, 100, 22, 18, 26, "CONTACT", "_id\nname\nemail\nmessage\nstatus")
arrow(ax, 30, 80, 38, 80, "books"); arrow(ax, 64, 80, 72, 80, "doctor")
arrow(ax, 17, 48, 17, 66, "raises"); arrow(ax, 51, 48, 51, 66, "updates")
fig.savefig(f"{OUT}\\fig_er.png", dpi=150, bbox_inches="tight"); plt.close()

# ---------- 7. Use case diagram ----------
fig, ax = newfig((12, 8))
ax.text(50, 95, "Use Case Diagram", ha="center", fontsize=14, fontweight="bold")
actor(ax, 10, 55, "Visitor"); actor(ax, 10, 22, "Patient"); actor(ax, 92, 40, "Admin")
box(ax, 28, 8, 44, 74, "    ", "#f8fafc", "#64748b")
cases = ["Register / Login", "Book Appointment", "View Doctors", "Request Ambulance",
         "View Blood Bank", "Admin: Triage Appointments", "Admin: Manage Doctors",
         "Admin: Blood Audit", "Admin: Dispatch Ambulance", "Contact Desk"]
for i, c in enumerate(cases):
    cy = 74 - i * 7
    e = Ellipse((50, cy), 34, 5.5, facecolor="#dbeafe", edgecolor="#1e3a8a")
    ax.add_patch(e); ax.text(50, cy, c, ha="center", va="center", fontsize=9)
for y in [66, 52, 38]:
    arrow(ax, 13 + 0, 55 + 0, 33, y)
for y in [66, 59, 31, 24]:
    arrow(ax, 13, 22, 33, y)
arrow(ax, 67, 45, 89, 40, "")
arrow(ax, 67, 38, 89, 40, "")
fig.savefig(f"{OUT}\\fig_usecase.png", dpi=150, bbox_inches="tight"); plt.close()

print("Figures written to", OUT)
print(os.listdir(OUT))
