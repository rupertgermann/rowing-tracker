# ADR-0005 · FreeMoCap sidecar contract

Accepted on 9 May 2026.

The Python sidecar lets Rowing Tracker consume calibrated 3D data while keeping webcam capture usable without a separate installation. The app can read existing v1 webcam recordings and v2 sidecar recordings through the same pose-stream interface.

## Local connection

The sidecar listens on loopback. The default port is 8765. The app checks readiness before starting a capture and uses the configured browser origin for direct connections. [Installation, modes and troubleshooting](../sidecar-local-setup.md)

| Request | Purpose |
| --- | --- |
| `GET /health` | Read status, frame rate, camera count, calibration identifier, diagnostics, frame schema and contract version. |
| `POST /session/start` | Arm a ready source and return its session ID and any calibration ID supplied for that session. |
| `WS /pose-stream` | Send one schema-v2 message per frame while capturing. |
| `POST /session/stop` | End the active capture. |

The app expects contract version 1 and frame schema 2. A Python frame carries `schema_version`, `frame_index`, `timestamp_ms`, `source`, `keypoints` and `quality`. It must contain all 33 indexed landmarks. Each landmark has x, y and z coordinates in world millimeters plus confidence. The adapter converts wire timestamps to recording-relative time for storage. For recorded FreeMoCap output, supply the data to the sidecar using its CLI. A live provider supplies its own capture timestamps. [Wire types](../../sidecar/src/rowing_tracker_sidecar/contract.py) · [Complete 33-landmark wire example in the contract tests](../../tests/helpers/testSidecarMock.ts) · [Frame validation](../../src/lib/mocap/freemocapSidecarSource.ts)

## Storage and analysis

| Capture | Stream coordinates | Calibration |
| --- | --- | --- |
| Browser v1 | Normalized 2D x/y and confidence | The MocapSession stores catch and finish references. |
| Sidecar v2 | 3D x/y/z in millimeters and confidence | The binary header records coordinate space and camera count. A FreeMoCap source must report a calibration ID to pass the [readiness check](../sidecar-local-setup.md#checking-compatibility). The MocapSession row stores the camera count and any calibration ID returned at session start. |

The side-view rules use world z as horizontal and world y as vertical, with the right-side landmarks. The rig must be aligned with the rowing motion in the yz plane, y in the supported image-down convention and x lateral. The projection uses a common scale for both axes to preserve sagittal angles. Arbitrary rig orientation still needs upstream alignment. [Projection code](../../src/lib/mocap/analysis/projection.ts)

Separate 3D measurements use the original world coordinates for shoulder and hip symmetry, knee tracking and near-shin angle. The corresponding 3D-only fault slots remain pending until thresholds are tuned. Representative real recordings are still needed to validate rig alignment and interpretation. [Hardware validation](../sidecar-hardware-smoke.md) · [Real-recording qualification](https://github.com/rupertgermann/rowing-tracker/issues/148)

Both capture paths follow the [OpenAI payload policy](0004-cloud-ai-mocap-payload-tiers.md).
