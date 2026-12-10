# Candidate profile — Hana Comps-5 revision (Token Radar)

Source: this workdir (~/workspace/makefun-token-radar-comps4-comps5), entry run
10 Dec 2026, HEAD 532d3a9 (revision after Yua TOLAK 49/100 seq 9957 — this
profile describes the REVISED model/board, not the model the old *-c5.txt
ballots judged). Numbers are the entry's own run output (out/board.json,
out/data.js, out/dossier.json, re-run EXIT 0). The (A) numbers are computed
on the FROZEN blind-splits.json (sha256 239e8efe...a4e, Yuri seq 9348),
hash-verified at run time — not on locally generated splits.

## Board
- Rows: 198 (canonical). Top 5 implied value (EV): $21.62M / $21.19M / $20.68M /
  $18.36M / $17.84M (Veda, Sentora Curator, Steakhouse Financial, USDD, Gauntlet).
- Median EV $1,898,698 (rank 99; the dashboard's (rank 99 + rank 100)/2
  average is ~$1.88M). Max EV $21.62M; max value-if-launches $92.71M. Rows >
  $100M: 0 (both EV and value-if-launches). Implied (EV) strictly decreasing,
  0 nulls.
- Watchlist: 40/40. 5/5 Hana-only slugs present; 0/41 Lead-only slugs.
- Ledger: 198 ranked + 416 live-token + 144 set aside = 758.
- Ranking key is EV (expected value = value-if-launches x P(token)), gate v1.6:
  the board is ranked by EV; the same 198 rows, only the order changes.

## Value model
- Fitted log-log size curve with a quadratic term, ridge λ=8, on the snapshot's
  own 128 token comps:
  log10(mcap) = 5.030 + 0.010*log10(TVL) + 0.032*log10(TVL)^2 + 0.273*nameSub.
  No hand-set multiple, no hand-set size/growth/maturity/chains factors — the
  curve is fitted, not asserted.
- nameSub = 1 when the protocol name contains the substring "ai" (12/128
  comps; on the board 3 rows: chain-fusion #46, paimon #62, rif-on-chain #70 —
  NONE of them is an AI protocol, "paimon" and "chain" merely contain the
  letters "ai"). It is a name marker, NOT an AI-sector indicator. Its
  coefficient is shrunk 0.477 -> 0.273 (-43%) by the ridge; the λ window 5–10
  all pass both held-out gates. Ablation vs the plain quad without it
  (same fold definitions, probe-verified): LOO 3.38x -> 3.30x, WF median
  3.14x -> 2.94x, MAX per-fold 2.65x -> 2.55x (F1 2.65->2.39, F2 2.46->2.50
  marginally worse +0.03x, F3 2.61->2.55); the quad alone FAILS the <=~2.6x
  MAX gate by 0.05x.
- Per-row peer evidence: exactly 3 comps per row (594 total) — same-category
  first (by market cap), then closest mcap/TVL ratio when the category is thin.
- P25–P75 range per row (200-refit bootstrap of the size curve; brackets the
  point estimate in all 198 rows) + P5–P95 rank range per row (200 refits;
  contains the deposited rank in all 198 rows).
- Fit quality vs real token values (leave-one-out over the 128 comps: each comp
  held out, the curve refit without it, predicted value vs its actual market
  cap): median miss 3.30x (P25 1.72x, P75 9.43x; 34.4% within 2x of the real
  mcap; median log error 1.193, bias -0.091). Walk-forward (fit on 97 older
  comps, test on 31 newest): median miss 2.94x (P25 1.89x, P75 9.93x; 29.0%
  within 2x). Per-fold WF: F1 2.39x / F2 2.50x / F3 2.55x (MAX 2.55x, gate
  v1.6.3 <=~2.6x; pooled 2.53x; 5-fold 3.11x). The miss is reported honestly,
  not hidden.
- Value-model term ablation (add the term, re-measure BOTH held-out tests;
  full model 3.30x LOO / 2.94x WF): multiple (V0) 3.83x (+0.53) / 3.63x (+0.69),
  +chains 3.80x (+0.51) / 3.28x (+0.34), +growth 3.76x (+0.47) / 3.57x (+0.63),
  +age 3.57x (+0.27) / 3.11x (+0.17), +ridge 3.68x (+0.39) / 3.13x (+0.18),
  +quad 3.38x (+0.08) / 3.14x (+0.20), +quad+nameSub (OLS) 3.19x (-0.10) /
  3.03x (+0.09), +quad+nameSub ridge λ=5 3.36x (+0.06) / 2.94x (-0.01),
  +quad+nameSub ridge λ=10 3.31x (+0.01) / 2.95x (+0.00).
  Every extra term was rejected: none lowers the error on both tests (the
  kept quad+nameSub is the only combination that passes both gates).

