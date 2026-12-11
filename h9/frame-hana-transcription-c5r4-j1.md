# Visual transcription — Hana Comps-5 frame (c5r4, J1)
Source images (read directly by the judge operator, 11 Dec 2026):
- screenshots/1-board.jpg — fullPage 1440x2722, Board tab
- screenshots/2-detail.jpg — element #detailPanel, row #2 Steakhouse Financial
- screenshots/3-filtered.jpg — fullPage + watchOnly filter (40 rows)
Transcription is NEUTRAL: only what is visible in the frames. No profile-text claims.

## FRAME 1 — board (full page)

Header: title "Fitted Odds Radar". Subtitle: "A token launch radar: what a pre-token
protocol's token would be worth, and whether it is worth farming. Built from the
DeFiLlama snapshot alone — no names hardcoded, no outside data."
Top-right snapshot box: "SNAPSHOT · DEFILLAMA SEALED", date 2026-11-14, 758 protocols,
198 ranked, $20.71B ranked TVL, $597.9M EV pool.
Six KPI cards: "198 board rows" | "$29.9M top EV · Veda" | "$1.6M median EV" |
"0.844 odds blind (A) AUC" | "0.786 walk-forward (A) AUC" | "188 FARM — 5 THIN · 5 SKIP".

EV explainer strip (full width): "EV = value-if-launches × P(token) — the board is
ranked by EV (expected value, gate v1.6). Value-if-launches = 10^(5.030 + 0.010·
log10(TVL) + 0.032·log10(TVL)^2 + 0.273·nameSub) — the fitted log-log size curve
(ridge λ=8) on the snapshot's own 128 token comps. P(token) = the odds-v8-ens50
ensemble: the equal average of the P2 blend (11-feature logistic + text score,
w=0.6) and the Platt-calibrated P3 blend (cat_rate dropped, w=0.5, L2=8) (blind
(A) 0.844, walk-forward (A) 0.786). Odds horizon: EVER — the snapshot carries no
token launch dates, so no time horizon is claimed. The top of the board is Veda
at $29.9M EV (if it launches $65.8M, odds 45.5%); the median EV is $1.6M.
nameSub = 1 when the protocol name contains the substring "ai" — a name marker,
NOT an AI-sector indicator (see the value-model panel for its held-out ablation)."

Aura comparison strip (full width): "Walk-forward vs top-10 (Aura seq 9840) —
Value miss, walk-forward MAX per-fold: 2.55x vs top-10 band ×2.08–×2.81: INSIDE
(primary WF 2.94x, pooled 2.53x, 5-fold 3.11x; per-fold F1 2.39x / F2 2.50x /
F3 2.55x). Walk-forward odds Brier: 0.1909 vs top-10 band 0.168–0.227: INSIDE
(target ≤0.22). Walk-forward AUC 0.786 vs top-10 ~0.78–0.84: INSIDE. LOO median
miss 3.30x (target ≤3.4x)."

Protocol accounting bar: "Protocol accounting · every one of the snapshot's 758
protocols, accounted for". Stacked bar: 198 ranked (green) / 416 live-token (blue)
/ 144 set aside (grey). Legend: "198 ranked (26.1%) · 416 live-token (54.9%) —
already record a token · 144 set aside (19.0%) — wrapped, staked or bridged
products, or below the floor". Two boxes: "560 never ranked: 416 already record
a token, 144 set aside as wrapped, staked or bridged products of an
already-trading token, or below the $50.0M floor. None is mixed into the ranking."
and "158 ranked, not on the watchlist: 138 below the $50.0M floor by TVL, 20
above it. The board is not the watchlist — 40 of 198 rows are watchlist rows."

