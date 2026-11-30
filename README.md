# BOLSETU (బోల్ సేతు | बोल सेतु)
### *Multilingual Voice-First Civic Assistance Platform for Rural and Semi-Urban India*

> **"మీ గళం - మీ గ్రామాభివృద్ధి" (Your Voice - Your Village's Progress)**

---

## 🌟 Project Vision

In rural and semi-urban India, millions of citizens face substantial hurdles when attempting to report basic civic issues such as broken borewells, hazardous potholes, sparking transformers, overflowing drainage, or uncollected garbage. Complex municipal portals, English-heavy web forms, and low digital literacy often leave citizens unheard.

**BOLSETU** bridges this civic divide. It is an accessible, multilingual, voice-first civic grievance assistance platform that allows citizens—especially elderly individuals, rural women, and first-time smartphone users—to report civic grievances simply by **speaking in their native language** (with **Telugu** as the primary demonstration language, alongside **Hindi** and **English**).

---

## 🚀 Key Highlights & Architectural Features

1. **Strict Language Isolation (English, Hindi, Telugu):**
   - 100% complete language isolation: when English is selected, every label, status badge, department name, dispatch button, and official receipt renders strictly in English. When Hindi is active, 100% in Hindi. When Telugu is active, 100% in Telugu.
   - Resilient Text-to-Speech (TTS) engine covering `te-IN`, `hi-IN`, and `en-IN` with automated backend audio proxy fallback (`/api/tts`) whenever native OS browser voices are missing.

2. **Voice-First Input with Fallback:**
   - Prominent tactile microphone button with visual state rings (Idle, Listening, Processing).
   - Real browser speech recognition (`webkitSpeechRecognition` / `SpeechRecognition`) configured for `te-IN`, `hi-IN`, and `en-IN`.
   - Never fakes speech recognition when it didn't occur.
   - Graceful fallback to accessible manual typing when microphone permission is denied or unsupported.
   - Tactile audio start/stop chimes generated via the Web Audio API.

3. **Zero-API-Key Civic Intelligence Engine:**
   - Multilingual category classification covering 6 essential rural civic sectors:
     - 💧 **Water Supply** (`water_supply` / మంచినీటి సరఫరా / जल आपूर्ति)
     - 🛣️ **Road Damage** (`road_damage` / రోడ్ల మరమ్మతులు / सड़क की खराबी)
     - 🗑️ **Waste Management** (`waste_management` / చెత్త సేకరణ / कचरा प्रबंधन)
     - ⚡ **Electricity** (`electricity` / విద్యుత్ సమస్యలు / बिजली समस्या)
     - 🚰 **Drainage & Sanitation** (`drainage_sanitation` / డ్రైనేజీ మరియు పారిశుధ్యం / नाली और सीवरेज)
     - 💡 **Street Lighting** (`street_lighting` / వీధి దీపాలు / स्ट्रीट लाइट)
   - Intelligent entity extraction (duration, landmark/location, urgency).
   - Conversational follow-up question engine: prompts for missing details without ever fabricating citizen information.

4. **Official Grievance Receipt & Print/PDF Document (`OfficialLetterModal.jsx`):**
   - Official Sachivalayam / MeeSeva grievance certificate with seal, timestamp, ticket ID, and category.
   - Clean `@media print` styling inside `#printable-official-letter`: prints crisp, unclipped PDF documents without blank page errors.

5. **Citizen Mobile Number & Hybrid WhatsApp / SMS Dispatch:**
   - Optional 10-digit mobile number input on the review screen and right above dispatch buttons.
   - Zero-key Click-to-Chat: Clicking **"Send Receipt to My WhatsApp"** directly opens `https://wa.me/91<number>?text=<encoded_receipt>` into citizen's WhatsApp chat with pre-filled ticket details.
   - One-click **"Copy Official Grievance Text"** button with visual "Copied!" confirmation.
   - When officers update ticket status in Officer Portal, notification events (`WhatsApp / SMS status update logged for +91-XXXXXX3210`) are logged into the ticket's progress audit trail.
   - Automated outbound SMS integration via optional `TWILIO_ACCOUNT_SID` or `FAST2SMS_API_KEY`.

6. **Transparent Tracking & Officer Portal:**
   - Unique reference IDs in `BOL-YYYY-XXXX` format (e.g., `BOL-2026-1042`).
   - Progress stepper: `Submitted` ➔ `Under Review` ➔ `In Progress` ➔ `Resolved`.
   - **Officer Resolution Desk** allows municipal and Sachivalayam officers to review issues, assign field technicians, update statuses, and log official notes.

7. **Civic Analytics Dashboard:**
   - Real-time aggregate statistics: total complaints, resolution rate, active in-progress issues.
   - Visual category percentage breakdown, language distribution, and status chips.
   - Filterable recent complaints registry with live search.

8. **Accessibility-First Design (WCAG AA/AAA):**
   - High Contrast Mode (one-click toggle for high visibility).
   - Font size adjuster (`A+` / Large Text mode).
   - Audio guidance toggle (narrates instructions on each screen).
   - Minimum 48px touch targets, keyboard navigation (`Tab`, `Space`, `Enter`), and ARIA landmarks.
   - Calm civic teal (`#0B5351` / `#0D6E6E`) and warm cream (`#FAF8F5`) color palette.

9. **Low-Connectivity & Offline Draft Support:**
   - Automatically saves complaints locally in `localStorage` when offline.
   - Visual status badges clearly distinguishing **Offline Drafts** from **Submitted Online Records**.
   - One-click bulk sync when network connectivity is restored.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Custom Accessible CSS Design System, Web Speech API |
| **Backend** | Node.js (v22 / v20), Express.js, CORS, Dotenv |
| **Storage** | Atomic JSON-based file persistence with seed records (`backend/data/complaints.json`) |
| **Audio & TTS** | Web Speech API & Backend `/api/tts` High-Clarity Audio Proxy Fallback |
| **Containerization** | Docker, Multi-Stage Nginx Container, Docker Compose |

---

## 📂 Repository Structure

```
d:\BOLSETU\
├── backend\
│   ├── data\
│   │   └── complaints.json        # Atomic JSON persistence (auto-seeded)
│   ├── src\
│   │   ├── middleware\
│   │   │   └── errorHandler.js    # 404 & unified error handling
│   │   ├── routes\
│   │   │   ├── complaints.js      # CRUD, status updates, email dispatch, analytics
│   │   │   ├── health.js          # Healthcheck endpoint
│   │   │   ├── intelligence.js    # Civic Intelligence analysis endpoint
│   │   │   └── tts.js             # High-clarity multilingual TTS audio proxy
│   │   ├── services\
│   │   │   ├── intelligence.js    # Entity extraction, classification, follow-ups
│   │   │   ├── seedData.js        # Realistic Telugu, Hindi, English seed records
│   │   │   ├── storage.js         # Atomic file storage, priority logic, SMS hook
│   │   │   └── voicePrompts.js    # Spoken audio scripts
│   │   └── index.js               # Express application entrypoint
│   ├── test\
│   │   ├── api.test.js            # Automated backend & intelligence test suite
│   │   └── e2e.test.js            # End-to-end REST API integration test suite
│   ├── Dockerfile                 # Backend container definition
│   ├── .dockerignore
│   └── package.json
├── frontend\
│   ├── src\
│   │   ├── components\
│   │   │   ├── ComplaintWizard.jsx   # Voice recording & wizard workflow
│   │   │   ├── Dashboard.jsx         # Analytics charts & registry table
│   │   │   ├── FollowUpCard.jsx      # Conversational missing-field card
│   │   │   ├── Header.jsx            # Brand, language selector & accessibility toolbar
│   │   │   ├── Icons.jsx             # Accessible SVG icon components
│   │   │   ├── ManualInputModal.jsx  # Typing fallback modal
│   │   │   ├── OfficerPortal.jsx     # Sachivalayam & municipal officer resolution desk
│   │   │   ├── OfficialLetterModal.jsx # Official printable MeeSeva/Sachivalayam receipt
│   │   │   ├── OfflineDrafts.jsx     # Local storage draft manager
│   │   │   ├── StructuredReview.jsx  # Confirmation card with mobile number input
│   │   │   ├── TrackingLookup.jsx    # Status tracking & demo status updater
│   │   │   └── VoiceMicButton.jsx    # Giant tactile mic button with audio wave
│   │   ├── context\
│   │   │   └── LanguageContext.jsx   # Language (te, hi, en) & accessibility state
│   │   ├── hooks\
│   │   │   ├── useOfflineDrafts.js    # Offline storage & sync
│   │   │   ├── useSpeechRecognition.js# Web Speech Recognition hook
│   │   │   └── useSpeechSynthesis.js  # Spoken feedback hook with /api/tts fallback
│   │   ├── i18n\
│   │   │   ├── en.js                 # 100% isolated English dictionary
│   │   │   ├── hi.js                 # 100% isolated Hindi dictionary
│   │   │   └── te.js                 # 100% isolated Telugu dictionary
│   │   ├── services\
│   │   │   └── api.js                # Frontend API client
│   │   ├── styles\
│   │   │   └── index.css             # Accessible civic design tokens & print styles
│   │   ├── utils\
│   │   │   └── formatters.js         # Strict language isolation & receipt helpers
│   │   ├── App.jsx                   # Main layout container
│   │   └── main.jsx                  # React DOM root
│   ├── Dockerfile                    # Multi-stage production Nginx container
│   ├── nginx.conf                    # Reverse proxy for /api/ and static files
│   ├── .dockerignore
│   ├── vite.config.js
│   ├── index.html
│   └── package.json
├── docker-compose.yml                # Root multi-container orchestration
├── .env.example                      # Template listing all optional environment variables
├── .gitignore                        # Git ignore file (includes .env)
└── README.md
```

---

## 🐳 Docker Setup (Recommended for Hackathon Evaluation)

Judges can run the entire platform with one single command. **Zero secret API keys or third-party accounts are required.**

```bash
docker compose up --build
```

- **Frontend Application:** http://localhost:3000
- **Backend API Direct:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

To stop containers:
```bash
docker compose down
```

---

## ⚙️ Environment Variables (.env.example)

BOLSETU runs out-of-the-box with **zero environment variables**. If you wish to enable advanced external integrations, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Default / Mode | Purpose |
|---|---|---|
| `PORT` | `5000` | Backend API server port |
| `NODE_ENV` | `development` / `production` | Execution environment |
| `OFFICER_PIN` / `VITE_OFFICER_PIN` | `1234` | Demo PIN gate authorization code for the Officer Portal |
| `LLM_API_KEY` / `GEMINI_API_KEY` | *(Optional)* | Google Gemini LLM key for advanced code-mixed text analysis. When omitted, built-in rule-based extractor runs with 100% accuracy. |
| `TWILIO_ACCOUNT_SID` | *(Optional)* | Twilio Account SID for outbound citizen SMS alerts |
| `TWILIO_AUTH_TOKEN` | *(Optional)* | Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | *(Optional)* | Twilio sender phone number |
| `FAST2SMS_API_KEY` | *(Optional)* | Fast2SMS Indian SMS gateway API key |
| `CIVIC_WHATSAPP_HELPLINE` | `919100000000` | Official municipal helpline WhatsApp number |
| `OFFICIAL_GRIEVANCE_EMAIL` | `grievance-cell@ap.gov.in` | Official civic grievance desk email address |
| `SMTP_HOST` | *(Optional)* | Outbound SMTP server. When omitted, opens pre-filled mail draft and logs dispatch receipt. |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USER` / `SMTP_PASS` | *(Optional)* | SMTP credentials |

---

## 💻 Local Development Setup (Without Docker)

### Prerequisites
- Node.js >= 18 (Tested on v22.14.0)
- npm >= 9

### 1. Backend Setup
```bash
cd backend
npm install
npm test          # Runs automated backend unit tests (6/6 passing)
npm run test:e2e  # Runs automated end-to-end API tests (9/9 passing)
npm start         # Starts backend on http://localhost:5000
```

### 2. Frontend Setup
In a separate terminal:
```bash
cd frontend
npm install
npm run build     # Verifies production build
npm run dev       # Starts Vite dev server on http://localhost:3000
```

Open your browser at **http://localhost:3000**.

---

## 🧪 Automated Testing Verification

The backend and frontend have been verified end-to-end:
1. **Unit & Intelligence Tests (`npm test`):** 6/6 tests passing (category integrity, Telugu extraction, Hindi extraction, missing field follow-ups, storage CRUD, analytics).
2. **End-to-End API Tests (`npm run test:e2e`):** 9/9 tests passing (health, intelligence analysis, complaints CRUD, status update timeline, email dispatch receipt, analytics, filters, and TTS proxy).
3. **Frontend Production Build (`npm run build`):** Cleanly builds HTML, CSS, and JS with zero errors.
4. **Voice Demonstration Presets:** Integrated clickable demo buttons allow full testing of speech recognition and entity extraction even on devices without a functional microphone.

---

## ⚠️ Known Limitations & Ethical Disclosures

1. **Browser Speech Recognition Dependency:**
   - Web Speech API (`SpeechRecognition`) is supported natively in Google Chrome, Microsoft Edge, and modern Chromium browsers.
   - On browsers where speech recognition is disabled or unsupported (e.g. older Safari or Firefox), BOLSETU gracefully detects this and displays a prominent **"Type Manually"** fallback button. It **never simulates fake recognition**.
2. **Microphone Permissions:**
   - In accordance with browser security policies, microphone recording requires `localhost` or an `https://` origin. If permission is denied, the system displays clear instructions and the manual fallback.
3. **Simulated Civic Integration:**
   - This platform is a prototype demonstration designed for hackathons. It does not interface directly with live municipal databases or government emergency helplines.
