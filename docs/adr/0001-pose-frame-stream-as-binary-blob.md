# ADR-0001 · Store raw pose frames as a binary stream

Accepted on 8 May 2026.

Replay needs individual frames and short ranges. Reanalysis reads a session's frames in order. Cross-session queries use derived stroke metrics and faults. Storing one SQL row per frame would grow the database without helping those queries.

A `MocapSession` with pose data points to one logical pose stream through `poseStreamPath`. A video-only recording has no pose stream. The local backend writes capture files to disk. The Vercel Blob backend can store a stream as parts and an index. Video uses the configured backend as well. PostgreSQL holds capture metadata and derived rows.

A fixed-size header records the schema and frame stride. During capture the frame count is open. Finalization writes the count. Replay can locate a frame from its index and request the corresponding byte range. Browser v1 recordings remain readable alongside sidecar v2 recordings. [Binary reader and writer](../../src/lib/mocap/poseFrameStream.ts) · [Storage backends](../../src/lib/mocap/storage.ts) · [3D contract](0005-freemocap-sidecar-contract.md)
