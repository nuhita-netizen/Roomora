# Roomora — AI Interior Architecture & Indian Sourcing Studio

> **Capture → Understand → Choose Theme & Budget → AI Redesign → Identify Furniture → Match Indian Vendors → Export Cost & Bill of Materials (BOM)**

Roomora is an AI-powered interior redesign and regional Indian furniture sourcing web application. Upload any room photograph, lock its existing walls, windows, and perspective, select individual items to **Replace, Restyle, Remove, or Keep**, iterate through design versions, and receive a budget-guaranteed Procurement Bill of Materials (BOM) sourced from verified Indian craft studios.

---

## Key Features

### 1. Woodland Studio Dashboard & Navigation
- **Persistent Pine Sidebar & Scenic Header:** Unified navigation across all 9 pages with a wooden studio plaque, version counter badge, rotating **Today's Design Tip** card, and live room/budget telemetry.
- **Interactive Home Bento Dashboard:**
  - **Room Overview & Milestone Calendar:** Style harmony score, copyable project ID, tracked object counts, and an interactive monthly calendar.
  - **Redesign Tasks:** Live workflow progress bars linking directly to each stage of your redesign.
  - **Latest Redesign Preview:** Quick before/after inspection and one-click redesign launch.
  - **Sourcing Collections & Budget Goal:** Live category breakdown (`Seating`, `Lighting`, `Rugs`, `Tables`, `Themes`) with a strict INR budget ceiling progress bar (including 18% GST).
  - **My Room Spatial Map:** Visual room overview with color-coded spatial pins for every detected object.
  - **Artisan Vendors Grid:** Quick access to verified Indian craft studios (Phantom Hands, Jaipur Rugs, Orange Tree, Sarita Handa, Obeetee, Gulmohar Lane, Purple Turtles, WoodenStreet).
  - **Editable Design Notes:** Inline note creation synced with `localStorage`.

### 2. Guided 6-Step Spatial Redesign Flow
1. **Upload Room:** Drag-and-drop room photo upload or explore with curated Indian floorplan templates (Bengaluru 3BHK Living Room, Compact Master Bedroom, Sunlit Verandah).
2. **Room Analysis:** Interactive spatial object detection bounding boxes, manual item add/remove, and optional room dimensions.
3. **Choose Changes:** Per-object action controls (**Replace**, **Restyle**, **Remove**, **Keep**) plus a freehand **Custom Inpainting Mask Editor** with brush, eraser, undo, and 1-click auto-select presets.
4. **Design Preferences & Budget Ceiling:** Choose across 5 curated interior aesthetics (*Modern Indian Minimalist*, *Royal Heritage & Haveli*, *Japandi Calm*, *Terracotta Earth & Clay*, *Contemporary Luxe*), color/finish notes, and a strict INR budget cap (`₹25,000 – ₹10,00,000`) guaranteeing `Subtotal + 18% GST ≤ Budget`.
5. **Results, Version History & Quick Modify:**
   - Interactive **Before / After comparison slider** with clickable 3D product price hotspots.
   - **Iterative Version Timeline (`Original → Version 1 → Version 2 → ...`):** Switch between past versions, check quick targets (`Sofa`, `Bed`, `Curtains`, `Lighting`, `Wall colour`, `Rug`), enter follow-up edits, and generate the next version.
   - **Verified Designer Consultation** booking modal.
6. **Procurement BOM Modal:** Itemized furniture table, GST breakdown, budget savings indicator, printable specs, and one-click **CSV Export**.

### 3. Dedicated Feature Pages & Power Studio
- **Collections & Indian Vendors:** Search and filter matched furniture and verified Indian studios by category, city, theme, and live budget slider.
- **Design Notes & Renovation Checklist:** Persistent moodboard notes and interactive renovation to-do checklist.
- **Advanced 3-Column Power Studio:** Side-by-side controls for **Targeted Inpainting** vs. **ControlNet 3D Depth Conditioning**, live prompt directive inspector, mask brush canvas, and real-time vendor sourcing panel.

---

## System Architecture

