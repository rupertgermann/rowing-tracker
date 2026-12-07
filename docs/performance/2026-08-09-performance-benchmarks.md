# Performance benchmarks — 2026-08-09

## Scope and method

Benchmarks ran on commit `169bdba` plus the working change, using Node 24.18.0
on arm64 macOS. Each reported result uses one warmup and three measured samples.
The benchmark harnesses validate stable result checksums as well as timings.

Reproduce the measured paths with:

```bash
npm run perf:projections -- --warmups=1 --samples=3 --max-median-ms=100
npm run perf:alignment -- --warmups=1 --samples=3 --max-median-ms=100
```

These are deterministic CPU benchmarks for real application seams. They do not
claim to measure network, database, rendering, or complete route latency.

## Results

### Award projection after session import

`computeEarnedAwards` is called when imported sessions are projected into earned
awards and by the awards UI. The benchmark uses 1,000 chronological sessions and
39 earned awards.

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| Median | 2,963.18 ms | 28.70 ms | 103.24x faster |
| p95 | 3,031.98 ms | 29.71 ms | 102.04x faster |

The previous implementation sorted the same history per award and exhaustively
rebuilt every chronological prefix with full statistics. Award conditions are
cumulative, so the implementation now sorts once, caches prefix projections,
and locates the first qualifying prefix with binary search. An exhaustive
differential test verifies the first-earned dates.

### CSV-to-mocap stroke alignment

This path runs during mandatory linked-session reanalysis. The result checksum
covers the selected delta, every stroke mapping and offset, and unmatched rows.

| Strokes | Before median | After median | Change |
| ---: | ---: | ---: | ---: |
| 25 | 0.72 ms | 0.51 ms | 1.40x faster |
| 50 | 6.20 ms | 1.39 ms | 4.46x faster |
| 100 | 42.18 ms | 4.18 ms | 10.10x faster |
| 200 | 278.52 ms | 15.69 ms | 17.75x faster |
| 400 | 1,876.93 ms | 63.64 ms | 29.49x faster |

The previous candidate scorer scanned every CSV stroke for every pose stroke.
The replacement uses an ordered time index with successor/predecessor disjoint
sets, plus a linear insertion scan for chronological pose data. It retains a
binary-search fallback for non-chronological inputs. A deterministic 100-case
differential test preserves the previous greedy matching and tie behavior.
