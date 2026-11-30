# Experiments: Semantic vs. Fixed-Length Segmentation for Educational Video Timestamp Retrieval

This directory contains the experimental code, dataset manifests/transcripts, and evaluation outputs comparing semantic segmentation against fixed-length baseline segmentation for timestamp-based retrieval in educational videos[cite: 5, 7, 8].

> **Important Scope & Integrity Notes**
> - **Corrected rerun, not an unseen test:** Runs using `data_audited_v2` (`results_audited_v2/`) are **corrected reruns** following the annotation audit of existing development/test videos—not a first evaluation on unseen videos[cite: 5, 6, 7].
> - **Segment size:** Our checks suggest that segment size affects the results.
> - **Bounded claims:** Do not claim improved student learning, quiz generation quality, or broader educational outcomes from these retrieval/segmentation metrics unless separately evaluated[cite: 8].

---

## 1. Dataset, Audit History & Provenance

- **Original study set:** 10 programming videos (`3` `dev`, `7` `test`), single annotator (`A1`) on the saved boundary annotations (`boundaries_final.csv` had `67` boundaries: `22` `dev` + `45` `test`)[cite: 5, 6].
- **Annotation audit (`Ctqi5Y4X-jA` vs. `drQK8ciCAjY`):** Audit showed that development video `Ctqi5Y4X-jA` (*How to Use Strings in Python - Python Tutorial for Beginners*, `dev`) and test video `drQK8ciCAjY` (*Learn Java in One Video - 15-minute Crash Course*, `test`) are distinct videos with different transcripts, but `Ctqi5Y4X-jA` had been assigned `drQK8ciCAjY`'s Java boundary timestamps and topic labels[cite: 6, 18].
- **Reconciled boundary count (`boundaries_audited_v2.csv`):** After correcting `Ctqi5Y4X-jA` to its Python Strings boundaries (`6` boundaries instead of `7`), the reconciled boundary count is **66 total (`21` `dev` + `45` `test`)**.
- **Preserve prior outputs:** Keep `data/boundaries_final.csv` and earlier `results*` folders intact; write new runs to a separate output directory and record dataset SHA-256 hashes from `run_manifest.json`[cite: 4, 6, 10].

---

## 2. Implementation & Evaluation Rules (`src/`)

### Chunking & Segmentation (`src/segmentation.py`)
- **Shared chunks:** Both methods start from non-overlapping `chunk_lines`-line transcript groups (`chunk_lines = 5` in `config.json`).
- **Semantic segmentation (`semantic_segment`):** Computes cosine similarity between consecutive chunk embeddings. Starts a new segment when `cosine_sim < threshold` **and** `cur_words >= min_words` (`80`), or closes a segment once `cur_words >= max_words` (`250`). Segment `end` times are clamped to `min(end_i, start_{i+1})` to handle overlapping caption durations. Segment embeddings are computed by averaging constituent chunk embeddings and re-normalising.
- **Fixed-length baseline (`fixed_segment`):** Forms non-overlapping windows from chunks and closes a window once `cur_words >= window_words` (the final segment may be shorter).

### Metrics & Selection Protocol (`src/metrics.py`, `scripts/run_experiment.py`)
- **Boundary matching (`±30s`):** One-to-one two-pointer matching within `boundary_tolerance_sec = 30` seconds to compute precision, recall, and F1.
- **Word-level `Pk` and `WindowDiff`:** Maps timestamps to word positions via `WordTimeline` (interpolating within each caption's effective span, where line `i` runs until `starts[i+1]` or `start + duration` for the final line). Window size `k` is set from reference annotations only: `max(1, round(mean_ref_segment_words / 2))`.
- **Timestamp retrieval (`Recall@1`, `Recall@3`, `MRR`):** Each query is ranked against candidate segments by cosine similarity (`query_emb @ seg_emb.T`). The target segment is the segment containing the midpoint `(answer_start_sec + answer_end_sec) / 2.0` of the ground-truth answer interval. Random-ranking reference values (`min(k, N)/N` and `H_N / N`) are also logged.
- **Dev selection & paired statistics:** Threshold (`[0.35, 0.45, 0.55]`) and fixed window (`[100, W, 250]`, where `W` is pooled mean segment words on `dev` semantic segments) are chosen on `dev` by highest mean of `(boundary_f1, mrr)` (tie-broken by `mrr`), then evaluated once on `test`. Paired differences (`semantic - fixed`) are summarised with Wilcoxon signed-rank p-values across the `7` test videos (interpret cautiously given small sample size).

### Tokenizer & Token-Limit Check
- Word counts (`words` / `mean_segment_words`) **do not** guarantee staying within the embedding model's subword/WordPiece token limit (`all-MiniLM-L6-v2` has a max sequence length of 256 tokens). Verify actual tokenizer token counts and any truncation directly using the model's tokenizer before reporting token-limit compliance[cite: 6].

---

## 3. Environment & Reproducible Commands

- **Recorded environment (`results_audited_v2/run_manifest.json`):** Python `3.13.7`, `sentence-transformers 3.3.1`, embedding model `all-MiniLM-L6-v2`.

Run from `experiments/` without overwriting existing data or result directories[cite: 4, 10]:

```powershell
# 1. Create audited data folder without modifying data/boundaries_final.csv
mkdir data_audited_v2
copy data\videos.csv data_audited_v2\
copy data\queries.csv data_audited_v2\
xcopy /E /I data\transcripts data_audited_v2\transcripts
copy data\boundaries_audited_v2.csv data_audited_v2\boundaries_final.csv

# 2. Run experiment into a new output directory
python scripts\run_experiment.py --data-dir data_audited_v2 --out-dir results_audited_v2