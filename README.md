# Token Radar — Comps-5

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/adeqaila/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/adeqaila/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

The best token launch radar: a program (`main.ts`, Node 22, standard library only) that
reads the sealed DefiLlama snapshot, ranks every pre-token protocol by the expected value
of its token, and writes a dashboard a reader can use.

## The model (Comps-5)

The board is ranked by EV — the expected value of the token, if it ever launches:

```
EV = value-if-launches x P(token)
value-if-launches = 10^(3.025 + 0.522 * log10(TVL))
```

- **value-if-launches**: a fitted log-log size curve, OLS on the snapshot's own 128
  token comps. No hand-set multiple, no hand-set size/growth/maturity/chains
  factors — the curve is fitted, not asserted. Every extra term (category
  multiple, chain count, growth, age, ridge) was tested on two held-out tests
  (leave-one-out over the 128 comps, and walk-forward: fit on 97 older, test on
  31 newest) and rejected: none lowers the error on both tests.
- **P(token)**: the odds-v7-blend — an 11-feature logistic (the V6 odds pruned by
  two-held-out-test ablation) plus a text score (PMI/NB word log-odds + word
  count), standardised logits blended w=0.5. Odds horizon: EVER — the snapshot
  carries no token launch dates, so no time horizon is claimed.
- **Fit quality, reported honestly**: value model LOO median miss 3.40x
  (P25 1.72x, P75 8.55x, 32.0% within 2x), walk-forward median miss 3.13x
  (P25 1.85x, P75 9.99x, 25.8% within 2x). Odds blind (A) AUC 0.846 / Brier
  0.199 on the frozen splits (10 reps, seeds 20261210–20261219); walk-forward
  (A) AUC 0.754 / Brier 0.221. Each row carries a P25–P75 band (200-refit
  bootstrap, brackets the point estimate in all 198 rows) and a P5–P95 rank
  range (200 refits, contains the deposited rank in all 198 rows).

No protocol name is special-cased. The calibration is recomputed from the snapshot on every
run, and the dashboard shows the calibration table and recomputes every row, so the page's
code and the board's data are visibly the same arithmetic.

## The board

198 rows: all 40 watchlist protocols, plus the early pre-token protocols below the floor
by TVL, plus more by EV among the rest — so a small fast grower the TVL sort would bury
is still found — plus the rankable protocols above the floor the watchlist leaves out.
A protocol counts as rankable only when it records no token and is not a wrapped, staked
or bridged product of a token that already trades (the watchlist's own rule, applied to
the whole board: no WBTC, no staked ETH, no canonical bridge of an asset that already
trades). Live-token protocols are set aside with their market caps shown, never mixed
into the ranking. Top EV: Veda $22.45M; median EV $2.02M; no row above $100M, on EV or
on value-if-launches.

Each row carries a nine-step farm plan derived from the protocol's own record (category,
chains, TVL, age): gas follows the chain, the hold is 84 days, the deposit is $10,000,
the T-bill carry is 4%/yr. Farm verdicts (gate v1.6.1): FARM >= $25/h net, Marginal >=
$0/h (break-even vs T-bill), else SKIP — 193 FARM / 5 THIN / 0 SKIP. The top-10 EV rows
are 7 FARM / 3 THIN / 0 SKIP, none with negative net. The farm sensitivity table (Model
tab) reports the gate's reference sensitivity as-is next to this board's measured counts.

## The dashboard

A static page, no network: sortable and filterable board (by EV, if-it-launches, odds,
net-per-hour, TVL), a top-five spotlight, a detail view for every protocol (model
breakdown, three peer comps, nine-step farm plan, net/h sensitivity table), the
calibration table, a farm sensitivity table, and a live-token view. Three screenshots:
the Model & validation tab, a detail view, and a filtered view — each rendered from
this dashboard's own files.

## Run it

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

Writes `out/board.json`, `out/data.js`, `out/dashboard/` (index.html, app.css, app.js),
`out/screenshots/` and `out/dossier.json`. Two runs write the same bytes.

## Files

- `main.ts` — entrypoint: read snapshot, build board, write outputs and dossier
- `lib/model.ts` — the Comps-5 model (fitted size curve, EV ranking, farm re-base, rank ranges)
- `lib/odds.ts` — the odds-v7-blend (11-feature logistic + text score, w=0.5)
- `vendor/makefun-board.ts` — make.fun's dossier library, byte for byte the scorer's copy
- `dashboard/` — index.html, app.css, app.js (the page)
- `screenshots/` — the Model & validation tab, a detail view, a filtered view, rendered from this dashboard
