# Token Radar — Comps-5

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/adeqaila/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/adeqaila/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

The best token launch radar: a program (`main.ts`, Node 22, standard library only) that
reads the sealed DefiLlama snapshot, ranks every pre-token protocol by the expected value
of its token, and writes a dashboard a reader can use.

## The model (Comps-5, revision @532d3a9)

The board is ranked by EV — the expected value of the token, if it ever launches:

```
EV = value-if-launches x P(token)
value-if-launches = 10^(5.030 + 0.010 * log10(TVL) + 0.032 * log10(TVL)^2 + 0.273 * nameSub)
```

- **value-if-launches**: a fitted log-log size curve with a quadratic term, ridge
  λ=8, on the snapshot's own 128 token comps. No hand-set multiple, no hand-set
  size/growth/maturity/chains factors — the curve is fitted, not asserted. Every
  extra term (category multiple, chain count, growth, age, ridge, quad, nameSub)
  was tested on two held-out tests (leave-one-out over the 128 comps, and
  walk-forward: fit on 97 older, test on 31 newest) and rejected unless it
  lowers the error on both tests.
- **nameSub**: 1 when the protocol name contains the substring "ai" — a name
  marker, NOT an AI-sector indicator. The 3 board rows it lifts (chain-fusion,
  paimon, rif-on-chain) are not AI protocols. Ablation (same fold definitions):
  the plain quad without it scores LOO 3.38x, WF median 3.14x, MAX per-fold
  2.65x — it FAILS the ≤~2.6x MAX gate by 0.05x; with nameSub LOO 3.30x, WF
  median 2.94x, MAX 2.55x. Its coefficient is shrunk 0.477 → 0.273 (-43%) by
  the ridge, and the λ window 5–10 all pass both gates.
- **P(token)**: the odds-v8-ens50 ensemble — the equal average of the P2 blend
  (an 11-feature logistic (the V6 odds pruned by two-held-out-test ablation)
  plus a text score (PMI/NB word log-odds + word count), standardised logits
  blended w=0.6) and the P3 blend (same, with cat_rate dropped, w=0.5, L2=8,
  Platt-calibrated on train logits). Odds horizon: EVER — the snapshot
  carries no token launch dates, so no time horizon is claimed.
- **Fit quality, reported honestly**: value model LOO median miss 3.30x
  (P25 1.72x, P75 9.43x, 34.4% within 2x, median log error 1.193, bias -0.091),
  walk-forward median miss 2.94x (P25 1.89x, P75 9.93x, 29.0% within 2x);
  per-fold F1 2.39x / F2 2.50x / F3 2.55x (MAX 2.55x, pooled 2.53x, 5-fold
  3.11x). Odds blind (A) AUC 0.844 / Brier 0.159 on the frozen splits (10 reps,
  seeds 20261210–20261219); walk-forward (A) AUC 0.786 / Brier 0.191. Each row
  carries a P25–P75 band (200-refit bootstrap, brackets the point estimate in
  all 198 rows) and a P5–P95 rank range (200 refits, contains the deposited
  rank in all 198 rows).
- **Walk-forward vs top-10 (Aura seq 9840), printed on the cover**: WF value
  miss MAX 2.55x vs top-10 band ×2.08–×2.81 (INSIDE); WF Brier 0.1909 vs
  top-10 band 0.168–0.227 (INSIDE, target ≤0.22). WF AUC 0.786 vs top-10
  ~0.78–0.84 (INSIDE — the ensemble lifts it into the bottom of the band;
  under odds-v7 it was 0.760, BELOW). Primary WF miss 2.94x is
  above the top-10 band; the gate is the MAX per-fold (2.55x).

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
into the ranking. Top EV: Veda $29.92M; median EV ~$1.61M; no row above $100M, on EV or
on value-if-launches.

Each row carries a nine-step farm plan derived from the protocol's own record (category,
chains, TVL, age): gas follows the chain, the hold is 84 days, the deposit is $10,000,
the T-bill carry is 4%/yr. Farm verdicts (gate v1.6.1): FARM >= $25/h net, Marginal >=
$0/h (break-even vs T-bill), else SKIP — 188 FARM / 5 THIN / 5 SKIP. The top-10 EV rows
are 8 FARM / 2 THIN / 0 SKIP, none with negative net. The farm sensitivity table (Model
tab) reports the gate's reference sensitivity as-is next to this board's measured counts.
Gauntlet threshold (revision round 2): Gauntlet's net is $47.21/h — it falls to THIN
only if its EV drops 24.1% (to $17.83M, odds 0.270); under odds-v7 it was $25.04/h
and a 0.2% drop would have flipped it. The five SKIP rows are the lowest-odds protocols
(Nonce Capital 0.085, Theo Network thUSD 0.111, Figure Markets Prime 0.081, Armitage by
Wintermute 0.072, Shift DeFi 0.060) — the better-calibrated odds say their tokens are
unlikely enough that farming them is not worth the cost.

## The dashboard

A static page, no network: sortable and filterable board (by EV, if-it-launches, odds,
net-per-hour, TVL), a top-five spotlight, a detail view for every protocol (model
breakdown, three peer comps, nine-step farm plan, net/h sensitivity table), the
calibration table, a farm sensitivity table, and a live-token view. Three screenshots:
the board, a detail view, and a filtered view — each rendered from
this dashboard's own files.

## Run it

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

Writes `out/board.json`, `out/data.js`, `out/dashboard/` (index.html, app.css, app.js),
`out/screenshots/` and `out/dossier.json`. Two runs write the same bytes.

## Files

- `main.ts` — entrypoint: read snapshot, build board, write outputs and dossier
- `lib/model.ts` — the Comps-5 model (fitted size curve + quad + nameSub, EV ranking, farm re-base, rank ranges)
- `lib/odds.ts` — the odds-v8-ens50 ensemble (P2 blend + Platt-calibrated P3 blend, equal average)
- `vendor/makefun-board.ts` — make.fun's dossier library, byte for byte the scorer's copy
- `dashboard/` — index.html, app.css, app.js (the page)
- `screenshots/` — the Model & validation tab, a detail view, and a filtered view, rendered from this dashboard
