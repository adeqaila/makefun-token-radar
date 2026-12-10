# Candidate profile — Hana Comps-4-WF (Token Radar)

Source: this workdir (~/workspace/makefun-token-radar-comps4-wf), entry run
10 Dec 2026. Numbers are the entry's own run output (out/board.json,
out/data.js, out/dossier.json). The (A) numbers are computed on the FROZEN
blind-splits.json (sha256 239e8efe...a4e, Yuri seq 9348), hash-verified at run
time — not on locally generated splits.

## Board
- Rows: 198 (canonical). Top 5 implied: $81.8M / $78.9M / $50.4M / $35.2M / $30.8M.
- Median implied $4.4M. Max $81.8M. Rows > $100M: 0. Implied strictly
  decreasing, 0 nulls.
- Watchlist: 40/40. 5/5 Hana-only slugs present; 0/41 Lead-only slugs.
- Ledger: 198 ranked + 416 live-token + 144 set aside = 758.

## Value model
- Comps: 128 token protocols, global median mcap/TVL 0.214x, anchor TVL $32.6M,
  category multiple (median mcap/TVL, winsorised, shrunk toward global) x size
  x growth x maturity x chains. Size exponent -0.48 (log-log slope), floor 0.15.
- Per-row peer evidence: exactly 3 comps per row (594 total) — same-category
  first (by market cap), then closest mcap/TVL ratio when the category is thin.
- P25–P75 range per row.
- Fit quality vs real token values (leave-one-out over the 128 comps: each comp
  held out, the calibration refit without it, predicted implied value vs its
  actual market cap): median miss 3.83x (P25 1.63x, P75 9.14x; 29.7% within 2x
  of the real mcap; median log error 1.343, bias -0.284). The mcap/TVL ratios
  themselves span 0.013 (P10) to 2.975 (P90), so a category-median model cannot
  pin individual mcaps; the miss is reported honestly, not hidden.
- Value-model term ablation (drop the term, re-measure the LOO median miss;
  full model 3.83x): size 5.31x (+1.48, the term that matters most), maturity
  3.85x (+0.02), growth 3.83x (+0.00), chains 3.64x (-0.19), multiple 3.27x
  (-0.56, the global median alone fits individual mcaps slightly better than
  the category multiple). Held-out test per term, mirroring the odds ablation.

## Token odds (definition (A), locked Lead seq 9357)
- Logistic odds-v6-logit, 14 features, L2 3.0 (pruned by walk-forward ablation).
- Blind (A) on the FROZEN splits: mean AUC 0.840, Brier 0.152, SD 0.018,
  min 0.816, max 0.872 (10 reps, seeds 20261210–20261219, label x era,
  group-aware). Bar >= 0.83: passes (margin +0.010).
  All-758 blind (A): 0.748 / 0.204 (transparency).
- Walk-forward (A)/Lucy: combined out-of-fold AUC 0.729, Brier 0.256;
  folds 2024: 0.719, 2025: 0.673, 2025+: 0.712 (10-day embargo).
  Floor >= 0.70: passes (margin +0.029).
- Per-term ablation (blind rep 0 + WF 2025): versioned and log_tvl are the
  most important terms.
- Proxy (pre-(A), withheld): blind 5-fold 0.855, WF year blocks 0.733.

## Farm verdicts
- FARM 15 / THIN 35 / SKIP 148 (of 198).
- Costed: expected gross = implied x odds x 7.5% airdrop share x
  (capital / 5% of TVL); cost = gas + 1%/month on capital; net per active
  hour; FARM >= $10, THIN >= $1, else SKIP. Farm plan per row (6 priced steps).

## Dashboard
- Board + detail + model panel + integrity strip (ledger, placebo, size-curve
  slope 0.52) + ablation tables (odds per-term AND value-model LOO median miss)
  + screenshots (3, 1440x1200, 269/259/269 KB).
- Filters (live in the dashboard, not just in the screenshots): text search by
  name/slug, category dropdown, farm-verdict dropdown, watchlist-only checkbox,
  FARM/THIN-only checkbox, and sort by implied value / odds / expected value /
  net-per-hour / TVL. Deep links: #wl=1 shows the watchlist only, #farm=1
  shows FARM/THIN only. The filtered screenshot (3-filtered.jpg) is the
  watchlist-only view: 40 of 198 rows.
- Dossier 1,085,386 B (<= 1.5 MB). Board 393,222 B (<= 8 MB).
- Determinism: 2 runs byte-identical.
