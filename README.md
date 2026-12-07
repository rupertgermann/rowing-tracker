![Rowing Tracker Header](docs/images/rowing-tracker_header.png)

# Rowing Tracker

A free, open-source web app that turns your SmartRow workout exports into analytics, training plans, posture analysis and achievements. You host it yourself. This app was completely written by AI.

If you row with a SmartRow, export your workouts from smartrow.fit. Upload the session-list CSV to import session summaries. For stroke-by-stroke data, upload the detailed ZIP. You can track your trends and personal records in one place.

**[Project website](https://rupertgermann.github.io/rowing-tracker/)**: demo video, screenshots and every feature on one page.

![Rowing Tracker dashboard with total distance, time, pace and power, streaks and a monthly comparison](docs/user-guide/images/01-dashboard.png)

Rowing Tracker is an independent project. It is not affiliated with, endorsed by or supported by SmartRow or WaterRower.

## Overview

Rowing Tracker is a modern, AI-powered web app built specifically for rowers who use SmartRow equipment. You upload the CSV or ZIP export from SmartRow (an automated sync is available as an option), and the app turns your workouts into deep analytics, personalized AI training plans, automated coaching insights, and motion-capture posture analysis. Each rower gets a private workspace with data stored in PostgreSQL (local or Supabase) and isolated by authenticated user.

For a screenshot-based explanation of every module and interactive control, see the [complete user guide](docs/user-guide/README.md).

## Features

### 🤖 AI-Powered Intelligence

- **AI Coach with Memory**: Chat with an intelligent rowing coach that remembers your conversation history, analyzes your training data, and references uploaded documents (PDFs, images) to provide personalized advice
- **Organized Conversations**: Filter chat sessions by type (regular chats vs. chart explanations) with visual indicators and quick navigation back to analyzed charts
- **Tool-Enabled Conversations**: The AI can automatically call tools like `get_sessions`, `get_achievements`, and `get_memory_documents` to fetch your workout history, streak progress, awards, and uploaded PDFs/images without you leaving the chat
- **AI Training Plans**: Generate fully personalized, multi-week training programs based on your fitness level, goals, and rowing history—or choose from proven templates
- **AI Performance Insights**: Receive automated, data-driven insights about your workouts, trends, and areas for improvement directly in your dashboard with archive search functionality
- **AI Personal Context**: Write a personal description or select documents from your memory to automatically create a system prompt addition that keeps your health considerations, limitations, and goals in mind across the AI Coach, training plans, and insights
- **Configurable AI System Prompts**: Fine-tune the base system prompt, chat prompt, training plan prompt, and insights prompt from the Settings → Advanced Configuration panel with one-click "reset to default" controls

### 📊 Analytics & Tracking

- **Dashboard**: Comprehensive overview with key metrics, volume charts, and trend analysis
- **Advanced Analytics** (`/analytics`): Detailed breakdown of performance, split trends, stroke rate, consistency score, and training adherence with a uniform legend (teal dot = individual sessions, orange line = 10-session moving average) and synchronized global smoothing controls
- **Insights View** (`/insights`): Dedicated page for browsing, filtering, archiving, and giving feedback (`helpful` / `not_helpful` / `action_taken`) on AI-generated performance insights, with full-text search across the archive
- **Interactive Chart Explanations**: Click "Explain" on any chart (analytics page AND session details) to get AI-powered analysis—explanations are cached server-side via `ChartExplanation`, displayed in tooltips for quick reference, and offer "Back to chart" navigation
- **Time-Range Aware Explanations**: Analytics chart explanations are cached per time range—switching between "Last 7 days" and "Last 30 days" yields separate, context-appropriate AI analyses
- **Structured AI Explanations**: Chart explanations follow a clear format: "Why This Chart Matters" (practical value), "What I See In Your Data" (patterns/trends), and "What This Means For You" (actionable insights)
- **Performance Correlations**: Scatter plots showing relationships between power/pace, stroke rate/pace, duration/distance, energy/duration, with Split Time always-on as a permanent correlation chart
- **Sessions List**: Browse, filter, and sort all your rowing sessions with advanced search
- **Session Details**: Deep dive into individual workout metrics with interactive charts and AI explanations across all analysis modules:
  - *Overview*: Power & Stroke Rate
  - *Performance Graphs*: Pace Analysis, Work per Stroke, Stroke Length, Heart Rate
  - *Segments*: Segment Analysis (100m/500m), Rolling Power Average, Rolling Split Average
  - *Deep Analysis*: Power Distribution, Rhythm Distribution, Rate vs Power, Rate vs Split
- **Stroke-by-Stroke Analysis**: Stroke data parsed from SmartRow detailed CSVs is persisted with each session, unlocking power/rhythm distributions, stroke-length consistency, technique maps, and a pre-computed `consistencyScore` per session
- **Personal Records**: Automatic tracking of best times and performances across all distances

#### Analytics charts

![Consistency score over time](docs/images/charts/analytics-consistency-score-over-time.png)\
*Workout scores track stroke consistency over time on a 0 to 100 scale, with higher scores indicating steadier strokes.*

<details>
<summary>More analytics charts</summary>

**Workout trends**

![Average pace over time](docs/images/charts/analytics-average-pace-over-time.png)\
*The chart plots each workout's average time per 500 meters by date, with lower times indicating a faster pace.*

![Average power over time](docs/images/charts/analytics-average-power-over-time.png)\
*The line tracks average power in watts across workout dates.*

![Stroke rate over time](docs/images/charts/analytics-stroke-rate-over-time.png)\
*The line tracks each workout's average cadence in strokes per minute.*

![Energy burned over time](docs/images/charts/analytics-energy-over-time.png)\
*The chart tracks estimated calories burned per workout over time.*

![Workout duration over time](docs/images/charts/analytics-duration-over-time.png)\
*The chart plots workout duration in minutes by date.*

![Distance over time across workouts](docs/images/charts/analytics-distance-over-time.png)\
*The line shows how far you rowed in each workout, ordered by date.*

**Posture**

![Posture fault frequency with counts for the recorded session](docs/images/charts/analytics-posture-fault-frequency.png)\
*Per-session counts show how often the motion capture analysis detected each posture fault.*

**Performance correlations**

![Split time over date, colored by stroke rate](docs/images/charts/analytics-split-time-over-date-lower-is-better.png)\
*The chart plots workout split times by date, colors each dot by stroke-rate band, and adds a three-session moving average.*

![Power vs pace](docs/images/charts/analytics-power-vs-pace.png)\
*Each dot compares a workout's average power with its average time per 500 meters.*

![Stroke rate vs pace](docs/images/charts/analytics-stroke-rate-vs-pace.png)\
*Each dot pairs a workout's average stroke rate with its average time per 500 meters.*

![Duration vs distance](docs/images/charts/analytics-duration-vs-distance.png)\
*Each dot compares how long a workout lasted with the distance rowed.*

![Energy vs duration](docs/images/charts/analytics-energy-vs-duration.png)\
*Each dot shows a workout's estimated calories burned and how long it lasted.*

![Power vs stroke rate](docs/images/charts/analytics-power-vs-stroke-rate.png)\
*Each dot pairs a workout's average stroke rate with its average power in watts.*

![Distance vs power](docs/images/charts/analytics-distance-vs-power.png)\
*Each dot compares the total distance and average power for one workout.*

</details>

#### Session detail charts

![Power and stroke rate over the distance of one workout](docs/images/charts/session-power-and-stroke-rate.png)\
*The two lines track power in watts and stroke rate in strokes per minute over the distance rowed.*

<details>
<summary>More session detail charts</summary>

**Performance Graphs**

![Actual and average split in the pace analysis](docs/images/charts/session-pace-analysis.png)\
*The chart compares actual and average split times during the workout, both measured as time per 500 meters.*

![Energy expended per stroke](docs/images/charts/session-work-per-stroke.png)\
*The chart shows the work performed on each stroke, measured in joules.*

![Boat distance per stroke](docs/images/charts/session-distance-per-stroke.png)\
*Each point shows how many meters the boat traveled on that stroke.*

Heart Rate Response appears when the workout includes heart-rate data.

**Segments**

![Average power and split for each 100-meter segment](docs/images/charts/session-100m-segment-analysis.png)\
*Bars show average power in each 100-meter segment, and the line shows the corresponding average split time.*

![Five-stroke and ten-stroke rolling power averages](docs/images/charts/session-rolling-power-average.png)\
*Two rolling averages show how power changes across five- and ten-stroke windows.*

![Five-stroke and ten-stroke rolling split averages](docs/images/charts/session-rolling-split-average.png)\
*Two rolling averages show how split time changes across five- and ten-stroke windows.*

**Deep Analysis**

![Distribution of strokes by power zone](docs/images/charts/session-power-distribution.png)\
*Each bar counts how many strokes fell within a given range of watts.*

![Rhythm distribution by strokes per minute](docs/images/charts/session-rhythm-distribution.png)\
*Each bar counts how many strokes occurred at a given stroke rate.*

![Stroke rate vs power](docs/images/charts/session-rate-vs-power.png)\
*Each dot pairs one stroke's cadence in strokes per minute with its power in watts.*

![Stroke rate vs split](docs/images/charts/session-rate-vs-split.png)\
*Each dot pairs one stroke's cadence with its split time per 500 meters.*

</details>

### 🔐 Multi-User & Authentication

- **Secure Authentication**: Email/password login with email verification (double opt-in)
- **Magic Link Login**: Passwordless authentication via email
- **Google OAuth**: Optional sign-in with Google (when configured)
- **User Profiles**: Manage your account, change password, and update profile information
- **Data Isolation**: Each user's data is completely isolated and private

### Data Import & Sync

- **CSV Drag-and-Drop**: Manual upload of any SmartRow CSV (sessions list or detailed stroke export)
- **ZIP Batch Import**: Upload the SmartRow archive ZIP to import many detailed-stroke sessions at once with progress reporting
- **Automated SmartRow Sync (optional, at your own risk)**: One-click sync from `smartrow.fit` directly inside `/sync`. A server-side Playwright session logs in with stored credentials, exports the workouts list (CSV) and the detailed-stroke archive (ZIP), and imports both in a single pass
- **Duplicate-Safe Imports**: Sessions are deduplicated by `(userId, timestamp, distance)`; existing sessions are updated, not duplicated
- **Lean Session Loading**: Session lists use `/api/sessions/list` without stroke rows and include `strokeDataCount`; detail pages fetch full stroke data on demand through `/api/sessions?id=<sessionId>`
- **Last-Sync Timestamp**: SmartRow credentials and the most recent sync time are stored in browser settings (`localStorage`), not in the database.

### 💾 Data & Storage

- **PostgreSQL Database**: Robust, scalable data storage with full ACID compliance via Prisma
- **Local Development**: Docker-based PostgreSQL plus Mailpit for SMTP
- **Cloud Ready**: Supabase (pooler + direct URL) supported for production
- **Memory System**: Upload and store PDFs and images for AI analysis; files are kept on disk and referenced by `MemoryDocument.filePath`. Deployments need persistent disk storage for these uploads.
- **Mocap Storage**: Recorded video and the `PoseFrameStream` binary blob are stored side-by-side on the same backend (local `storage/` directory or Vercel Blob), referenced by `MocapSession.videoStoragePath` and `MocapSession.poseStreamPath`. Cloud uploads store ordered chunks and a small index; reads expose one logical file without rewriting earlier chunks during capture.
- **Session Cache Invalidation**: Rowing-session mutations bump `UserSettings.sessionsRevision`; client caches use the revision plus row count to reuse lean lists safely and hydrate detail data only when needed
- **Data Privacy**: Workout data, mocap video, and pose data are scoped by user ID. User-provided AI keys are stored in browser `localStorage`.

### 🎨 User Experience

- **Dark Theme**: Modern, easy-on-the-eyes interface
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Local Caching**: Some previously loaded data can be read from browser caches. Authentication, imports, saves, and AI features require connectivity.
- **Rich Tooltips**: AI explanations display in beautifully formatted tooltips with markdown rendering, responsive sizing, and smooth scrolling
- **Smart Navigation**: "Back to chart" links from chat explanations navigate directly to the source chart (both analytics and session detail pages) with automatic scroll-to-view

### 🏅 Gamification & Motivation

- **Dynamic Awards System**: Earn achievements for session milestones (First Splash, Century Club, Year of Rowing), total distance (Million Meter Club), streaks, duration, power output, pace improvements, and more
- **Improvement Awards**: Track percentage gains in power (up to +100% Double Power) and pace compared to a baseline computed from the first 3 valid sessions
- **Streak Milestones**: Notifications for 7-, 14-, 21-, 45-, 60-, and 100-day streaks
- **AI Award Suggestions**: The AI proposes custom awards (`AIAwardSuggestion`) with structured criteria; once approved they auto-evaluate against your data
- **Generated Achievement Stories & Art**: Each unlocked award gets an AI-written story and optional generated image (`GeneratedAchievement`), with a configurable `colorPalette` for the artwork
- **Live Award Notifications**: Animated overlays the moment a new achievement unlocks
- **High-Tier Stretch Goals**: Long-term achievements including 750k meters, 1 Million meters, 100 hours rowing, 300W power, and sub-1:35/500m pace

### 🎥 Motion-Capture & Posture Analysis (Mocap)

- **Browser-Based Capture** (`/mocap`): Single-webcam recording with in-browser MediaPipe Pose Landmarker running in a Web Worker. Zero install, no cloud upload of video by default.
- **Multi-Camera Sidecar Capture**: Optional freemocap sidecar on localhost (default port `8765`) provides `sidecar-3d` capture with `world-mm-3d` keypoints, `cameraCount`, `calibrationId`, and `reprojectionErrorMm` quality data.
- **Capture Perspectives**: Browser sessions use `side-left` or `side-right`; sidecar sessions use `sidecar-3d`. Metrics that need multi-camera geometry are marked as `requires-multi-cam` on side-view captures instead of being estimated.
- **Record-Only Capture**: Browser sessions can persist video without a pose stream. Record-only sessions finalize with `analysisMode: "record-only"` and cannot be linked or reanalyzed until pose data exists.
- **Per-Session Calibration**: Browser capture stores catch and finish reference frames on the `MocapSession`. Sidecar capture stores the sidecar's Charuco `calibrationId` for traceability.
- **Pose Frame Stream**: A versioned binary `PoseFrameStream` blob is appended in chunks via `POST /api/mocap/sessions/:id/pose-stream`. v1 stores normalized 2D `{x, y, confidence}` frames; v2 stores sidecar `world-mm-3d` `{x, y, z, confidence}` frames.
- **Guarded Lifecycle**: `MocapSession.status` moves through `capturing`, `analyzing`, and `ready`. Finalize, link, unlink, and reanalysis routes use guarded transitions and return normalized `{ ok, analysisMode, strokeMetricCount, faultCount }` responses on success.
- **Stroke Segmentation**: `pose-segmented` boundaries are computed from the pose stream. Linking a `MocapSession` to a `RowingSession` re-segments atomically to `csv-aligned` using SmartRow `StrokeData`.
- **Posture Fault Catalog**: Side-view rules emit `rounded_back_at_catch`, `early_arm_bend`, `back_opens_before_legs_drive`, `excessive_layback`, and `slow_recovery_ratio`. Sidecar 3D metrics surface lateral asymmetry, knee-track deviation, and shin-angle data where available.
- **Configurable Thresholds**: Conservative hand-coded defaults (`postureThresholdsV1`) with auto-migration on version bumps; user customization stored in `UserSettings.postureThresholds` is preserved (`userOverridden: true`).
- **Live Coaching Cues**: Post-stroke cues (≤ 1 s after the stroke completes) via the `LiveCoachingEngine`, with optional spoken audio (`speakCue`) and configurable verbosity in `UserSettings.mocapPreferences`.
- **Auto-Link on CSV Import**: When a CSV import produces a `RowingSession` whose timestamp overlaps a `MocapSession` capture window by ±2 minutes, the user is prompted to link them. Linking is bidirectional, exclusive, and reversible (`/unlink` endpoint).
- **Re-Analysis Endpoint**: `POST /api/mocap/sessions/:id/reanalyze` re-runs the segmenter, metrics calculator, and fault detector with current rules so old sessions use current thresholds.
- **Cloud-AI Payload Tiers**: AI gets a `PostureFault` summary by default; per-stroke metrics are opt-in via `UserSettings.mocapDetailedAIShare`; raw frames never cross to cloud (see ADR-0004).

## Tech Stack

- **Framework**: Next.js 16 (App Router, React 19)
- **Language**: TypeScript 5
- **Styling**: TailwindCSS 4
- **Components**: shadcn/ui (Radix UI primitives)
- **Charts**: Recharts 3
- **Animations**: Framer Motion
- **Markdown**: react-markdown + remark-gfm + Shiki for code highlighting
- **AI Integration**: OpenAI API (chat, image generation, condensation prompts)
- **Authentication**: NextAuth.js v4 (Credentials, Email magic link, optional Google OAuth)
- **Database**: PostgreSQL with Prisma v7 and `@prisma/adapter-pg`
- **State Management**: Zustand with persist middleware
- **Storage**:
  - PostgreSQL for user data, sessions, plans, achievements, mocap rows
  - File system for award images and memory documents; file system or Vercel Blob via `@vercel/blob` for mocap video, pose streams, and avatars
- **Pose Estimation**: `@mediapipe/tasks-vision` Pose Landmarker, Web Worker, WASM; optional freemocap sidecar via localhost HTTP/WebSocket contract
- **CSV / ZIP Parsing**: `papaparse`, `jszip`
- **PDF Extraction**: `unpdf`
- **SmartRow Automation**: `playwright` (server-side login + export download for `/api/smartrow/sync`)
- **Email**: Nodemailer with Mailpit (local) or SMTP (production)
- **Rate Limiting**: Upstash Redis for API protection
- **Validation**: Zod
- **Development**: Docker Compose for local services

## Quick Start

### Prerequisites

- Node.js 24+
- npm 10.8+
- Docker & Docker Compose (for local development)
- OpenAI API Key (optional, for AI features)
- PostgreSQL database (local via Docker or Supabase)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rupertgermann/rowing-tracker
   cd rowing-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure:
   - `DATABASE_URL` - PostgreSQL connection string
   - `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for local)
   - `NEXT_PUBLIC_AI_MODE=personal` - Exposes the personal API key setting. For optional AI features, set this before starting the dev server or building the app.
   - `EMAIL_SERVER` - SMTP server for emails (smtp://localhost:1025 for local)
   - `EMAIL_FROM` - Sender email address
   - `UPSTASH_REDIS_REST_URL` - Upstash Redis URL (optional, for rate limiting)
   - `UPSTASH_REDIS_REST_TOKEN` - Upstash Redis token (optional, for rate limiting)

4. **Start local services (PostgreSQL + Mailpit)**
   ```bash
   npm run db:start
   ```
   This starts:
   - PostgreSQL on port 55432
   - Mailpit SMTP on port 1025
   - Mailpit Web UI on http://localhost:9025

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

8. **Create an account**
   - Click "Register" to create your account
   - Check Mailpit (http://localhost:9025) for verification email
   - Click the verification link
   - Sign in with your credentials

9. **Configure AI (Optional)**
   - Open **Settings → AI Settings** and turn on **Enable Cloud AI Features**.
   - Enter your own OpenAI API key. OpenAI bills your account directly for requests such as chat, insights, and training plans.
   - Add your Personal Context to inform the AI about medical conditions, preferences, or goals
   - Customize the AI prompts (base, chat, training plan, insights) in Advanced Configuration with one-click "reset to default"

10. **Configure SmartRow Auto-Sync (Optional)**
    - Read the note under [Importing Your SmartRow Data](#importing-your-smartrow-data) first
    - Go to Settings → SmartRow
    - Enter your `smartrow.fit` email and password (stored per-user in `UserSettings.smartRowSettings`)
    - Visit `/sync` and click **Sync Now** to pull all workouts in one pass

11. **Promote a User to Admin (Optional)**
    ```bash
    npm run admin:promote -- <email>
    ```
    Admin users see the **Admin Panel** entry in the user menu and can access `/admin` to manage other users.

## Importing Your SmartRow Data

The `/sync` page offers three import paths. All three deduplicate against existing sessions and update changed records in place.

### 1. Manual CSV Upload

Export your workouts on smartrow.fit, then drag-and-drop the CSV onto `/sync` or click to browse. Both the workouts-list CSV and individual detailed-stroke CSVs are accepted.

### 2. ZIP Batch Upload

Drop the SmartRow archive ZIP onto `/sync` to import many detailed-stroke sessions at once with progress reporting (`ZipProcessProgress`).

### 3. Automated Sync from smartrow.fit (optional, at your own risk)

The sync logs in to smartrow.fit with your own account and downloads the same two export files for you. This project has no permission from SmartRow for automated access. Check SmartRow's terms yourself before you use it. Uploading the files by hand gives you the same data.

1. Save your SmartRow credentials in **Settings → SmartRow**.
2. Open `/sync` and click **Sync Now**.
3. The server runs a Playwright session against `https://smartrow.fit/my-workouts/`, downloads the workouts CSV and the detailed-stroke ZIP, and imports both. The `lastSync` timestamp is updated on completion.

### CSV Format Requirements

SmartRow CSV exports use:
- **Delimiter**: Semicolon (`;`)
- **Decimal Format**: Comma (`,`) — European format
- **Timestamp**: `YYYY-MM-DD HH:MM:SS.mmm` (UTC)
- **Time Field**: Seconds

### Required Columns (workouts list)

- Time stamp (UTC)
- Distance (m)
- Time (seconds)
- Energy (kCal)
- Stroke count (#)
- Average power (W)
- Maximum power (W)
- Average split (s) — per 500m
- Minimum split (s)
- Average stroke rate (SPM)
- Maximum stroke rate (SPM)

### Detailed-Stroke CSV

Detailed-stroke files (one per session, contained in the SmartRow ZIP) are parsed by `src/lib/strokeParser.ts` into `StrokeData` rows. They drive stroke-by-stroke analysis and the precomputed `consistencyScore` on `RowingSession`.

## Deployment

### Supabase (Production)

1. **Create a Supabase project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and database password

2. **Configure environment variables**
   ```bash
   # In your .env or deployment platform
   DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
   NEXTAUTH_SECRET="your-production-secret"
   NEXTAUTH_URL="https://yourdomain.com"
   EMAIL_SERVER="smtp://your-smtp-server:587"
   EMAIL_FROM="noreply@yourdomain.com"

   # Rate Limiting (recommended for production)
   UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
   UPSTASH_REDIS_REST_TOKEN="your-upstash-token"
   ```

3. **Run migrations**
   ```bash
   npm run db:migrate
   ```

4. **Deploy to Vercel/Netlify**
   - Connect your repository
   - Add environment variables
   - Deploy!

### Database Management

Available npm scripts:

```bash
# Start local Docker services (PostgreSQL + Mailpit)
npm run db:start

# Stop local Docker services
npm run db:stop

# Generate Prisma client
npm run db:generate

# Run migrations (development)
npm run db:migrate

# Run migrations (production)
npm run db:migrate:deploy

# Reset database (WARNING: deletes all data)
npm run db:reset

# Seed database (where a seed is configured)
npm run db:seed

# Open Prisma Studio (database GUI)
npm run db:studio

# Push schema without migration (dev only)
npm run db:push

# Promote a user to admin
npm run admin:promote -- <email>

# Backfill consistencyScore for existing sessions (one-off)
npx tsx scripts/backfill-consistency.ts
```

## Architecture Overview

```
rowing-tracker/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── dashboard/             # Main dashboard
│   │   ├── analytics/             # Advanced analytics page
│   │   ├── sessions/              # Session list and detail pages
│   │   ├── prs/                   # Personal records & achievements
│   │   ├── plans/                 # AI training plans
│   │   ├── chat/                  # AI Coach chat
│   │   ├── insights/              # AI insights archive & feedback
│   │   ├── mocap/                 # Webcam capture + posture replay
│   │   ├── sync/                  # SmartRow sync, CSV/ZIP upload
│   │   ├── profile/               # User profile
│   │   ├── settings/              # App settings (AI, SmartRow, posture, ...)
│   │   ├── admin/                 # Admin user management (admin role only)
│   │   ├── auth/                  # Login, register, verify-email, reset
│   │   ├── api/                   # API routes (NextAuth, sessions, mocap, smartrow, ...)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/               # Reusable UI components (shadcn/ui + custom)
│   ├── hooks/                    # Custom React hooks
│   ├── lib/                      # Utilities & services
│   │   ├── auth.ts               # NextAuth configuration
│   │   ├── db/prisma.ts          # Prisma client singleton
│   │   ├── services/             # Service singletons
│   │   ├── mocap/                # Pose source, frame stream, analysis pipeline, coaching
│   │   │   ├── browserPoseSource.ts
│   │   │   ├── poseFrameStream.ts
│   │   │   ├── poseWorker.ts
│   │   │   ├── analysis/         # Pure functions: segmenter, metrics, fault detector, thresholds
│   │   │   └── coaching/         # LiveCoachingEngine, CoachingAdvisor, cue audio
│   │   ├── csvParser.ts
│   │   ├── strokeParser.ts
│   │   ├── zipParser.ts
│   │   ├── awards.ts
│   │   └── ...
│   ├── types/                    # TypeScript type definitions
│   └── middleware.ts             # Auth + admin route guards
├── prisma/                       # Database schema & migrations
│   └── schema.prisma
├── scripts/                      # One-off operational scripts
│   ├── promote-admin.ts
│   └── backfill-consistency.ts
├── tests/                        # Unit + Playwright e2e tests
│   ├── *.test.ts                 # tsx --test
│   ├── fixtures/mocap/           # Pose-frame fixtures
│   └── e2e/                      # Playwright specs
├── docs/
│   ├── DATABASE_SCHEMA.md
│   ├── design-system.md
│   ├── prd.md
│   ├── prd-mocap-posture.md      # Mocap PRD + locked decisions
│   ├── sidecar-local-setup.md    # Local freemocap sidecar setup and mock
│   ├── adr/                      # Architecture Decision Records (0001–0005)
│   ├── agents/                   # Agent docs (issue tracker, triage labels, domain)
│   └── csvs/                     # Sample SmartRow CSVs
├── GLOSSARY.md                   # Domain glossary
├── AGENTS.md                     # Engineering rules
└── docker-compose.yml            # Local PostgreSQL & Mailpit
```

### Data Flow

1. **Authentication**: User registers/logs in → NextAuth validates (Credentials / Email magic link / Google OAuth) → JWT session created with `id` and `role`
2. **Import**:
   - **Sync**: `/api/smartrow/sync` runs Playwright against smartrow.fit → returns CSV + base64 ZIP → client parses with papaparse / jszip → saved to PostgreSQL
   - **Manual**: User drops CSV/ZIP → client-side validation → saved to PostgreSQL
3. **Mocap Capture**: Browser webcam or freemocap sidecar → chunked HTTP uploads of video and `PoseFrameStream` → guarded finalize → pose-segmented metrics and faults for analyzable captures, or `record-only` for video-only captures
4. **Storage**:
   - User data, sessions, plans, mocap rows → PostgreSQL via Prisma
   - Award images and memory documents → persistent file system; mocap video, pose streams, and avatars → file system or Vercel Blob
   - Client rowing-session state → Zustand store for local UI state; RowingSession persistence runs through API/service helpers
5. **Display**: Session lists use `/api/sessions/list` with `strokeDataCount`; detail views hydrate full `StrokeData` through `/api/sessions?id=<sessionId>`; cache busts via `UserSettings.sessionsRevision` / `insightsRevision`
6. **Analysis**: Real-time PR calculations, trend analysis, consistency score, posture metrics, fault counts
7. **AI Features**: Context (sessions, achievements, memory documents, posture summary) retrieved from database → personal context injected from `UserSettings.userProfileContext` → sent to OpenAI → response streamed
8. **Linking**: When a `RowingSession` overlaps a `MocapSession` capture window by ±2 minutes, the user is prompted to link; linking triggers atomic re-segmentation to `csv-aligned`
9. **Data Isolation**: All queries filtered by authenticated user ID; admin endpoints additionally gated via `src/lib/adminAuth.ts`

## Development

### Application CI

The `Application CI` workflow runs on every pull request and push, plus manual dispatch.
Its single job, `Application checks`, installs dependencies on Node 24 (from `.nvmrc`)
and Python 3.12, then runs `npm test`, `npm run lint`, `npx tsc --noEmit`, and
`npm run build`. It uses synthetic configuration, needs no repository secrets or
running database, and does not deploy anything.

The intended required status check is **Application checks**. Repository rules or
branch protection must be configured separately with explicit authorization; this
workflow does not change them. There are no path filters, so the required check
also completes for documentation-only changes.

The existing sidecar release gate remains separate. The application suite includes
synthetic sidecar contracts, but does not run real-camera/FreeMoCap hardware tests,
Playwright browser tests, or disposable-database integration tests. Hardware
qualification stays an explicit separate step (`npm run test:e2e:sidecar-smoke`).

### Available Scripts

**Development:**
- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

**Database:**
- `npm run db:start` — Start PostgreSQL & Mailpit
- `npm run db:stop` — Stop Docker services
- `npm run db:generate` — Generate Prisma client
- `npm run db:migrate` — Run migrations (dev)
- `npm run db:migrate:deploy` — Apply migrations (prod)
- `npm run db:studio` — Open Prisma Studio
- `npm run db:push` — Push schema without migration (dev only)
- `npm run db:seed` — Seed database (when configured)
- `npm run db:reset` — Reset database (destructive)

**Tests:**
- `npx tsc --noEmit` — Run TypeScript validation
- `npm run lint` — Run ESLint across the project
- `npm test` — Run unit tests via `tsx --test tests/*.test.ts`
- `npm run test:e2e` — Run Playwright end-to-end tests in `tests/e2e/`
- `npx tsx --test tests/rowingSessionPersistence.test.ts` — Focused RowingSession list/detail hydration tests
- `npx tsx --test tests/sidecarTracer.test.ts` — Sidecar v2 blob, projection, and sidecar-fault tests
- `npx tsx --test tests/sidecarMockContract.test.ts` — In-process sidecar contract test without hardware
- `npm run test:e2e -- tests/e2e/session-detail-mocap-link.spec.ts` — Session detail, stroke-data hydration, and mocap-link e2e coverage
- `npm run test:e2e -- tests/e2e/mocap-capture.spec.ts` — Browser and sidecar mocap capture e2e coverage
- `env PLAYWRIGHT_SKIP_SERVER=1 npm run test:e2e -- <spec>` — Reuse an already-running dev server for a focused Playwright spec

**Operations:**
- `npm run admin:promote -- <email>` — Promote a user to admin
- `npx tsx scripts/backfill-consistency.ts` — Backfill `consistencyScore` for existing sessions and bump `sessionsRevision` for affected users

### Project Structure

- **App Router**: Uses Next.js 16's App Router for file-based routing
- **Server Components**: Default for better performance
- **Client Components**: Mark with `'use client'` when needed
- **State Management**: Zustand with DB persistence
- **Styling**: TailwindCSS with dark theme support

### Adding Components

```bash
# Add shadcn/ui components
npx shadcn@latest add button card table badge

# Components are added to your components/ directory
```

## Data Model

PostgreSQL with Prisma ORM. Key models:

**User Management:**
- `User` — User accounts with authentication and `role` (`user` / `admin`)
- `Account` — OAuth provider accounts
- `AuthSession` — Active sessions
- `VerificationToken` — Email verification + magic-link tokens
- `PasswordResetToken` — Password reset flow
- `UserSettings` — Preferences, AI config, posture thresholds, mocap preferences, dashboard/sessions/analytics view state, cache-busting revisions. SmartRow credentials remain in browser settings.
- `UserApiKey` — Encrypted per-provider API keys (e.g. OpenAI)

**Rowing Data:**
- `RowingSession` — Workout sessions with metrics and pre-computed `consistencyScore`
- `StrokeData` — Stroke-by-stroke analysis data (with optional `strokeLength`)
- `PersonalRecord` — Best performance per distance

**Mocap (Posture Analysis):**
- `MocapSession` — One capture per session with video + pose stream paths, `source`, `capturePerspective`, calibration frames or `calibrationId`, `cameraCount`, `qualityScore`, and guarded `capturing` / `analyzing` / `ready` status
- `StrokePostureMetric` — Per-stroke posture metrics with `segmentationSource` (`pose-segmented` or `csv-aligned`)
- `PostureFault` — Detected faults with `faultType`, `severity`, `phase`, `evidenceJson`

**Achievements:**
- `EarnedAward` — Unlocked achievements
- `AIAwardSuggestion` — AI-suggested custom awards with structured criteria
- `GeneratedAchievement` — AI-generated story + optional image with `colorPalette`

**Training:**
- `TrainingPlan` — Multi-week training programs with adherence tracking
- `TrainingWeek` — Weekly structure
- `TrainingSession` — Individual planned workouts with target zones
- `TrainingSessionLink` — Links planned sessions to actual `RowingSession` rows

**AI & Memory:**
- `ChatSession` — AI coach conversations grouped by `category` (`chat`, `explanation`, `plan_analysis`, `insight_discussion`)
- `ChatMessage` — Individual messages with optional attachments
- `AIInsight` — Generated performance insights with `priority`, `confidence`, `evidence`, `feedback`
- `MemoryDocument` — Uploaded PDFs / images / training plans / notes referenced by `filePath`
- `ChartExplanation` — Cached chart explanations keyed by `(userId, chartId)`

See `prisma/schema.prisma` for the complete, authoritative schema, and `docs/DATABASE_SCHEMA.md` for the annotated reference.

## Privacy & Data

- **User Isolation**: Each user's data is completely isolated in the database
- **Secure Authentication**: Passwords hashed with bcrypt, JWT sessions
- **Email Verification**: Double opt-in ensures account ownership
- **Data Encryption**: Database and disk encryption depend on the deployment configuration.
- **Privacy First**: Your workout data is never shared with other users
- **Account Data**: Account deletion and a JSON export are available. The export does not include all stored data or uploaded files.
- Both the free source version and the planned one-click installer use **bring your own key (BYOK)**. AI features stay off without the user's own OpenAI API key. Rowing Tracker never provides or bills for inference. [Distribution and AI policy](docs/prd.md#distribution-and-ai-policy)
- The current source build shows the key field in **Settings → AI Settings** when `NEXT_PUBLIC_AI_MODE=personal` is set at build time. This flag is public. Store the API key only in the app's key field. Browser requests and authenticated achievement routes use the caller's key, with no operator key fallback. [Posture data shared with OpenAI](docs/adr/0004-cloud-ai-mocap-payload-tiers.md)
- **Exposure checks**: Verify builds with synthetic canary values only. Real deployment history inspection and key rotation require separate authorization; removing the fallback does not revoke a previously exposed key.

## API Rate Limiting

The app includes built-in rate limiting using [Upstash Redis](https://upstash.com/) to protect against abuse and ensure fair usage.

### Rate Limit Tiers

| Endpoint Type | Limit | Description |
|---------------|-------|-------------|
| **General API** | 100 req/min | Standard API endpoints |
| **Authentication** | 10 req/min | Login, register, password reset |
| **AI/Chat** | 20 req/min | AI coach, chat endpoints |
| **Upload** | 30 req/min | CSV file uploads |
| **Sensitive** | 5 req/min | Account deletion, data export |

### Configuration

Rate limiting is optional but recommended for production. To enable:

1. **Create an Upstash account** at [upstash.com](https://upstash.com)
2. **Create a Redis database** (free tier available)
3. **Add environment variables**:
   ```bash
   UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
   UPSTASH_REDIS_REST_TOKEN="your-token"
   ```

### Behavior

- **When configured**: Requests exceeding limits receive a `429 Too Many Requests` response with `Retry-After` header
- **When not configured**: Rate limiting is disabled (graceful degradation for development)
- **Rate limit headers**: Responses include `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`

### Protected Endpoints

Rate limiting is applied to:
- `/api/auth/register` — Prevents registration spam
- `/api/auth/forgot-password`, `/api/auth/reset-password` — Limits password-reset abuse
- `/api/chat` (POST) — Controls AI usage costs
- `/api/smartrow/sync` — Limits Playwright-driven SmartRow scrapes
- `/api/achievements/story`, `/api/achievements/image` (POST), `/api/achievements/suggestions` — Limits achievement generation
- `/api/user/delete` — Protects account deletion
- `/api/user/export` — Prevents data export abuse

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Copyright (c) 2025–2026 Rupert Germann.

The current Rowing Tracker code is licensed under the GNU General Public License
version 3 only (`GPL-3.0-only`). See [LICENSE](LICENSE) for the full text.
The full app is always free to run from source. A one-click installer with the same features and BYOK policy is planned as an optional one-time purchase. [Distribution plan](docs/prd.md#distribution-and-ai-policy)

## Support

If you encounter any issues:

1. Check that your CSV file matches the required format
2. Ensure all required columns are present
3. Verify Docker services are running (`npm run db:start`)
4. Open an issue on GitHub with details about your problem

---

**Built with ❤️ for the rowing community**
