# Rowing Tracker

Rowing Tracker helps indoor rowers review their SmartRow training history, compare workouts and track changes in technique. A rower can start with one workout export and add stroke data or a camera recording for a closer look.

## Distribution and AI policy

The complete application is open source under [GPL-3.0-only](../LICENSE). The source version will always be free and includes every feature. It runs locally at `localhost:3000` with the [source installation](../README.md#installation).

The planned one-click installer packages the same local app for a one-time purchase. Pricing, storefront and delivery method are still undecided. The purchase covers packaging and installation.

Both distributions use **bring your own key (BYOK)**. Each rower enables cloud AI and enters their own OpenAI API key in Settings. OpenAI runs inference and bills that rower's OpenAI account directly. Rowing Tracker does not supply or bill inference or bundle AI credits. Without a personal key, OpenAI features are off. Imports, statistics and webcam posture tracking work independently of OpenAI.

The key field must be available in both distributions. Today the source build needs `NEXT_PUBLIC_AI_MODE=personal` to expose it. The installer must expose the same setting before release. See [AI Settings](user-guide/11-settings.md#ai-settings).

## What rowers can do

- Import a SmartRow workout list as CSV, then add per-stroke data from an individual CSV or a detailed ZIP. Optional SmartRow sync signs in to the web portal and downloads those exports. [Sync and import](user-guide/09-sync.md)
- Compare pace, power, volume and consistency across workouts. Inspect stroke-level charts, personal records and awards. [Analytics](user-guide/02-analytics.md) · [Session details](user-guide/03-sessions.md) · [Personal records](user-guide/05-personal-records.md)
- Follow a training plan, mark sessions complete and track posture goals. A template works without a key. AI-generated plans use the rower's key. [Training plans](user-guide/06-training-plans.md)
- Capture webcam video and posture locally, replay a stroke and link it to an imported workout. An optional local sidecar supports 3D inputs. [MoCap scope](prd-mocap-posture.md)
- With cloud AI enabled, ask the coach about workouts or generate insights from training data and selected context. [AI Coach](user-guide/07-ai-coach.md) · [Insights](user-guide/04-insights.md)

## Data controls

The rower's app stores training records in PostgreSQL and capture files in its configured storage. Optional SmartRow sync sends credentials to the app server to sign in to the SmartRow portal. Optional AI requests can include training values, prompts and selected personal context. [Posture data shared with OpenAI](adr/0004-cloud-ai-mocap-payload-tiers.md)

The account summary is a limited JSON download. Keep original training files for reimport. The settings download is a separate file and can contain credentials. [Account summary scope](account-summary-export.md) · [Data Management](user-guide/11-settings.md#data-management)
