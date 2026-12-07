# ADR-0004 · Posture data shared with OpenAI

Accepted on 8 May 2026.

A coach can discuss recurring faults using a count of observations. Explaining one stroke can require joint angles, which disclose more about the rower's movement. Both distributions require the rower's own OpenAI key and explicit cloud AI opt-in. [Distribution and AI policy](../prd.md#distribution-and-ai-policy)

| Data tier | When the app includes it in an OpenAI request |
| --- | --- |
| Tier 1 · Raw capture | Never. Capture video, raw pose frames and keypoint coordinates are excluded. |
| Tier 3 · Summary | With cloud AI enabled, the default posture context includes fault totals and counts by type and severity, quality flags and the session quality score. Session-scoped coach context can also identify the session, capture time, source and perspective. |
| Tier 2 · Per-stroke details | The rower must additionally enable **Posture Analysis Data Sharing** in AI Settings. A detailed context can include the stroke index, segmentation source, back angle at catch, layback angle and recovery-to-drive ratio. The coach tool also has to request stroke metrics. |

These tiers apply to browser and sidecar captures. The allowlist for detailed measurements is the same for both. It excludes raw geometry and the lateral measurements computed by the sidecar. Disabling cloud AI turns off posture sharing with OpenAI. [Payload builder](../../src/lib/mocap/aiPayload.ts) · [AI Settings](../user-guide/11-settings.md#ai-settings)
