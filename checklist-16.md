# 16-feature checklist — Token Radar dashboard (revision round 2)

Run: 11 Dec 2026, against `out/dashboard/` (the files to be deposited at the
new SHA). Harness: Node + playwright-core + headless Chromium, viewport
1440x1200 (`~/workspace/makefun-token-radar-shot/checklist-r2.mjs`, real
clicks / selects / sliders / downloads). Machine-readable results:
`test-evidence/shots-r2/checklist-r2.json`. **16/16 PASS.**

Note on "atas SHA setor": the deposited SHA 07f1d71 carries the same feature
code — this round changed only text and numbers in `dashboard/app.js`
(odds description, Aura strip, ablation note, Gauntlet paragraph), not any
feature's code. The checklist below verifies the dashboard that will be
deposited at the new SHA; the 07f1d71 dashboard's features were verified in
the previous round (kit-check 14/0/7, reproduces 38.8%).

| # | Feature | Result | Evidence (real interaction) |
|---|---------|--------|------------------------------|
| 1 | Baseline: 198 rows, page 1 of 10 | PASS | (198 of 198 shown · top $29.9M · median $1.6M) |
| 2 | Tabs: Board / Ledger / All protocols / Live tokens / Priced comps / Model & validation | PASS | Each tab switches view (ledger 907, protocols 1357, live 3985, comps 4416, model 5990 chars); Board returns to the table |
| 3 | Verdict chips: All / Farm now / Marginal / Skip | PASS | All 198, FARM 188, THIN 5, SKIP 5 — exactly the deposited counts |
| 4 | Search | PASS | "steakhouse" → 1 row |
| 5 | Filter: category | PASS | Risk Curators → 34 rows |
| 6 | Filter: chain | PASS | Base → 39 rows |
| 7 | Sort | PASS | Sort by odds reorders the board (Veda → Katana DEX on top) |
| 8 | Reset state | PASS | After search + chip change, Reset restores 198 rows and clears the search |
| 9 | Export CSV | PASS | Download fires: fitted-odds-radar-board.csv |
| 10 | Export JSON | PASS | Download fires: fitted-odds-radar-board.json |
| 11 | Pagination PAGE=20 | PASS | Page 1 shows 20 rows, 10 pages |
| 12 | Slider drop-share: live recompute | PASS | Drop-share 20% → note shows recompute (198 FARM / 0 THIN / 0 SKIP) |
| 13 | Slider horizon: live recompute | PASS | Horizon 90 days → note shows recompute (188 FARM / 5 THIN / 5 SKIP) |
| 14 | Panels: 5 present | PASS | panelFarm 479, panelReading 495, panelValue 1466, panelOdds 1697, panelRange 1629 chars |
| 15 | Integrity strip | PASS | Ledger 198 ranked + 416 live-token + 144 set aside = 758; watchlist 40/40 |
| 16 | Detail view | PASS | Click Gauntlet → breakdown + farm plan renders |

No feature regressed in this round. The only dashboard changes are text and
numbers (odds-v8 ensemble description, Aura strip now INSIDE on WF AUC
0.786 and WF Brier 0.1909, ablation note rewritten for the ensemble, Gauntlet
threshold paragraph added).
