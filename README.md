# 🛡️ ROAD GUARD AI
> **AI-powered road issue detection, prioritization, routing, tracking, escalation, and repair verification.**

ROAD GUARD AI is a hackathon-ready civic-tech platform designed to eliminate delayed road repairs, duplicate complaints, and unverified "ghost fixes". Powered by a decoupled AI decision layer, it provides automated computer vision triage, 0–100 risk scoring, geospatial deduplication (<50m proximity), severity-based SLA deadlines, emergency escalation for overdue cases, and before/after image repair verification.

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Client (Vite)                      │
│   • Port 3000 (Proxy /api to 5000)                          │
│   • Citizen Defect Reporting & Tracking                     │
│   • Municipal Officer Worklist & Repair Uploads             │
│   • Repair Verification Studio (Side-by-Side Before/After)  │
│   • Admin Command Center (KPIs, Charts, Leaflet GIS Map)    │
│   • Persistent Hackathon Demo Bar (1-Click Test Scenarios)  │
└──────────────────────────────┬──────────────────────────────┘
                               │ REST API
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Express.js Server (Node)                  │
│   • Port 5000                                               │
│   • SLA Engine (12h Critical, 24h High, 48h Medium)         │
│   • Haversine Geospatial Deduplication (50m Radius)         │
│   • Multer Multipart Image Uploads                          │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│    MongoDB / Hybrid Store    │ │      Modular AI Service     │
│   • Complaints               │ │   • analyzeRoadImage()      │
│   • Users & Roles            │ │   • checkDuplicateComplaint │
│   • Departments              │ │   • verifyRepair()          │
│   • RepairVerifications      │ │   (Pluggable to YOLO / SSIM)│
└──────────────────────────────┘ └─────────────────────────────┘
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **MongoDB** *(Optional)*: If MongoDB is running on `mongodb://127.0.0.1:27017/roadguard`, the server connects automatically. If MongoDB is not running, the built-in **Active Local Store Fallback** runs automatically so you can demo immediately without setting up databases!

---

### Step 1: Start the Backend Server

```bash
cd server
npm install
npm run seed      # Seeds 15 realistic demo complaints with coordinates and photos
npm start         # Starts Express API on http://localhost:5000
```

- API Health Check: `http://localhost:5000/api/health`
- Complaints API: `http://localhost:5000/api/complaints`
- Dashboard Stats: `http://localhost:5000/api/dashboard/stats`

---

### Step 2: Start the Frontend Client

In a separate terminal:

```bash
cd client
npm install
npm run dev       # Starts Vite React client on http://localhost:3000
```

