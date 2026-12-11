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

## Comps-5 REVISI RONDE 3b (follow-up H9 frame, parent 11 Des ~05:50 WIB) — FRAME duels c5r5

Alasan revisi: c5r4 GAGAL gate H9 vs top-pattern (J1 6,5 < 7; J2 7,5) —
penahan K3 + K10 di kedua juri (tabel per-fold odds + ablasi collapsed,
tidak ter-render di frame). Perbaikan: frame BARU screenshots/4-model.jpg
(326.860 B, JPEG q70, sha256 ae0f6f0a…, salinan byte-identik di
out/screenshots/4-model.jpg) — tab "Model & validation", ketiga tabel
TER-RENDER TERBUKA: value-model fit quality (10 baris), odds validation
dengan blok per-fold WF 2024 0,746 / 2025 0,733 / 2025+ 0,787 (6 baris),
per-term ablation (12 baris). Operator memverifikasi dengan MEMBACA gambar.
Frames 1–3 TIDAK berubah (byte-identik c5r4). Model/board/data/dossier/
transcripts DIKUNCI — tidak ada yang diubah ronde ini.
Metode sama: 2 juri, 10 kriteria FRAME F1–F10, urutan dibalik J2, konvensi
per-criterion-sum TETAP berlaku. Juri sama: J1 CrowLLM
nemotron-3.5-super-vl:free, J2 coarena gemini-3-8-flash. Transkripsi visual
tunggal per kandidat ronde ini (h9/frame-hana-transcription-c5r5.md,
h9/frame-lead-transcription-c5r5.md — bukan per-juri seperti c5r4); frame
Lead identik c5r4 (repo sama @ 969148bb).

