# H9 duel ballots — final (Yuri seq 9351 method: 2 judges, anonymous, order reversed, 10 criteria)

Gate (Yuko seq 9401): H9 passes only when BOTH judges each score >= 7/10
(not just the 2-judge average). The duels below use the UPDATED Hana profile
(frozen-split (A) numbers, LOO median miss, explicit filters).

## vs Lead #2.202 (mumun110795/token-radar-20261127 @ 969148bb)

- Judge 1 (CrowLLM nemotron-3.5-super-vl:free), A=Hana, B=Lead:
  Hana **9.5/10**. Criteria 1–9 all Hana, criterion 10 tie (0.5/0.5).
  Raw ballot: j1-vs-lead-r2.txt (re-run; original j1-vs-lead.txt was also 9.5/10).
- Judge 2 (coarena gemini-3-8-flash), A=Lead, B=Hana (order reversed):
  Hana **9.5/10**. Criteria 1–9 all Hana, criterion 10 tie (0.5/0.5).
  Raw ballot: j2-vs-lead.txt.
- Average: **9.5/10**. Both judges >= 7/10: PASS.

## vs top 1–3 pattern (golden-sparrow-18-2329 964,424 + Aura v1.1 winner patterns)

- Judge 1 (CrowLLM nemotron-3.5-super-vl:free), A=Hana, B=top:
  Hana **9/10**. Criteria 1–6, 8, 9 Hana; criteria 7 and 10 tie (0.5/0.5).
  Raw ballot: j1-vs-top-r2.txt (re-run; original j1-vs-top.txt was 6.5/10).
- Judge 2 (coarena gemini-3-8-flash), A=top, B=Hana (order reversed):
  Hana **9/10**. Criteria 1–6, 8, 9 Hana; criteria 7 and 10 tie (0.5/0.5).
  Raw ballot: j2-vs-top.txt.
- Average: **9/10**. Both judges >= 7/10: PASS.

## What changed vs the original J1 (6.5/10 vs top)

- Criterion 4 (was 0/1 loss, now 1/0 win in both judges): the value model now
  reports a leave-one-out median miss (3.83x over the 128 comps, P25 1.63x /
  P75 9.14x, 29.7% within 2x, median log error 1.343, bias -0.284) with a
  per-term held-out ablation, plus the $100M cap (0 violations) and exactly
  3 comps per row. Both judges valued the full distribution + held-out tests
  over the pattern's vague "~2x LOO" with no distribution.
- Criterion 9 (was 0.5/0.5 tie, now 1/0 win in both judges): the dashboard's
  live filters are now described explicitly (search, category, verdict,
  watchlist-only, FARM/THIN-only, sort, deep links #wl=1 / #farm=1).
- Criterion 1 (was 0.5/0.5 tie, now 1/0 win in J1): the updated profile's
  completeness (determinism, per-rep numbers, filter specifics) covers more
  of the six areas than the pattern's approximate description.
- Criterion 5 (was 0.5/0.5 tie, now 1/0 win in J1): explicit FARM >= $10 /
  THIN >= $1 thresholds + net-per-hour formula, vs the pattern's "class"
  threshold with no stated formula.

## H9 verdict

**H9 LOLOS**: all four duels >= 7/10 in both judges (Lead 9.5/9.5, top 9/9).
Per-criterion detail is in the raw ballot files (j1-vs-lead-r2.txt,
j2-vs-lead.txt, j1-vs-top-r2.txt, j2-vs-top.txt).