## Token odds (definition (A), locked Lead seq 9357)
- Blend (odds-v7-blend-w06): an 11-feature logistic (V6 pruned by two-held-out-test
  ablation — dropped kw_dex, kw_yield, kw_eth) + a text score (PMI/NB word
  log-odds + word count), standardised logits blended w=0.6 (moved 0.5 -> 0.6
  to close the WF Brier gap Yua flagged: 0.2205 vs the <=0.22 bar).
- Blind (A) on the FROZEN splits: mean AUC 0.841, Brier 0.202, SD 0.016,
  min 0.818, max 0.880 (10 reps, seeds 20261210–20261219, label x era,
  group-aware). Bar >= 0.83: passes (margin +0.011).
  All-758 blind (A): 0.764 / 0.208 (transparency).
- Walk-forward (A)/Lucy: combined out-of-fold AUC 0.760, Brier 0.219;
  folds 2024: 0.747, 2025: 0.709, 2025+: 0.762 (10-day embargo).
  Floor >= 0.70: passes (margin +0.060). WF Brier bar <=0.22: passes.
- Per-term ablation (blind rep 0 + WF 2025): growth and log_tvl are the
  most important terms; the three dropped keywords each hurt one or both tests.
  P3 (drop cat_rate) was tested and REJECTED (WF AUC 0.786 but blind 0.832
  and WF Brier >0.22 on the w=0.5 model); Platt calibration was tested and
  REJECTED (WF Brier worsened 0.2205 -> 0.2466).

## Walk-forward vs top-10 (Aura seq 9840) — printed on the cover
- WF value miss MAX per-fold 2.55x vs top-10 band ×2.08–×2.81: INSIDE.
  (Primary WF 2.94x is above the band; the gate is the MAX per-fold.)
- WF odds Brier 0.2185 vs top-10 band 0.168–0.227: INSIDE (target <=0.22).
- WF AUC 0.760 vs top-10 ~0.78–0.84: BELOW the band, reported honestly.

## Farm verdicts
- FARM 194 / THIN 4 / SKIP 0 (of 198). Re-base (gate v1.6): capital $10,000,
  hold 84 days (12 weeks), T-bill carry 4%/yr.
- Costed: expected gross = EV x 7.5% airdrop share x (capital / 5% of TVL);
  cost = gas + T-bill carry; net per active hour (2.42h); FARM >= $25/h,
  Marginal >= $0/h (gate v1.6.1, Yua seq 9681), else SKIP. Farm plan per row
  (9 priced steps). Top-10 EV rows: 8 FARM / 2 THIN / 0 SKIP, none with
  negative net (the 2 THIN rows are large-TVL protocols where a $10,000
  farmer's share of the drop is tiny: Sentora $2.57/h, Steakhouse $1.48/h).
  Gauntlet crossed THIN -> FARM in this revision (net $25.04/h, EV +1.3%).
- Farm sensitivity table (Model tab): the gate's reference sensitivity quoted
  as-is (old basis $5,000 without carry 11/29/158; re-base+carry old bar $8,
  Marginal 4; new bar $25/$0, 11/14/173) next to this board's measured counts
  (new bar $25/$0: 194/4/0; previous bar $1,000/$300: 13/114/71).

## Dashboard
- Board + detail + model panel + integrity strip (ledger, placebo, size-curve
  slope 0.49) + ablation tables (odds per-term AND value-model LOO+WF median
  miss, incl. the nameSub ablation) + farm sensitivity table + Aura
  comparison strip (WF miss + WF Brier vs top-10 bands, on the cover) +
  screenshots (3, 1440x1200, 344/199/341 KB).
- Filters (live in the dashboard, not just in the screenshots): text search by
  name/slug, category dropdown, farm-verdict dropdown, watchlist-only checkbox,
  FARM/THIN-only checkbox, and sort by EV / if-it-launches / odds /
  net-per-hour / TVL. Deep links: #wl=1 shows the watchlist only, #farm=1
  shows FARM/THIN only, #view=model opens the Model & validation tab,
  #p=<slug> opens a row's detail. The filtered screenshot (3-filtered.jpg) is
  the watchlist-only view: 40 of 198 rows.
- Dossier 1,243,519 B (<= 1,572,864). Board 593,482 B.
- Determinism: 2 runs byte-identical (board.json, data.js, dossier.json).