Keterbatasan yang dicatat jujur:
- **Prompt J1-vs-top REKONSTRUKSI, bukan file asli.** Runtime restart di
  tengah Duel 2 J1 menghapus seluruh /tmp — prompt asli c5r5
  (/tmp/h9-judge-r5/*.txt) + template prompt r4 (/tmp/h9-judge-r4/) +
  gambar kerja Lead (/tmp/h9-judge-r4/lead-*.jpg) + /tmp/shot-r5-4.jpg
  HILANG. J1 merekonstruksi prompt dari komponen kanonik yang sama:
  header verbatim, transkripsi Hana verbatim (file workspace),
  opponent-top.md verbatim, F3–F10 + aturan scoring + format output
  verbatim dari tail prompt; yang didekati hanya wording F1/F2 dan catatan
  header seksi B (makna sama). Rekonstruksi 23.079 B vs asli 23.054 B
  (+25 B). Salinan rekonstruksi + output mentah Duel 2 J1 disimpan
  durable di ~/workspace/makefun-token-radar-shot/h9-prompts-r5/
  (j1-top-r5-reconstructed.txt, j1-top-r5-raw.txt — raw identik byte-dengan
  balot final, sha256 3dc7cd72…). Balot Duel 2 J1 lengkap, jumlah
  per-kriteria = TOTAL, penalaran bocor SEPAKAT dengan baris balot — DITERIMA
  sebagai valid; TIDAK diulang (template r4 hilang sehingga prompt asli
  byte-exact tidak bisa dipulihkan; ulang hanya menambah varians sampling,
  bukan ketepatan). Prompt c5r5 lain (j1-lead, j2-lead, j2-top) dipakai JURI
  dalam bentuk ASLI sebelum wipe — balotnya tetap di repo; file promptnya
  ikut hilang, dicatat di sini.
- Kedua file J1 diawali penalaran deliberasi yang bocor sebelum blok balot
  (pola sama seperti c5r4); balot final konsisten dan yang berlaku jumlah
  per-kriteria. Di j1-vs-lead-c5r5.txt deliberasi sempat menimbang K9 = 1
  vs seri sebelum balot menetapkan seri 0,5 — timbangan terbuka, bukan
  pertentangan dengan baris balot. Tidak ada file try<N> (semua duel
  percobaan pertama, balot tidak diedit).

### vs Lead #2.202 — FRAME vs FRAME (A=Hana J1, B=Hana J2)

- Judge 1 (A=Hana, B=Lead): Hana **9.5/10**. K1–K8 semua Hana, K9 seri
  0,5/0,5, K10 Hana. Jumlah per-kriteria = TOTAL line (A 9,5/B 0,5).
  Raw ballot: j1-vs-lead-c5r5.txt (sha256 46fe3635…).
- Judge 2 (A=Lead, B=Hana, order reversed): Hana **9.5/10** (B=9,5).
  K1 0,5–1, K2 0,5–1, K3 0–1, K4 0,5–1, K5 0–1, K6 0–1, K7 0,5–1,
  K8 0,5–1, K9 0,5–0,5, K10 0–1. Jumlah per-kriteria = TOTAL line
  (A 3,0/B 9,5). Raw ballot: j2-vs-lead-c5r5.txt (sha256 a58b1c72…).
- Average: **9.5/10**. Both judges >= 7/10: PASS.

### vs top 1–3 pattern — FRAME vs TOP-PATTERN STANDARD (bukan head-to-head)

- Judge 1 (A=Hana, B=top-pattern): Hana **7.5/10** (naik dari 6,5 di c5r4
  — K3 0→0,5, K10 0→1 setelah frame 4; K9 turun 1→0,5 seri). K1 seri,
  K2 Hana, K3 seri, K4 Hana, K5 Hana, K6 seri, K7 seri, K8 Hana, K9 seri,
  K10 Hana. Jumlah per-kriteria = TOTAL line (A 7,5/B 2,5). Raw ballot:
  j1-vs-top-c5r5.txt (sha256 3dc7cd72…) — prompt rekonstruksi, lihat
  catatan di atas.
- Judge 2 (A=top-pattern, B=Hana, order reversed): Hana **9.5/10**
  (B=9,5; naik dari 7,5 di c5r4 — K3 1–0,5→1–1, K6 0,5–1 tetap, K10
  1–0→1–1). K1 seri 1–1, K2 seri 1–1, K3 seri 1–1, K4 seri 1–1,
  K5 0–1, K6 0,5–1, K7 0–0,5, K8 seri 1–1, K9 seri 1–1, K10 seri 1–1.
  Jumlah per-kriteria = TOTAL line (A 7,5/B 9,5). Raw ballot:
  j2-vs-top-c5r5.txt (sha256 791c0f9e…).
- Average: **8.5/10**. Both judges >= 7/10: PASS.

### H9 verdict — Comps-5 revisi ronde 3b

**H9 LOLOS**: all four duels >= 7/10 in both judges (Lead 9,5/9,5;
top 7,5/9,5). Balot terlemah kini 7,5 (J1 vs top — masih di atas bar 7,
tapi margin tipis 0,5; K1/K3/K6/K7/K9 seri di duel itu). Penahan c5r4
(K3 + K10) TERTUTUP oleh frame 4-model: J1 K3 0→0,5 + K10 0→1; J2 K3
dan K10 kini seri penuh 1–1. Per-criterion detail is in the raw ballot
files (j1-vs-lead-c5r5.txt, j2-vs-lead-c5r5.txt, j1-vs-top-c5r5.txt,
j2-vs-top-c5r5.txt) plus transkripsi visual (frame-hana-transcription-
c5r5.md, frame-lead-transcription-c5r5.md). J1 agent
1d64b114-6f08-43cc-aa08-da13a6b040fd; J2 agent
ac118e00-dc01-4797-9d0f-4139c57463f0.

## Comps-5 REVISI RONDE 3 (Yuko seq 10064 butir 3) — FRAME duels run 11 Des 2026 atas screenshot BARU (framing fix)

Alasan revisi: Yua TOLAK 87/100 @51c139b5 (seq 10060/10061) — H9 duel profil
teks bukan frame. Ronde ini menilai FRAME RENDER, bukan profil teks: juri
melihat screenshot dashboard yang disetor (Hana: 3 frame baru fullPage /
#detailPanel, 1-board 511.741 B, 2-detail 192.424 B, 3-filtered 511.767 B).
Metode: 2 juri, 10 kriteria FRAME (F1 board, F2 value, F3 odds, F4 farm,
F5 strip Aura, F6 integrity, F7 filter/kontrol, F8 detail, F9 thumbnail,
F10 tabel bukti — nilai HANYA dari yang terlihat di frame), urutan dibalik
J2. Juri sama: J1 CrowLLM nemotron-3.5-super-vl:free, J2 coarena
gemini-3-8-flash. Konvensi per-criterion-sum di atas TETAP berlaku.

Keterbatasan yang dicatat jujur:
- Duel frame NON-BLIND: frame tidak bisa dianonimkan tanpa mengubah gambar,
  jadi juri tahu mana frame Hana — dicatat di prompt dan balot; urutan tetap
  dibalik untuk J2 (B=Hana).
- Hermes CLI text-only (tidak ada dukungan input gambar di --help): juri
  menilai lewat TRANSSKRIPSI VISUAL yang dibuat operator dari keenam gambar
  (h9/frame-hana-transcription-c5r4-j1.md, frame-lead-transcription-c5r4-j1.md,
  frame-hana-transcription-c5r4-j2.md, frame-lead-transcription-c5r4-j2.md).
  Transkripsi dibuat dari yang terlihat di gambar, bukan dari profil teks.
- vs Lead adalah DUEL FRAME ASLI: 3 frame Lead diunduh dari repo publik
  mumun110795/token-radar-20261127 @ 969148bb (screenshots/1-board.jpg
  250.429 B, 2-detail.jpg 249.608 B, 3-filtered.jpg 250.781 B — ukuran cocok
  listing GitHub; salinan kerja /tmp/h9-judge-r4/lead-*.jpg, bukan file repo).
- vs top 1–3 BUKAN duel frame head-to-head: tidak ada satu frame entri top
  yang renderable (repo golden-sparrow-18-2329 tidak ditemukan di GitHub, 0
  hasil; opponent-top.md adalah POLA komposit dari studi). Duel 2 = frame
  Hana vs STANDAR FRAME pola top (bagian Dashboard opponent-top.md).
  Jangan diklaim sebagai duel lawan satu entri top.

### vs Lead #2.202 — FRAME vs FRAME (A=Hana J1, B=Hana J2)

- Judge 1 (A=Hana, B=Lead): Hana **9.0/10**. K1–K8 semua Hana, K9 seri
  0,5/0,5, K10 seri 0,5/0,5. Jumlah per-kriteria = TOTAL line (A 9,0/B 1,0).
  CATATAN: file diawali penalaran deliberasi yang bocor (fragmen ": 1/0 /
  K9: 0.5/0.5 or 1/0.5 / K10: ?" + penalaran F10 + timbangan aritmetika
  skenario 8,5 vs 9,5) SEBELUM blok balot; balot final konsisten
  (K7=1, K9=0,5, K10=0,5 → 9,0) dan yang berlaku jumlah per-kriteria balot.
  Tidak ada file try<N> (satu percobaan, balot tidak diedit). Raw ballot:
  j1-vs-lead-c5r4.txt.
- Judge 2 (A=Lead, B=Hana, order reversed): Hana **8.0/10** (B=8,0).
  K1 0,5–1, K2 0,5–1, K3 0–0,5, K4 0,5–1, K5 0–1, K6 0,5–1, K7 0,5–0,5,
  K8 0,5–1, K9 1–0,5, K10 0–0,5. Jumlah per-kriteria = TOTAL line
  (A 4/B 8). Lengkap, percobaan pertama, tanpa penalaran bocor. Raw ballot:
  j2-vs-lead-c5r4.txt.
- Average: **8.5/10**. Both judges >= 7/10: PASS.

### vs top 1–3 pattern — FRAME vs TOP-PATTERN STANDARD (bukan head-to-head)

- Judge 1 (A=Hana, B=top-pattern): Hana **6.5/10** — DI BAWAH BAR 7/10.
  K1 seri, K2 Hana, K3 top-pattern (A:0 — angka blind/WF terlihat tapi
  per-fold odds + tabel ablasi collapsed/tidak terlihat di frame), K4 seri,
  K5 Hana, K6 Hana, K7 Hana, K8 seri, K9 Hana, K10 top-pattern (A:0 — tidak
  ada tabel bukti per-fold/ablasi/ledger yang ter-render; semua link
  validasi collapsed). Jumlah per-kriteria = TOTAL line (A 6,5/B 3,5).
  CATATAN: file diawali penalaran deliberasi yang bocor (kalimat terpotong
  soal F3) sebelum header + blok balot; header pelabelan "FRAME vs
  TOP-PATTERN STANDARD (bukan duel frame head-to-head — tidak ada satu
  frame entri top)" ADA di file. Tidak ada file try<N>. Raw ballot:
  j1-vs-top-c5r4.txt.
- Judge 2 (A=top-pattern, B=Hana, order reversed): Hana **7.5/10** (B=7,5).
  K1 seri, K2 seri, K3 1–0,5, K4 seri, K5 0–1, K6 0,5–1, K7 0–0,5, K8 seri,
  K9 1–0,5, K10 1–0. Jumlah per-kriteria = TOTAL line (A 7,5/B 7,5).
  CATATAN: file balot TIDAK membawa header pelabelan di dalam file (klaim
  operator soal header tidak cocok dengan isi file — diverifikasi builder
  ronde 3 dengan grep: 0 kemunculan "TOP-PATTERN"/"FRAME"); pelabelan
  "frame vs top-pattern standard" dicatat DI SINI dan di laporan builder,
  bukan di dalam balot; balot tidak diedit. CATATAN K10: J2 memberi Hana
  0,5 di duel vs Lead (tabel sensitivitas net/h ter-render) tapi 0 di duel
  vs top dengan alasan bukti tampil sebagai panel teks/link tanpa tabel
  ter-render — inkonsistensi antar-duel juri yang sama, dibiarkan apa adanya;
  yang berlaku jumlah per-kriteria tiap balot. Raw ballot:
  j2-vs-top-c5r4.txt.
- Average: **7.0/10**. Both judges >= 7/10: FAIL (J1 6,5 < 7).

### H9 verdict — Comps-5 revisi ronde 3 (frame duels)

**H9 TIDAK LOLOS**: set vs Lead lolos (9,0/8,0) tapi set vs top-pattern
GAGAL gate kedua-juri-≥7/10 (J1 6,5 / J2 7,5). Penahan yang sama di kedua
juri: **K3** (J1 0, J2 0,5 — per-fold odds + tabel ablasi tidak ter-render
di frame; link validasi collapsed) dan **K10** (J1 0, J2 0 di duel top —
tidak ada tabel bukti per-fold/ablasi/ledger yang ter-render di frame
Hana). K9 (thumbnail) campur: J1 memberi Hana 1 vs pola-top tapi seri
0,5 vs Lead; J2 memberi Hana 0,5 di kedua duel (lima panel padat dinilai
kurang terbaca saat diperkecil). Temuan ini menunjuk perbaikan frame yang
konkret: tampilkan tabel validasi (per-fold odds + ablasi) dalam keadaan
TERBUKA di salah satu frame (mis. tab Model & validation), bukan di balik
link collapsed — baru duel frame ulang. Per-criterion detail is in the raw
ballot files (j1-vs-lead-c5r4.txt, j2-vs-lead-c5r4.txt, j1-vs-top-c5r4.txt,
j2-vs-top-c5r4.txt) plus transkripsi visual (frame-*-transcription-c5r4-*.md).
J1 agent 1b55b5ec-6929-4f64-a26e-041d712dcc34; J2 agent
475cccdd-f886-43ca-8248-fa02f9ee3242.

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
