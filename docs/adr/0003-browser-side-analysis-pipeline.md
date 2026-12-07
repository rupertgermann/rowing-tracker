# ADR-0003 · Compute live browser coaching cues on the device

Accepted on 8 May 2026.

During a webcam capture the browser extracts pose landmarks and detects completed strokes. Per-stroke measurements, faults and cues can then reach the rower without a network round trip. The browser uploads pose and video chunks to the rower's app for persistence. The local sidecar has its own [frame transport](0005-freemocap-sidecar-contract.md).

The server runs the analysis pipeline when it finalizes a pose-backed capture, reanalyzes a saved session, or links or unlinks a rowing workout. A video-only capture finalizes without posture analysis.

| Operation | Boundary used for the saved result |
| --- | --- |
| Finalize pose capture or unlink workout | Strokes segmented from pose frames. |
| Link workout | CSV catch-to-catch windows aligned to the pose stream, with finish derived from tracked pose. |
| Reanalyze | CSV-aligned while linked, pose-segmented otherwise. |

Linked stroke replacements, stroke clearing and workout deletion require an explicit unlink first. This keeps stored measurements consistent with their inputs. Optional OpenAI requests use a separate data-sharing decision. [Lifecycle implementation](../../src/lib/mocap/lifecycle.ts) · [OpenAI payload policy](0004-cloud-ai-mocap-payload-tiers.md)