```mermaid
flowchart TD
    A["User (React + Vite Frontend)"] --> B["Express + Socket.IO Backend API"]
    B --> C["Spatial Prompt Synthesis (Gemini AI)"]
    B --> D["Architecture-Preserving Image Engine (fal.ai Inpaint / ControlNet Depth)"]
    B --> E["Indian Vendor & Budget Calibration Engine"]
    B --> F["PostgreSQL / In-Memory Demo Store & Cloudinary"]
    D --> G["Versioned Redesigns + Before/After Canvas"]
    E --> H["Itemized Procurement BOM & CSV Export"]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express 5, Socket.IO, Multer, CORS, dotenv |
| **AI & Media** | `@fal-ai/client` (Flux/SDXL Inpainting & ControlNet Depth), `@google/generative-ai` (Gemini), Cloudinary |
| **Database** | PostgreSQL (`pg`) with automatic In-Memory DB demo fallback |

---

## Project Structure

```text
Roomora/
├── backend/
│   ├── index.js                     # Express API, Socket.IO, fal.ai & Gemini integration, sourcing engine
│   ├── db_setup.js                  # PostgreSQL schema initialization script
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx                  # Root state: workflow, versions, notes, checklist, sourcing
│       ├── index.css                # Woodland Parchment theme tokens & component utilities
│       ├── types/index.ts           # TypeScript interfaces
│       ├── data/mockData.ts         # Curated themes, demo rooms, Indian vendor directory & catalogs
│       └── components/
│           ├── WoodlandShell.tsx            # Persistent pine sidebar, scenic banner & mobile drawer
│           ├── WelcomeHero.tsx              # 7-card interactive Roomora bento dashboard
│           ├── UploadRoomStep.tsx           # Room photo capture & sample Indian spaces
│           ├── RoomAnalysisStep.tsx         # Spatial bounding boxes & optional dimensions
│           ├── ChooseChangesStep.tsx        # Per-object Replace/Restyle/Remove/Keep selector
│           ├── DesignPreferencesStep.tsx    # Style picker, INR budget slider & finish notes
│           ├── ResultsStep.tsx              # Before/After slider, version timeline & quick modify
│           ├── VendorsCollectionsPage.tsx   # Searchable furniture collections & artisan studios
│           ├── DesignNotesPage.tsx          # Persistent renovation checklist & moodboard notes
│           ├── StudioView.tsx               # 3-column Advanced Power Studio
│           ├── DesignControls.tsx           # Studio controls, depth slider & prompt inspector
│           ├── BeforeAfterSlider.tsx        # Interactive split slider & product hotspots
│           ├── MaskEditor.tsx               # HTML5 canvas brush/eraser inpainting mask tool
│           ├── SourcingPanel.tsx            # Live vendor & budget sidebar
│           └── ProcurementModal.tsx         # Printable & CSV-exportable Bill of Materials
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ and **npm**
- Optional: PostgreSQL, Cloudinary, Gemini API key, and fal.ai API key (the app runs smoothly out-of-the-box in interactive Demo Mode without external keys).

### 1. Clone the Repository
```bash
git clone https://github.com/nuhita-netizen/Roomora.git
cd Roomora
```

### 2. Configure Environment Variables
Create a `.env` file in the project root (`Roomora/.env`):

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/roomora
GEMINI_API_KEY=your_gemini_api_key
FAL_KEY=your_fal_ai_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

> **Note:** If `DATABASE_URL` is unavailable, the backend automatically falls back to **In-Memory DB (Demo Mode)**. If `FAL_KEY` is omitted, the generation endpoint runs in architecture-preserved preview simulation mode.

### 3. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 4. Run Locally
Start the backend and frontend in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
node index.js
```

```bash
# Terminal 2 — Frontend Dev Server (http://localhost:5173)
cd frontend
npm run dev
```

Open **http://localhost:5173/** in your browser.

### 5. Production Build
```bash
cd frontend
npm run build
```

---

## Backend API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server status and active database mode (`pg` or `memory`) |
| `GET` | `/api/sourcing?theme=<id>&budget=<inr>` | Returns theme-matched Indian furniture calibrated so `Subtotal + 18% GST ≤ budget` |
| `POST` | `/api/rooms` | Creates a new room record |
| `POST` | `/api/rooms/:roomId/upload` | Uploads an original room photo (Cloudinary or demo fallback) |
| `POST` | `/api/rooms/:roomId/generate-design` | Generates an architecture-preserving redesign via fal.ai inpainting or ControlNet depth |
| `GET` / `POST` | `/api/rooms/:roomId/designs` | Lists or saves versioned designs for a room |

---

## License

ISC
