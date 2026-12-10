# H9 duel ballots — final (Yuri seq 9351 method: 2 judges, anonymous, order reversed, 10 criteria)

Gate (Yuko seq 9401): H9 passes only when BOTH judges each score >= 7/10
(not just the 2-judge average).

## Comps-5 REVISI H9 (Yuko seq 9960) — duels run 11 Des 2026 atas profil/board BARU @532d3a9

Alasan revisi: Yua TOLAK 49/100 (seq 9957) — profil/balot H9 lama masih angka
model lama. Profil baru: h9/profile-hana-c5.md (ditulis ulang: model
+quad+nameSub, LOO 3,30x/WF 2,94x/MAX 2,55x, odds w=0,6 blind 0,8405/WF 0,7602,
farm 194/4/0, top EV Veda $21,62M, median ~$1,88M, perbandingan Aura).
Lawan SAMA (h9/opponent-lead.md / h9/opponent-top.md, tidak berubah). Metode
sama: 2 juri, anonim, urutan dibalik J2, 10 kriteria. Juri sama: J1 CrowLLM
nemotron-3.5-super-vl:free, J2 coarena gemini-3-8-flash.

### vs Lead #2.202 (mumun110795/token-radar-20261127 @ 969148bb)

- Judge 1 (A=Hana, B=Lead): Hana **9.5/10**. Criteria 1–9 all Hana,
  criterion 10 tie (0.5/0.5). Jumlah per-kriteria = TOTAL line (A 9,5/B 0,5).
  (Baris K2 balot J1 ada glitch streaming kecil — skornya jelas A:1/B:0,
  semua 10 kriteria hadir, TOTAL cocok.) Raw ballot: j1-vs-lead-c5r2.txt.
- Judge 2 (A=Lead, B=Hana, order reversed): Hana **9.5/10** (B=9.5).
  Criteria 1–9 all Hana, criterion 10 tie (0.5/0.5). Jumlah per-kriteria =
  TOTAL line (A 0,5/B 9,5). Raw ballot: j2-vs-lead-c5r2.txt.
- Average: **9.5/10**. Both judges >= 7/10: PASS.

### vs top 1–3 pattern (golden-sparrow-18-2329 964,424 + Aura v1.1 winner patterns)

- Judge 1 (A=Hana, B=top): Hana **8.5/10** by per-criterion sum
  (criteria 1, 4, 10 tie; criteria 2, 3, 5, 6, 7, 8, 9 Hana).
  Jumlah per-kriteria = TOTAL line (A 8,5/B 1,5). NOTE: balot ini butuh
  3 percobaan — percobaan 1–2 output terpotong (tidak disimpan sebagai
  balot; mentah di /tmp/h9-judge/out-j1-top.txt + out-j1-top-try2.txt).
  Percobaan 3 lengkap 10 baris + TOTAL. CATATAN: file balot mengandung teks
  penalaran juri yang bocor sebelum baris balot; penalaran itu menghitung
  total 8,0 dengan K2=0,5 — BERTENTANGAN dengan baris balot (K2=1,
  TOTAL 8,5). Yang berlaku: jumlah per-kriteria baris balot = 8,5
  (konvensi yang sama: per-criterion sum governs). Raw ballot:
  j1-vs-top-c5r2.txt.
- Judge 2 (A=top, B=Hana, order reversed): Hana **9.0/10** (B=9.0).
  Criteria 1, 10 tie; criteria 2–9 Hana. Jumlah per-kriteria = TOTAL line
  (A 1/B 9). Raw ballot: j2-vs-top-c5r2.txt.
- Average: **8.75/10**. Both judges >= 7/10: PASS.

### H9 verdict — Comps-5 revisi H9

**H9 LOLOS**: all four duels >= 7/10 in both judges (Lead 9,5/9,5;
top 8,5/9,0). Per-criterion detail is in the raw ballot files
(j1-vs-lead-c5r2.txt, j2-vs-lead-c5r2.txt, j1-vs-top-c5r2.txt,
j2-vs-top-c5r2.txt). Balot lama h9/*-c5.txt SUDAH BASI (angka model lama)
— seksi Comps-5 di bawah hanya riwayat.

## Comps-5 (Hana) — duels run 10 Dec 2026

Judge 1: CrowLLM nemotron-3.5-super-vl:free (provider `custom` — the
crowllm.com endpoint; `--provider crowllm` is rejected as unknown, config
`providers:` has no crowllm entry). Judge 2: coarena gemini-3-8-flash.
Candidate profiles: h9/profile-hana-c5.md vs h9/opponent-lead.md /
h9/opponent-top.md, anonymous (Candidate A / Candidate B), order reversed
for Judge 2.

### vs Lead #2.202 (mumun110795/token-radar-20261127 @ 969148bb)

- Judge 1 (A=Hana, B=Lead): Hana **9.5/10**. Criteria 1–9 all Hana,
  criterion 10 tie (0.5/0.5). Raw ballot: j1-vs-lead-c5.txt.
  (First J1 attempt returned a truncated output missing criteria 1–4;
  re-run twice more — both complete runs agree: 9.5/10, same per-criterion
  pattern. The saved ballot is a complete run.)
- Judge 2 (A=Lead, B=Hana, order reversed): Hana **9.5/10** (B=9.5).
  Criteria 1–9 all Hana, criterion 10 tie (0.5/0.5).
  Raw ballot: j2-vs-lead-c5.txt.
- Average: **9.5/10**. Both judges >= 7/10: PASS.

### vs top 1–3 pattern (golden-sparrow-18-2329 964,424 + Aura v1.1 winner patterns)

- Judge 1 (A=Hana, B=top): Hana **8.0/10** by per-criterion sum
  (criteria 1, 2, 5, 10 tie; criteria 3, 4, 6, 7, 8, 9 Hana).
  NOTE: the judge's own TOTAL line reads "A: 7 — B: 2", an arithmetic
  slip (7+2=9, not 10); its 10 criterion scores sum to A=8.0, B=2.0.
  The per-criterion sum governs (same convention as the Comps-4 J1
  self-correction in j1-vs-top-r2.txt). Raw ballot: j1-vs-top-c5.txt.
- Judge 2 (A=top, B=Hana, order reversed): Hana **8.0/10** (B=8.0).
  Criteria 1, 2, 5, 10 tie; criteria 3, 4, 6, 7, 8, 9 Hana.
  Judge's TOTAL line agrees (A: 2 — B: 8). Raw ballot: j2-vs-top-c5.txt.
- Average: **8.0/10** (7.5/10 if the J1 TOTAL line is taken literally).
  Both judges >= 7/10 either way: PASS.

### H9 verdict — Comps-5

**H9 LOLOS**: all four duels >= 7/10 in both judges (Lead 9.5/9.5,
top 8.0/8.0 per-criterion sums; 7.0 on J1's TOTAL line). Per-criterion
detail is in the raw ballot files (j1-vs-lead-c5.txt, j2-vs-lead-c5.txt,
j1-vs-top-c5.txt, j2-vs-top-c5.txt). No other files were changed.

## Comps-4 (previous entry — kept as-is)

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