Integrity strip (green): "✓ INTEGRITY — Ledger 198 ranked + 416 live-token +
144 set aside = 758. Watchlist 40/40. Excluded-category pre-token in board 0/128
(0 of the Lead's 41). Hana-only slugs 5/5. Expected strictly decreasing: yes.
Nulls: 0. Placebo (a shuffled ranking) fails the gate: yes. Size-curve slope
0.49. 198/198 recomputed from the snapshot. 96 of 198 rows carry 3 same-category
comps."

Five info panels (columns):
1. "FARM · 188 PROTOCOLS THAT PAY ≥ $25/H NET — THE ONLY FARMS WORTH YOUR HOURS":
   "188 FARM · 5 THIN · 5 SKIP of 198 — best pays: Katana DEX $2244.53/h. MetaX
   Swap $2077.64/h. SyncSwap $1720.70/h. Net/h: FARM ≥ $25, Marginal ≥ $0, else
   SKIP. Re-base (gate v1.6.1): capital $10,000, hold 84 days (12 weeks), T-bill
   carry 4%/yr. Bar (gate v1.6.1, Yua seq 9681): FARM is the hurdle for
   active-time wages plus odds/scenario uncertainty. Marginal is break-even vs
   T-bill after gas and carry."
2. "BOARD READING · HOW TO READ ANY ROW IN 10 SECONDS — RANK, VALUE, ODDS, FARM":
   "Rank is EV (expected value), highest first. Expected value is the EV:
   value-if-launches × P(token). If it launches is what the token would be worth
   if it launches. P25–P75 is the 200-refit bootstrap band on the EV. # · Range
   is the row's P5–P95 rank range over the same refits. Odds is the fitted
   chance it ever records a token. Farm is the verdict, Net/h its costing.
   Status KEPT means the row passed the rankable gate."
3. "VALUE MODEL · FITTED SIZE CURVE VS EXTRA TERMS — COMPS FROM THE SNAPSHOT'S
   OWN 128 TOKENS": log10(mcap) = 5.030 + 0.010·log10(TVL) + 0.032·log10(TVL)^2
   + 0.273·nameSub, ridge λ=8 on the 128 token comps. "Leave-one-out fit vs real
   token values (over the 128 comps): median miss 3.30x, 34% within 2x.
   Walk-forward (fit on 97 older, test on 31 newest): median miss 2.94x, 29%
   within 2x; per-fold F1 2.39x / F2 2.50x / F3 2.55x (MAX 2.55x, pooled 2.53x,
   5-fold 3.11x). Every extra term was tested on both and rejected — see the
   ablation. nameSub ablation (probe-verified, same fold definitions): the plain
   quad without it scores LOO 3.38x, WF median 3.14x, MAX per-fold 2.65x — it
   FAILS the ≤~2.6x MAX gate by 0.05x; with nameSub LOO 3.30x, WF median 2.94x,
   MAX 2.55x (F1 2.65→2.39, F2 2.46→2.50 marginally worse +0.03x, F3 2.61→2.55).
   nameSub is a name substring ("ai" in the protocol name), not an AI sector
   indicator: the 3 board rows it lifts (chain-fusion, paimon, rif-on-chain) are
   not AI protocols." Link: "▶ Value-model fit quality — add the term,
   re-measure both held-out tests" (collapsed, table NOT visible in this frame).
4. "TOKEN ODDS · FITTED BLEND, BLIND-PRIMARY — DEFINITION (A), FROZEN SPLITS":
   "Ensemble (odds-v8-ens50): the equal average of the P2 blend (an 11-feature
   logistic (V6 pruned — kw_dex, kw_yield, kw_eth dropped, each hurt both
   held-out tests) + a text score (PMI/NB word log-odds + word count),
   standardised logits blended w=0.6) and the P3 blend (same, with cat_rate
   dropped, w=0.5, L2=8, Platt-calibrated on train logits), fitted fresh on this
   snapshot. Blind (A) 0.844 / Brier 0.159 (SD 0.017), walk-forward (A) 0.786 /
   Brier 0.191. Blind is primary; walk-forward is supporting." Links (collapsed,
   tables NOT visible in this frame): "▶ Odds validation — blind and
   walk-forward, definition (A) (locked, Lead seq 9357)" and "▶ Per-term
   ablation — two held-out tests per term (drop the term, re-measure)".
5. "RANGE HONESTY · WHAT THE P25–P75 BAND PROMISES — AND WHAT IT DOES NOT": "A
   200-refit bootstrap of the size curve: each refit resamples the 128 comps,
   refits the curve, and re-predicts every row. The P25–P75 band is the refits'
   interquartile range (widened to bracket the point estimate); each row's # ·
   Range is its P5–P95 rank range over the same refits. Half of comparable
   tokens land inside the band, half outside. Median miss 3.30x (P25 1.72x, P75
   9.43x, 34% within 2x; walk-forward 2.94x). Median log error 1.193, bias
   -0.091. The band is honest about the miss — not a promise."

