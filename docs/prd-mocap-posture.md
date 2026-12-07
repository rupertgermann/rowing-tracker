# Motion capture and rowing technique

SmartRow measures what a stroke produces. A camera recording lets the rower see how they moved during that stroke. Rowing Tracker supports live technique cues, replay, and comparison with the workout's stroke data.

## Capture and replay

| Capture path | Before recording | Result |
| --- | --- | --- |
| Browser pose | Place one webcam to the rower's left or right and capture a catch and finish reference. | Video, side-view landmarks, per-stroke measurements and rule-based cues. |
| Browser video only | Select **Record-only mode** and grant camera access when recording starts. | A video for replay. Assignment to a workout requires a pose stream. |
| Multi-camera sidecar | Start the local sidecar and wait for its readiness check. A live rig supplies its own provider and calibration. | World-space 3D landmarks with calibration metadata. Synthetic and recorded-data modes also allow replay through the same interface. |

A rower can freeze catch and finish, compare fault-heavy and clean strokes, and link a pose-backed capture to one workout. Linking recomputes measurements using CSV catch windows. Unlinking restores pose-only analysis. An import can suggest a nearby recording for confirmation. [Capture and replay guide](user-guide/08-mocap.md) · [Domain glossary](../GLOSSARY.md)

The analysis feeds posture-fault trends, training-plan goals and the clean-catch achievement. Five thresholded faults work from the side view. The three 3D-specific fault slots have measurable geometry and pending detection thresholds. Representative camera recordings are still needed to qualify calibration, projection and stroke alignment. [Real-recording validation](https://github.com/rupertgermann/rowing-tracker/issues/148)

## Technical references

- [Pose stream storage](adr/0001-pose-frame-stream-as-binary-blob.md) explains the binary format and access patterns.
- [Browser analysis and server lifecycle](adr/0003-browser-side-analysis-pipeline.md) describes where live cues and saved analyses run.
- [OpenAI payload policy](adr/0004-cloud-ai-mocap-payload-tiers.md) defines which derived measurements a rower can share. Raw capture video and pose frames stay outside those requests.
- [Sidecar contract](adr/0005-freemocap-sidecar-contract.md) specifies supported 3D input and projection. [Local setup](sidecar-local-setup.md) covers installation and the optional FreeMoCap dependency.
