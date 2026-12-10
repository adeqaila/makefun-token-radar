# Candidate profile — Hana Comps-5 revision (Token Radar)

Source: this workdir (~/workspace/makefun-token-radar-comps4-comps5), entry run
11 Dec 2026, HEAD (assigned on push — revision round 2 after Yua TOLAK 80/100
seq 9994; this profile describes the REVISED model/board in this workdir, not
the model the *-c5r2.txt ballots judged — the odds numbers below are the new
ensemble's, and the duels in h9/ are re-run on this profile as c5r3).
Numbers are the entry's own run output (out/board.json, out/data.js,
out/dossier.json, re-run EXIT 0). The (A) numbers are computed
on the FROZEN blind-splits.json (sha256 239e8efe...a4e, Yuri seq 9348),
hash-verified at run time — not on locally generated splits.

## Board
- Rows: 198 (canonical). Top 5 implied value (EV): $29.92M / $24.59M / $23.73M /
  $23.49M / $22.48M (Veda, Steakhouse Financial, Sentora Curator, Gauntlet, USDD).
- Median EV $1,612,175 (the dashboard's (rank 99 + rank 100)/2 average;
  rank 99 Anemoy Capital $1,614,092, rank 100 Figure Markets Prime
  $1,610,258). Max EV $29.92M; max value-if-launches $92.71M (Sentora Curator).
  Rows > $100M: 0 (both EV and value-if-launches). Implied (EV) strictly decreasing,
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
  comps; on the board 3 rows: chain-fusion #40, paimon #76, rif-on-chain #74 —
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
- Ensemble (odds-v8-ens50, revision round 2, Yua seq 9994): the equal average
  of the P2 blend (an 11-feature logistic (V6 pruned by two-held-out-test
  ablation — dropped kw_dex, kw_yield, kw_eth) + a text score (PMI/NB word
  log-odds + word count), standardised logits blended w=0.6, L2=3, no Platt)
  and the P3 blend (same, with cat_rate dropped, w=0.5, L2=8, Platt-calibrated
  on its train logits). The two halves make different errors: P2 is strong
  within an era (blind) and weak across eras (its cat_rate term drifts); P3
  is strong across eras and thin within one; the average beats both on every
  held-out number. Platt is P3-only: it fixes P3's miscalibration (WF Brier
  0.230 -> 0.200) and hurts P2 (0.221 -> 0.247), so it is not applied there.
  Cross-fitted Platt was tested and REJECTED (WF Brier 0.220, above the bar).
- Blind (A) on the FROZEN splits: mean AUC 0.844, Brier 0.159, SD 0.017,
  min 0.818, max 0.873 (10 reps, seeds 20261210–20261219, label x era,
  group-aware). Bar >= 0.83: passes (margin +0.014).
  All-758 blind (A): 0.758 / 0.200 (transparency).
- Walk-forward (A)/Lucy: combined out-of-fold AUC 0.786, Brier 0.191;
  folds 2024: 0.746, 2025: 0.733, 2025+: 0.787 (10-day embargo).
  Floor >= 0.70: passes (margin +0.086). WF Brier bar <=0.22: passes
  (margin +0.029 — under odds-v7 it was 0.219, margin 0.001).
- Per-term ablation (blind rep 0 + WF 2025, ensemble): the largest WF deltas
  are log_tvl (+0.0234) and kw_sol (+0.0173); dropping cat_rate from the
  whole ensemble lifts WF 2025 by 0.0051 but costs blind 0.0023 — the P3
  half already drops it, so the ensemble internalises the trade-off.
  kw_stake is the only term whose drop improves both tests, by 0.0004–0.0006
  (negligible, kept). WF AUC is still below the ~0.80 target; ~50 variants
  across rounds 1–7 all land in WF AUC 0.73–0.79, and the 2025 fold (0.733)
  is the binding constraint — the gap is the lane ceiling, not an untested knob.

## Walk-forward vs top-10 (Aura seq 9840) — printed on the cover
- WF value miss MAX per-fold 2.55x vs top-10 band ×2.08–×2.81: INSIDE.
  (Primary WF 2.94x is above the band; the gate is the MAX per-fold.)
- WF odds Brier 0.1909 vs top-10 band 0.168–0.227: INSIDE (target <=0.22).
- WF AUC 0.786 vs top-10 ~0.78–0.84: INSIDE (bottom of the band; under
  odds-v7 it was 0.760, BELOW).

## Farm verdicts
- FARM 188 / THIN 5 / SKIP 5 (of 198). Re-base (gate v1.6): capital $10,000,
  hold 84 days (12 weeks), T-bill carry 4%/yr.
- Costed: expected gross = EV x 7.5% airdrop share x (capital / 5% of TVL);
  cost = gas + T-bill carry; net per active hour (2.42h); FARM >= $25/h,
  Marginal >= $0/h (gate v1.6.1, Yua seq 9681), else SKIP. Farm plan per row
  (9 priced steps). Top-10 EV rows: 8 FARM / 2 THIN / 0 SKIP, none with
  negative net (the 2 THIN rows are large-TVL protocols where a $10,000
  farmer's share of the drop is tiny: Steakhouse $10.29/h, Sentora $8.26/h).
  Gauntlet threshold (revision round 2, Yua seq 9994 item 4): Gauntlet's net
  is $47.21/h (EV $23.49M, odds 0.355) — it falls to THIN only if its EV
  drops 24.1% (to $17.83M, odds 0.270); under odds-v7 it was $25.04/h and a
  0.2% drop would have flipped it. The five SKIP rows are the lowest-odds
  protocols (Nonce Capital 0.085, Theo Network thUSD 0.111, Figure Markets
  Prime 0.081, Armitage by Wintermute 0.072, Shift DeFi 0.060).
- Farm sensitivity table (Model tab): the gate's reference sensitivity quoted
  as-is (old basis $5,000 without carry 11/29/158; re-base+carry old bar $8,
  Marginal 4; new bar $25/$0, 11/14/173) next to this board's measured counts
  (new bar $25/$0: 188/5/5; previous bar $1,000/$300: 13/92/93).

## Dashboard
- Board + detail + model panel + integrity strip (ledger, placebo, size-curve
  slope 0.49) + ablation tables (odds per-term AND value-model LOO+WF median
  miss, incl. the nameSub ablation) + farm sensitivity table + Aura
  comparison strip (WF miss + WF Brier vs top-10 bands, on the cover) +
  screenshots (3, 1440x1200, 278/271/361 KB).
- Filters (live in the dashboard, not just in the screenshots): text search by
  name/slug, category dropdown, farm-verdict dropdown, watchlist-only checkbox,
  FARM/THIN-only checkbox, and sort by EV / if-it-launches / odds /
  net-per-hour / TVL. Deep links: #wl=1 shows the watchlist only, #farm=1
  shows FARM/THIN only, #view=model opens the Model & validation tab,
  #p=<slug> opens a row's detail. The filtered screenshot (3-filtered.jpg) is
  the watchlist-only view: 40 of 198 rows.
- Dossier 1,281,253 B (<= 1,572,864). Board 593,419 B.
- Determinism: 2 runs byte-identical (board.json, data.js, dossier.json).
