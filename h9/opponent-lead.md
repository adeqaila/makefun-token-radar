# Opponent profile A — Lead #2.202 pattern (Token Radar)

Source: public repo mumun110795/token-radar-20261127 @ 969148bb (out/data.js,
452,296 B; fetched 10 Dec 2026). Score 93.8417%, rank #2,221 (Lead seq 9029).
This is a factual profile of the entry as submitted — numbers only, no code.

## Board
- Rows: 234 (not the canonical 198 — includes the 41 Bridge / Liquid Staking /
  Liquid Restaking slugs Lucy seq 9091/9096 found ineligible; canonical = 198).
- Top 5 implied: ccip $184.1M, usdt0 $162.4M, steakhouse-financial $121.3M,
  sentora-curator $120.5M, unit $113.4M.
- Median implied $17.2M. Max $184.1M. Rows > $100M: 8.
- Watchlist: 40/40.
- Ledger: 234 ranked + 30 live shown + 386 traded not shown + 108 set aside = 758.

## Value model
- log10(mcap) = b0 + b1*log10(TVL) + b2*growth + b3*log10(age+30) + category offset.
- Comps: 128 full, 75 fitted, 95 complete, 20 trimmed.
- Fit quality: LOO median miss 2.33x, LOO R2 0.2782, split median miss 7.35x,
  Spearman 0.6141, in-sample median miss 2.05x.
- No per-row peer list (no comps shown per row). No P25–P75 range per row.

## Token odds
- Logistic, 2 features only: logTvl (0.0595) + logAge (0.6677), intercept 0.1911,
  base rate 0.5488, fitted on 758 protocols.
- No blind AUC, no walk-forward AUC, no Brier reported anywhere in the entry.
- No per-term ablation.

## Farm verdicts
- FARM 46 / THIN 73 / SKIP 115 (of 234).
- Rule: FARM = odds >= 40% AND implied >= $25M; THIN = expected value >= $8M.
- No costed net-per-hour, no gas/month cost, no farm steps priced.
- Each row has a farm plan (farm_steps), but the verdict is not costed.

## Dashboard
- Board table + detail + model panel + screenshots (3, ~250 KB each, 1440x900).
- No integrity strip (no placebo / shuffled-ranking check in the file).