Open your browser at **[http://localhost:3000](http://localhost:3000)**.

---

## 👥 Demo Roles & Quick Switching

Click the top-right role switcher to toggle between personas instantly:

| Role | Persona | Key Responsibilities |
| :--- | :--- | :--- |
| **Citizen** | *Aditi Sharma* | Submit road defect photos, use current GPS coordinates, view AI analysis breakdown & track resolution progress. |
| **Municipal Officer** | *Inspector Rajesh Kumar (PWD)* | Inspect assigned worklist, monitor countdown timers, start work, and submit after-repair photos. |
| **Municipal Admin** | *Commissioner Sarah Vance* | High-level KPIs, GIS Leaflet Defect Map with color-coded severity pins, defect analytics charts, and Escalation War Room. |

---

## ⚡ Hackathon 5-Minute Demo Flow

1. **First Screen (System Overview & 8-Step Workflow)**:
   - Walk through the autonomous lifecycle: `REPORT` → `AI VERIFY` → `PRIORITIZE` → `ROUTE` → `TRACK` → `ESCALATE` → `VERIFY REPAIR` → `RESOLVE`.
2. **Citizen Submission**:
   - Switch to **Citizen Portal**.
   - Click one of the preloaded sample photos (e.g. *Deep Pothole*).
   - Click a City Preset button (e.g. *MG Road Junction*) or click on the Leaflet map to drop a pin.
   - Click **Submit Complaint & Run AI Analysis**.
   - Review the modal labeled **AI Analysis (Prototype)** displaying the 0–100 Risk Score, Severity badge, and auto-assigned department.
3. **Geospatial Duplicate Detection**:
   - In the top amber Demo Bar, click **Simulate Duplicate**.
   - Observe how the AI flags reports located within 15 meters as duplicates of open tickets.
4. **Officer Repair Workflow**:
   - Switch to **Officer Dashboard**.
   - View the filterable complaints table and real-time SLA countdown timers.
   - Click **Start Work** on an assigned complaint.
   - Click **Mark Repaired** on an in-progress complaint.
   - Click **Use Sample Repaired Road Photo** and submit.
5. **AI Repair Verification Studio**:
   - The **AI Repair Verification Studio** displays the BEFORE and AFTER images side-by-side.
   - Click **Run AI Verification Engine**.
   - Notice the structural checklist (surface leveling, edge sealing, debris clearance, compaction) and confetti celebration upon resolution!
   - *(Optional)* Check the box to simulate `REPAIR INSUFFICIENT` to demonstrate the rework dispatch flow.
6. **SLA Breach & Escalation War Room**:
   - In the Demo Bar, click **Simulate SLA Expiry (Escalate)**.
   - Switch to **Admin Command Center**.
   - Observe the flashing red alert in the **SLA Escalation War Room**, preventing tickets from disappearing in municipal backlogs.
7. **Interactive Leaflet GIS Defect Map**:
   - Filter pins by `Critical` (Red), `High` (Orange), `Medium` (Yellow), and `Low` (Green).
   - Click any pin on the map to preview the defect photo, risk score, and navigate to details.

---

## 🤖 Modular AI Engine & Replacing with Real Vision Models

The AI layer is intentionally decoupled in `server/services/aiService.js`. The frontend communicates with standard JSON contracts, allowing you to connect real computer vision models without changing a single line of React code.

### 1. Road Defect Vision Triage: `analyzeRoadImage(image, description, issueTypeHint)`
```javascript
// Located in server/services/aiService.js
async function analyzeRoadImage(image, description, issueTypeHint) {
  // FUTURE INTEGRATION:
  // const response = await axios.post('http://localhost:8000/yolo/predict', { image });
  // return {
  //   detectedIssue: response.data.label,
  //   confidence: response.data.confidence,
  //   severity: response.data.severity,
  //   riskScore: response.data.risk_score
  // };
}
```

### 2. Geospatial Duplicate Checker: `checkDuplicateComplaint(newComplaint, existingComplaints)`
- Computes Great-Circle distance via the **Haversine formula**.
- Flags complaints within **50 meters** of an unresolved report of the same category.

### 3. Repair Verification Engine: `verifyRepair(beforeImage, afterImage, issueType)`
- Compares structural features, perimeter edge bitumen sealing, and patch leveling.
- Ready to be swapped with an SSIM (Structural Similarity Index) or Siamese CNN feature-matching endpoint.

---

## 📁 Project Structure

```
roadguard-project/
├── client/                     # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Navigation, Role Switcher & Live Alerts
│   │   │   ├── DemoBar.jsx              # 1-Click Hackathon Triggers
│   │   │   ├── LandingHero.jsx          # Problem vs. Solution & 8-Step Workflow
│   │   │   ├── CitizenDashboard.jsx     # Report Defect & Geolocation Pin Drop
│   │   │   ├── OfficerDashboard.jsx     # Worklist, SLA Timers & Repair Actions
│   │   │   ├── AdminDashboard.jsx       # GIS Leaflet Map, Charts & War Room
│   │   │   ├── RepairVerificationModal.jsx # Side-by-Side Before/After Studio
│   │   │   ├── SeverityBadge.jsx        # Low/Med/High/Critical Badges & Risk Bar
│   │   │   └── StatusBadge.jsx          # Status Badges & SLA Countdown Pills
│   │   ├── constants/sampleImages.js    # Preloaded Road Damage & City Presets
│   │   ├── services/api.js              # REST Client for Express API
│   │   ├── utils/mapIcons.js            # Custom Colored Leaflet SVG Markers
│   │   ├── App.jsx                      # Root Application Controller
│   │   └── index.css                    # Tailwind v4 & Leaflet Styling
│   └── vite.config.js                   # Vite config with API proxy
│
└── server/                     # Node.js + Express + Mongoose Backend
    ├── config/db.js            # Resilient MongoDB with Auto-Fallback
    ├── controllers/
    │   ├── complaintController.js       # CRUD, Start Work, Repair, Verify, Demo
    │   └── dashboardController.js       # Aggregated KPIs & Chart Groupings
    ├── models/
    │   ├── Complaint.js                 # Complete Mongoose Schema & Adapter
    │   ├── User.js                      # User Personas
    │   ├── Department.js                # Municipal Routing Targets
    │   ├── RepairVerification.js        # Audit Records for Before/After Checks
    │   └── store.js                     # Fallback Persistence Engine
    ├── routes/api.js                    # Express Endpoints & Multer Config
    ├── seed/
    │   ├── seedData.js                  # 15 Seed Complaints Script
    │   └── data_fallback.json           # Live Persistent Local Store
    ├── services/
    │   ├── aiService.js                 # Decoupled AI Vision & Duplicate Module
    │   └── slaService.js                # Severity Deadlines & Auto-Escalations
    └── server.js                        # Express Application Entry Point
```

---

## 🏆 Hackathon Notes
- **Zero API Costs**: Uses OpenStreetMap with Leaflet (no Google Maps billing required).
- **Zero Config Setup**: Backend runs immediately out of the box even if local MongoDB is offline.
- **Auditable Accountability**: Every status transition records a verifiable timeline entry with timestamps and notes.
