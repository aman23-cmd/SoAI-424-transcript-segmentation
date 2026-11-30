# Results report (auto-generated)

Run: 2026-11-30T16:37:36.018775+00:00  |  dev videos: 3, test videos: 7
Chosen on development videos: semantic threshold = 0.35; baseline W = 228 (grid [100, 228, 250]); baseline window = 100.

## Mean over test videos (± std)

| Metric | Semantic | Fixed-length |
|---|---|---|
| boundary_f1 | 0.384 ± 0.102 | 0.343 ± 0.054 |
| boundary_precision | 0.257 ± 0.076 | 0.208 ± 0.040 |
| boundary_recall | 0.783 ± 0.186 | 1.000 ± 0.000 |
| pk | 0.542 ± 0.013 | 0.547 ± 0.013 |
| windowdiff | 0.705 ± 0.071 | 0.962 ± 0.043 |
| recall@1 | 0.657 ± 0.151 | 0.543 ± 0.151 |
| recall@3 | 0.886 ± 0.157 | 0.829 ± 0.180 |
| mrr | 0.781 ± 0.103 | 0.700 ± 0.100 |
| n_segments | 20.571 ± 3.952 | 32.000 ± 5.774 |
| mean_segment_words | 179.812 ± 12.592 | 115.400 ± 6.373 |

## Paired comparison (semantic minus fixed-length)

| Metric | Mean diff | Wilcoxon p | Semantic better | Ties | Fixed better |
|---|---|---|---|---|---|
| boundary_f1 | 0.041 | 0.375 | 5 | 0 | 2 |
| boundary_precision | 0.048 | 0.156 | 5 | 0 | 2 |
| boundary_recall | -0.217 | 0.062 | 0 | 2 | 5 |
| pk | -0.005 | 0.062 | 5 | 2 | 0 |
| windowdiff | -0.257 | 0.016 | 7 | 0 | 0 |
| recall@1 | 0.114 | 0.125 | 4 | 3 | 0 |
| recall@3 | 0.057 | 1.000 | 1 | 6 | 0 |
| mrr | 0.080 | 0.047 | 6 | 0 | 1 |
| n_segments | -11.429 | 0.016 | None | None | None |
| mean_segment_words | 64.412 | 0.016 | None | None | None |

(For Pk and WindowDiff lower is better. With few videos treat p-values cautiously.)

## Per-video results where the fixed-length method is equal or better

- **_nmm0nZqIIY**: recall@3: semantic 1.000 vs fixed 1.000; pk: semantic 0.546 vs fixed 0.546
- **qp8u-frRAnU**: boundary_f1: semantic 0.357 vs fixed 0.421; recall@1: semantic 0.600 vs fixed 0.600; recall@3: semantic 0.800 vs fixed 0.800
- **4r_XR9fUPhQ**: boundary_f1: semantic 0.250 vs fixed 0.343; recall@3: semantic 0.800 vs fixed 0.800
- **SiBw7os-_zI**: recall@1: semantic 0.400 vs fixed 0.400; recall@3: semantic 0.600 vs fixed 0.600; pk: semantic 0.533 vs fixed 0.533
- **drQK8ciCAjY**: recall@3: semantic 1.000 vs fixed 1.000
- **wbaEgUjQyZM**: mrr: semantic 0.867 vs fixed 0.900; recall@1: semantic 0.800 vs fixed 0.800; recall@3: semantic 1.000 vs fixed 1.000

## Segment lengths on test videos

| Method | Unit | min | q1 | median | q3 | max | mean |
|---|---|---|---|---|---|---|---|
| semantic | words | 15.0 | 111.0 | 164.0 | 260.0 | 308.0 | 179.5 |
| semantic | seconds | 5.0 | 43.0 | 64.5 | 93.7 | 161.0 | 67.5 |
| fixed | words | 24.0 | 107.0 | 116.0 | 123.0 | 181.0 | 115.4 |
| fixed | seconds | 11.7 | 37.5 | 43.9 | 48.1 | 77.8 | 43.4 |

## Random-ranking reference (mean over test videos)

| Method | Recall@1 | Recall@3 | MRR |
|---|---|---|---|
| semantic | 0.050 | 0.151 | 0.180 |
| fixed | 0.032 | 0.097 | 0.129 |