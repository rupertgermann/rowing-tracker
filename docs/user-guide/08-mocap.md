# Motion capture

Routes: `/mocap`, `/mocap/sessions`, `/mocap/sessions/[id]`

Use a single webcam for side-view posture analysis or video-only recording. An optional local sidecar can supply multi-camera 3D data. A pose-backed capture can be linked to a rowing workout.

![The motion-capture setup screen before camera permission is requested](images/08-mocap.png)

## Capture setup

| Control or active element | What it does | State or caution |
| --- | --- | --- |
| View sessions | Opens the Mocap session library. | Read-only navigation. |
| Perspective: side-right / side-left | Identifies which side of the rower faces the camera so joint geometry is interpreted correctly. | Set this before calibration. |
| Record-only mode | Selects video-only recording, which skips the catch and finish reference poses. | The browser asks for camera access at start. The resulting video cannot be assigned to a workout for pose analysis. |
| Audio cues | Enables spoken technique cues during capture. | Uses the cue detail selected below. |
| Multi-camera sidecar | Uses the local 3D service and its calibration. | Start the [sidecar](../sidecar-local-setup.md) and wait for **Sidecar ready**. |
| Cues: Quiet / Verbose | Selects concise or detailed live feedback. | Also configurable in Mocap Settings. |
| Start Calibration | Requests camera access and starts the calibration workflow. | Applies to browser pose capture. |

For browser pose, select **Start Calibration**, grant webcam access and capture the catch and finish positions. Once framing and both references are ready, choose **Start mocap session**. For video only, select **Start video recording**. For the ready sidecar, select **Start sidecar capture**. **Stop** ends the recording and starts finalization.

The status panel exposes the capture state, worker state, received frames, frame rate, average confidence, detected keypoints, and quality flags. A live cue can be closed with **Dismiss cue**. When processing finishes, **View replay** opens the result and **All sessions** opens the library.

## Session library

![The Mocap session library with live capture dates and derived values](images/08-mocap-sessions.png)

Each card reports capture time, status, mode, perspective, duration, optional quality score, assignment state, stroke/fault totals, and quality flags.

| Control | What it does | State or caution |
| --- | --- | --- |
| New session | Returns to the capture setup. | Read-only navigation until calibration starts. |
| Reanalyze | Runs pose and fault analysis again. | **Writes data.** Available for ready pose-backed recordings. |
| Assign | Opens an unlinked, pose-backed recording in assignment mode. | Conditional; links it to a compatible rowing session. |
| Replay | Opens video, stroke, and fault analysis. | Available for ready recordings. |
| Delete | Deletes the Mocap session. | **Destructive.** |

Status badges distinguish Ready, Analyzing, Capturing, Linked, Ready to assign, and No pose stream states.

## Replay and assignment

![A Mocap replay with only the recognizable private video frame masked](images/08-mocap-replay.png)

| Control or active element | What it does | State or caution |
| --- | --- | --- |
| Back to sessions | Returns to the library. | Read-only navigation. |
| View rowing session | Opens the linked session detail. | Linked captures only. |
| Assign to session | Links an eligible capture to a compatible rowing session selected in the assignment workflow. | **Writes data.** Unlinked pose-backed captures only. |
| Unlink | Removes the rowing-session link and reanalyzes with pose-based segmentation. | **Writes data** after confirmation. |
| Stroke selector | Moves the replay and metrics to one detected stroke. | The selected stroke is highlighted. |
| Freeze catch / Freeze finish | Pauses at the selected stroke's catch or finish frame. | Read-only replay control. |
| Video controls | Play/pause, seek, volume, and browser-native full-screen controls. | Availability varies by browser. |
| Timeline | Clicking the track seeks to that point; fault markers seek to their timestamps. | Hovering a marker exposes its fault information. |
| Fault summary button | Selects a fault and seeks to its first relevant moment. | Counts summarize the analyzed capture. |
| Fault-heavy / clean comparison selectors | Choose representative strokes for side-by-side technique comparison. | Available when suitable strokes exist. |
| Reanalyze | Re-runs analysis for the current capture. | **Writes data.** |

The replay also shows per-stroke posture metrics, all detected faults, video-quality notes, and the rowing-session link state. Analysis is coaching feedback, not a medical diagnosis.

## Related modules

- Open linked workout data in [Sessions](03-sessions.md).
- Tune thresholds and cue behavior in [Settings](11-settings.md).
- A SmartRow import can suggest a nearby Mocap recording in [Sync](09-sync.md).