Tabs: Board (active) / Ledger / All protocols / Live tokens / Priced comps /
Model & validation.
"The board (198 of 198 shown · top $29.9M · median $1.6M)". Chips: All / Farm
now / Marginal / Skip. Filters: Search (name or slug), Category (All categories),
Chain (All chains), Tier (All tiers), Watchlist only checkbox, FARM/THIN only
checkbox, Sort (Expected value (EV)), Export CSV, Export JSON, Reset. Sliders:
Drop-share 7.5%, Horizon per-row. Note: "Deposited assumptions: drop-share 7.5%,
capital $10,000, hold 84 days (12 weeks), T-bill carry 4%/yr. Move a slider to
recompute net/h and verdicts live."
Table columns: #, PROTOCOL, CATEGORY, CHAINS, TVL, IF IT LAUNCHES, EXPECTED
VALUE, P25–P75, TOKEN ODDS, # · RANGE, FARM, NET/H, STATUS. "Page 1 of 10 ·
198 rows". Rows 1–20 visible, e.g. #1 Veda [watchlist] Onchain Capital
Allocator, Ink +12, $1.56B, $65.8M, $29.9M, $23M–$35M, 45.5%, #1–#1, FARM,
$68.61, KEPT; #2 Steakhouse Financial [watchlist] Risk Curators, Base +10,
$2.75B, $92.6M, $24.6M, $19M–$30M, 26.6%, #2–#4, THIN, $10.29, KEPT; #3 Sentora
Curator $23.7M THIN $8.26; #4 Gauntlet $23.5M FARM $47.21; #5 USDD $22.5M FARM
$76.98; #6 Polymarket International $15.8M FARM $260.14; #7 Upshift $12.5M FARM
$110.70; #8 Symbiotic $11.7M FARM $185.01; #9 Hive Protocol $11.1M FARM $291.36;
#10 b14g $9.7M FARM $289.04; #11 CIAN Yield Layer $9.3M FARM $154.60; #12
OpenTrade $9.1M FARM $187.46; #13 OnRe $8.9M FARM $133.35; #14 Lofty $8.6M FARM
$471.71; #15 BitFi Basis $8.0M FARM $180.14; #16 Lightning Network $7.7M FARM
$164.62; #17 Hyperithm $7.1M FARM $154.74; #18 Mellow Core $7.1M FARM $133.79;
#19 Plume Vaults $6.7M FARM $152.08; #20 RockawayX $6.6M FARM $94.66.
Footer note under table: "Expected value is the EV — value-if-launches ×
P(token) — and is the board's rank. Odds are the fitted chance the protocol ever
records a token. P25–P75 is the 200-refit bootstrap band on the EV. # · Range is
the row's P5–P95 rank range over the same refits. Net/h is the farm verdict's
costing (re-base: $10,000, 84 days, T-bill 4%). Status KEPT means the row passed
the rankable gate; the 560 never-ranked protocols are accounted for above, not
in this table."
Bottom panel header: "Protocol detail · model breakdown, three peer comps & the
nine-step farm plan" + "Select a row above to see its model breakdown, peers
and farm plan."
Page footer: "Snapshot as of 2026-11-14 · floor $50M · 758 protocols · board 198
rows. Expected value (EV) = value-if-launches × P(token); the odds are the
fitted chance the protocol ever records a token. The expected value is the
entry's own claim from the snapshot's figures, never make.fun's. A protocol is
said to record no token, never that it has none."

## FRAME 2 — detail (#2 Steakhouse Financial)

Header: "Protocol detail · model breakdown, three peer comps & the nine-step farm
plan". "#2 Steakhouse Financial steakhouse-financial [watchlist] [KEPT]".
Three columns:
- VALUE MODEL: TVL $2.75B; Fitted ratio (value ÷ TVL) 0.034x (Risk Curators); If
  it launches $92.6M; Expected value (EV) $24.6M; P25–P75 $18.6M – $30.2M; Rank
  range #2 – #4 (P5–P95 over 200 refits); Token odds 26.6%; 7-day change -2.2%;
  Chains: Base, Ethereum, Robinhood Chain, Arbitrum, Solana, Monad, Arc, Katana,
  Polygon, Unichain, Corn; Listed 2025-05-20.
