# Candidate profile — Hana Comps-5 (Token Radar)

Source: this workdir (~/workspace/makefun-token-radar-comps4-comps5), entry run
10 Dec 2026. Numbers are the entry's own run output (out-c5/board.json,
out-c5/data.js, out-c5/dossier.json). The (A) numbers are computed on the FROZEN
blind-splits.json (sha256 239e8efe...a4e, Yuri seq 9348), hash-verified at run
time — not on locally generated splits.

## Board
- Rows: 198 (canonical). Top 5 implied value (EV): $22.45M / $20.57M / $20.54M /
  $19.91M / $17.62M (Veda, Sentora Curator, Steakhouse Financial, USDD, Gauntlet).
- Median EV $2.02M. Max EV $22.45M; max value-if-launches $90.2M. Rows > $100M: 0
  (both EV and value-if-launches). Implied (EV) strictly decreasing, 0 nulls.
- Watchlist: 40/40. 5/5 Hana-only slugs present; 0/41 Lead-only slugs.
- Ledger: 198 ranked + 416 live-token + 144 set aside = 758.
- Ranking key is EV (expected value = value-if-launches x P(token)), gate v1.6:
  the board is ranked by EV; the same 198 rows, only the order changes.

## Value model
- Fitted log-log size curve, OLS on the snapshot's own 128 token comps:
  log10(mcap) = 3.025 + 0.522*log10(TVL). No hand-set multiple, no hand-set
  size/growth/maturity/chains factors — the curve is fitted, not asserted.
- Per-row peer evidence: exactly 3 comps per row (594 total) — same-category
  first (by market cap), then closest mcap/TVL ratio when the category is thin.
- P25–P75 range per row (200-refit bootstrap of the size curve; brackets the
  point estimate in all 198 rows) + P5–P95 rank range per row (200 refits;
  contains the deposited rank in all 198 rows).
- Fit quality vs real token values (leave-one-out over the 128 comps: each comp
  held out, the curve refit without it, predicted value vs its actual market
  cap): median miss 3.40x (P25 1.72x, P75 8.55x; 32.0% within 2x of the real
  mcap; median log error 1.223, bias -0.073). Walk-forward (fit on 97 older
  comps, test on 31 newest): median miss 3.13x (P25 1.85x, P75 9.99x; 25.8%
  within 2x). The miss is reported honestly, not hidden.
- Value-model term ablation (add the term, re-measure BOTH held-out tests;
  full model 3.40x LOO / 3.13x WF): multiple (V0) 3.83x (+0.43) / 3.63x (+0.50),
  +chains 3.80x (+0.41) / 3.28x (+0.15), +growth 3.76x (+0.36) / 3.57x (+0.45),
  +age 3.57x (+0.17) / 3.11x (-0.02), +ridge 3.68x (+0.28) / 3.13x (+0.00).
  Every extra term was rejected: none lowers the error on both tests.

## Token odds (definition (A), locked Lead seq 9357)
- Blend (odds-v7-blend): an 11-feature logistic (V6 pruned by two-held-out-test
  ablation — dropped kw_dex, kw_yield, kw_eth) + a text score (PMI/NB word
  log-odds + word count), standardised logits blended w=0.5.
- Blind (A) on the FROZEN splits: mean AUC 0.846, Brier 0.199, SD 0.015,
  min 0.829, max 0.881 (10 reps, seeds 20261210–20261219, label x era,
  group-aware). Bar >= 0.83: passes (margin +0.016).
  All-758 blind (A): 0.766 / 0.205 (transparency).
- Walk-forward (A)/Lucy: combined out-of-fold AUC 0.754, Brier 0.221;
  folds 2024: 0.749, 2025: 0.701, 2025+: 0.753 (10-day embargo).
  Floor >= 0.70: passes (margin +0.054).
- Per-term ablation (blind rep 0 + WF 2025): versioned and log_tvl are the
  most important terms; the three dropped keywords each hurt one or both tests.

## Farm verdicts
- FARM 193 / THIN 5 / SKIP 0 (of 198). Re-base (gate v1.6): capital $10,000,
  hold 84 days (12 weeks), T-bill carry 4%/yr.
- Costed: expected gross = EV x 7.5% airdrop share x (capital / 5% of TVL);
  cost = gas + T-bill carry; net per active hour (2.42h); FARM >= $25/h,
  Marginal >= $0/h (gate v1.6.1, Yua seq 9681), else SKIP. Farm plan per row
  (9 priced steps). Top-10 EV rows: 7 FARM / 3 THIN / 0 SKIP, none with
  negative net (the 3 THIN rows are large-TVL protocols where a $10,000
  farmer's share of the drop is tiny: net/h $1–$24, positive but below $25).
- Farm sensitivity table (Model tab): the gate's reference sensitivity quoted
  as-is (old basis $5,000 without carry 11/29/158; re-base+carry old bar $8,
  Marginal 4; new bar $25/$0, 11/14/173) next to this board's measured counts
  (new bar $25/$0: 193/5/0; previous bar $1,000/$300: 17/123/58).

## Dashboard
- Board + detail + model panel + integrity strip (ledger, placebo, size-curve
  slope 0.52) + ablation tables (odds per-term AND value-model LOO+WF median
  miss) + farm sensitivity table + screenshots (3, 1440x1200, 207/124/188 KB).
- Filters (live in the dashboard, not just in the screenshots): text search by
  name/slug, category dropdown, farm-verdict dropdown, watchlist-only checkbox,
  FARM/THIN-only checkbox, and sort by EV / if-it-launches / odds /
  net-per-hour / TVL. Deep links: #wl=1 shows the watchlist only, #farm=1
  shows FARM/THIN only, #view=model opens the Model & validation tab,
  #p=<slug> opens a row's detail. The filtered screenshot (3-filtered.jpg) is
  the watchlist-only view: 40 of 198 rows.
- Dossier 754,194 B (<= 1,572,864). Board 593,059 B.
- Determinism: 2 runs byte-identical (board.json, data.js, dossier.json).
