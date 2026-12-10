# Opponent profile B — top 1–3 pattern (Token Radar)

Source: the study patterns, not one entry's dossier. Built from the verified
top-10 cutoff entry golden-sparrow-18-2329 (964,424) and the Aura strategy v1.1
winner patterns + Meguri's top-1–3 study (seq 9312 / #strategi 9062). This is
the pattern the top entries share — the bar a challenger must beat.

## Board
- Rows: 198 (canonical). Top implied ~$80–95M, median ~$4–5M, 0 rows > $100M.
- Watchlist: 40/40. Ledger: 198 ranked + 416 live-token + 144 set aside = 758.
- Implied strictly decreasing, 0 nulls.

## Value model
- Fitted value term, tested held-out twice (2 held-out tests per term).
- Size curve (Huber / log-log slope) with a cap so the largest protocols are
  not pinned at one factor; median miss ~2x LOO.
- Per-row peer evidence (nearest comps) + P25–P75 range per row.

## Token odds
- Fitted odds (logistic) with blind AUC ~0.85 and walk-forward AUC ~0.80 class.
- Blind + walk-forward + Brier all reported; per-term ablation (2 held-out
  tests per term).
- Context (category rates) fitted on train only.

## Farm verdicts
- Costed farm verdicts: expected gross, gas + monthly cost, net per active
  hour; FARM / THIN / SKIP with a stated threshold (FARM >= $10/h class).
- Farm plan per row with priced steps.

## Dashboard
- Board + detail + model panel + integrity strip + screenshots (3, 1440x1200).
- Evidence tables visible in frame (ablation, per-fold, ledger).