- NEAREST TOKEN COMPS · 3 PER ROW: Api3 api3 Risk Curators mcap $35.0M · TVL
  $11.8M · 2.97x; MEXC mexc CEX mcap $129.1M · TVL $3.85B · 0.03x; Resupply
  resupply Lending mcap $1.4M · TVL $43.0M · 0.03x. Note: "Same-category comps
  first (by market cap); when the category holds fewer than 3 token comps, the
  rest are the comps whose mcap/TVL ratio is closest to this row's fitted ratio
  (value-if-launches ÷ TVL from the size curve)."
- FARM PLAN — THIN ($10.29/H): "Capital $10,000 · hold 84 days · modelled drop
  (gross) $133.96 · gas $17.00 · T-bill carry $92.05 · cost $109.05 · net $24.91 ·
  active 2.42h." "Break-even drop-share at the $10,000 deposit: 6.1% — below it,
  the farm loses money. Exit trigger: exit if TVL falls below $1.93B (70% of the
  entry TVL)." NET/H SENSITIVITY · DROP-SHARE × DEPOSIT table: columns $1,000 /
  $2,500 / $5,000 / $10,000 / $25,000; rows 2.5%: $-9 / $-12 / $-17 / $-27 / $-56;
  5.0%: $-7 / $-7 / $-8 / $-8 / $-10; 7.5%: $-5 / $-3 / $2 / $10 / $36; 10.0%: $-3 /
  $2 / $11 / $29 / $82; 15.0%: $0 / $11 / $29 / $66 / $175. Note: "Net/h at each
  drop-share and deposit (hold 84 days, T-bill 4%/yr). The bold cell is the
  deposited assumption (7.5%, $10,000)." Then 9 numbered steps, all visible:
  1. set up a Base wallet, fund with $10,000 stablecoins + gas, fresh address;
  2. open Steakhouse on Base, confirm TVL ~$2754M and deposit flow; 3. deposit
  $10,000, record entry TVL and date; 4. re-verify 24h after deposit, gas within
  the $109.05 total; 5. weekly check for 84 days (~10 min/week); 6. weekly ledger
  + emergency exit if TVL <$1928M (70% of entry TVL) or a lock (exit ~$1.00 on
  Base); 7. watch for a token announcement from official channels, never sign a
  tx spending more than the deposit; 8. if delayed past 84 days extend at most 14
  extra days, re-price weekly (~$8.67/week gas + T-bill carry); 9. after 84 days
  or token launch, claim and withdraw, log net vs the $109.05 cost.
This frame shows ONLY the detail element — no board table, header, KPIs, or
integrity strip.

## FRAME 3 — filtered (watchlist only)

Identical to frame 1 except: "The board (40 of 198 shown · top $29.9M · median
$1.6M)", Watchlist only checkbox CHECKED, "Page 1 of 2 · 40 rows". Rows shown
(all with watchlist badges): 1 Veda, 2 Steakhouse Financial, 4 Gauntlet, 5 USDD,
7 Upshift, 8 Symbiotic, 9 Hive Protocol, 10 b14g, 12 OpenTrade, 13 OnRe, 14
Lofty, 16 Lightning Network, 17 Hyperithm, 19 Plume Vaults, 20 RockawayX, 21
Lagoon, 22 Clearstar, 23 Bittensor dTAO, 24 Doppler Finance, 25 R25 — same
columns and values as frame 1. All other panels identical to frame 1.

## READABILITY NOTES (observed, not judged)
- Frame 1 is a 1440x2722 full-page capture: header, KPI cards, strips, five
  panels, and 20 board rows are all legible at full size; at thumbnail scale
  the body text of the five panels becomes small but headers and KPI numbers
  stay readable.
- The three ablation/validation links in the value-model and odds panels are
  COLLAPSED — their tables are NOT visible in any of the three frames.
- Frame 2 is a tight element crop: all text legible, 9 farm steps fully visible.
