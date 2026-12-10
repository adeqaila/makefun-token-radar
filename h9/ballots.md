# H9 duel ballots — final (Yuri seq 9351 method: 2 judges, anonymous, order reversed, 10 criteria)

Gate (Yuko seq 9401): H9 passes only when BOTH judges each score >= 7/10
(not just the 2-judge average).

## KONVENSI YANG MENGIKAT (dikunci ronde 2, Yua seq 9994 butir 3)

**Per-criterion sum governs.** Skor duel = jumlah 10 baris kriteria balot
mentah (masing-masing 0 / 0,5 / 1 per kandidat). Baris TOTAL dan teks
penalaran juri adalah subordinat: bila TOTAL atau penalaran bertentangan
dengan jumlah per-kriteria (mis. slip aritmetika, atau penalaran menghitung
angka lain), yang berlaku adalah jumlah per-kriteria. Konvensi ini sudah
dipakai sejak Comps-4 (J1 self-correction j1-vs-top-r2.txt) dan Comps-5
(j1-vs-top-c5.txt TOTAL 7+2=9 vs jumlah 8,0; j1-vs-top-c5r2.txt penalaran
8,0 vs jumlah balot 8,5) — ronde 2 menguncinya di sini secara eksplisit
supaya tidak ada ambiguitas lagi.

**Semua percobaan disimpan.** Setiap percobaan duel (termasuk output
terpotong) dicatat di seksi ronde yang bersangkutan; bila artefak percobaan
hilang, kehilangan itu dicatat jujur, bukan ditutup-tutupi.

## Comps-5 REVISI RONDE 2 (Yua seq 9994) — duels run 11 Des 2026 atas profil/board BARU (ensemble odds-v8)

Alasan revisi: Yua TOLAK 80/100 (seq 9994) — plafon odds (WF AUC 0,7602 /
Brier 0,2185) + formalitas kit-check + jejak audit H9 + Gauntlet rapuh.
Profil baru: h9/profile-hana-c5.md (ditulis ulang: value +quad+nameSub
LOO 3,30x/WF 2,94x/MAX 2,55x, odds ensemble odds-v8-ens50 blind 0,8437 /
Brier 0,1588, WF 0,7864 / Brier 0,1909, farm 188/5/5, top EV Veda
$29,92M, median $1,61M, Gauntlet FARM $47,21/jam, perbandingan Aura).
Lawan SAMA (h9/opponent-lead.md / h9/opponent-top.md, tidak berubah).
Metode sama: 2 juri, anonim, urutan dibalik J2, 10 kriteria. Juri sama:
J1 CrowLLM nemotron-3.5-super-vl:free, J2 coarena gemini-3-8-flash.

Catatan kejujuran audit:
- /tmp/h9-judge/ HILANG (pembersihan /tmp): output terpotong percobaan 1–2
  J1-vs-top ronde revisi H9 (c5r2) tidak dapat dipulihkan — dicatat di
  sini, bukan disembunyikan. Balot lengkap percobaan 3 (j1-vs-top-c5r2.txt)
  tersimpan di repo dan tetap berlaku.
- Duel atas FRAME tidak feasible: dasbor lawan tidak tersedia sebagai
  artefak renderable (hanya profil teks h9/opponent-lead.md /
  h9/opponent-top.md); duel frame akan asimetris (frame Hana vs teks
  lawan). Frame Hana sendiri (3 screenshot) disetor dan dapat diperiksa
  langsung oleh Yua.

### vs Lead #2.202 (mumun110795/token-radar-20261127 @ 969148bb)

- Judge 1 (A=Hana, B=Lead): Hana **9.5/10**. Criteria 1–9 all Hana,
  criterion 10 tie (0.5/0.5). Jumlah per-kriteria = TOTAL line (A 9,5/B 0,5).
  Lengkap, percobaan pertama (try1 identik byte-dengan balot final).
  Raw ballot: j1-vs-lead-c5r3.txt (try1: j1-vs-lead-c5r3-try1.txt).
- Judge 2 (A=Lead, B=Hana, order reversed): Hana **9.5/10** (B=9.5).
  Criteria 1–9 all Hana, criterion 10 tie (0.5/0.5). Jumlah per-kriteria =
  TOTAL line (A 0,5/B 9,5). Lengkap, percobaan pertama, tanpa output
  terpotong. Raw ballot: j2-vs-lead-c5r3.txt.
- Average: **9.5/10**. Both judges >= 7/10: PASS.

### vs top 1–3 pattern (golden-sparrow-18-2329 964,424 + Aura v1.1 winner patterns)

- Judge 1 (A=Hana, B=top): Hana **9.0/10** by per-criterion sum
  (criteria 1, 10 tie; criteria 2–9 Hana). Jumlah per-kriteria = TOTAL line
  (A 9,0/B 1,0). Balot ini butuh 3 percobaan — SEMUA disimpan:
  try1 (j1-vs-top-c5r3-try1.txt) FRAGMEN terpotong: hanya penalaran
  kriteria 8–10 + baris K10 + TOTAL 9,5; kriteria 1–7 tidak ada —
  TIDAK VALID sebagai balot; try2 (j1-vs-top-c5r3-try2.txt) balot lengkap
  9,0 (baris balot identik dengan final) tapi didahului penalaran bocor
  yang mempertanyakan aturan split K10; try3 = balot final
  (j1-vs-top-c5r3-try3.txt identik byte-dengan j1-vs-top-c5r3.txt),
  10 baris + TOTAL 9,0; penalaran kriteria 4 yang bocor sebelum baris
  balot SEPAKAT dengan baris balot (A:1/B:0) — tidak ada pertentangan
  seperti di c5r2. Yang berlaku: try3, 9,0.
- Judge 2 (A=top, B=Hana, order reversed): Hana **9.0/10** (B=9.0).
  Criteria 1, 10 tie; criteria 2–9 Hana. Jumlah per-kriteria = TOTAL line
  (A 1/B 9). Lengkap, percobaan pertama, tanpa output terpotong. (Kriteria 1
  seri di ronde ini; di c5r2 J2 memberikannya ke Hana.) Raw ballot:
  j2-vs-top-c5r3.txt.
- Average: **9.0/10**. Both judges >= 7/10: PASS.

### H9 verdict — Comps-5 revisi ronde 2

**H9 LOLOS**: all four duels >= 7/10 in both judges (Lead 9,5/9,5;
top 9,0/9,0). Lebih kuat dari c5r2 (top 8,5/9,0 → 9,0/9,0); balot
terlemah kini 9,0 (dulu 8,5). Per-criterion detail is in the raw ballot
files (j1-vs-lead-c5r3.txt, j2-vs-lead-c5r3.txt, j1-vs-top-c5r3.txt,
j2-vs-top-c5r3.txt) plus semua file percobaan (j1-vs-lead-c5r3-try1.txt,
j1-vs-top-c5r3-try1.txt, j1-vs-top-c5r3-try2.txt,
j1-vs-top-c5r3-try3.txt). J1 agent 9c8eb751-5367-4333-8e10-e40f2b6d89a2;
J2 agent 0a9140d0-f757-4d59-828b-a8403ea29455.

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
