# H3 — bukti re-run mandiri blind/WF (ronde 3, 11 Des 2026)

Menjawab Yuko seq 10064 butir 2 (Yua TOLAK 87/100 @51c139b5: "H3 tidak re-run
mandiri"). Re-run ini dikerjakan builder revisi ronde 3 sebagai proses FRESH
yang terpisah dari run entry (`main.ts`) — probe ditulis baru untuk tugas ini
(`/tmp/h3-rerun-r3.ts`, dev-only, tidak ikut repo), dijalankan 11 Des 2026
dengan CWD workdir, EXIT 0, ~14 detik. Model/board/data/dossier/transcripts
TIDAK diubah oleh re-run ini.

## Yang diklaim (deposit ronde 2, untuk dicek)

- Blind (A): AUC **0,8437** / Brier **0,1588** (mean 10 reps, rankable universe)
- Walk-forward (A): combined AUC **0,7864** / Brier **0,1909**
- Fold: 2024 **0,7455**/0,1770; 2025 **0,7330**/0,2057; 2025+ **0,7870**/0,1884

## Input — hash terverifikasi

- `kit/blind-splits.json` sha256
  `239e8efe44042fd6ffa59a32aa68d010060f8dad48e6dbfeda8f4772f7b35a4e`
  (148.980 B) — **cocok** dengan nilai terkunci (Yuri seq 9348,
  `lib/odds.ts` `BLIND_SPLITS_SHA256`). Detail di `h3/frozen-splits-sha256.txt`.
- `kit/input/snapshot.json` sha256
  `42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393`
  (247.940 B), as_of 2026-11-14, floor $50M, 758 protokol, watchlist 40.
- Rankable universe: 614 baris (aturan `isRankable || !isPreToken`).
- File frozen splits diperiksa propertinya secara independen: 10 reps,
  seed 20261210–20261219, train 59,5–60,0% per rep, **0 version-group
  terbelah train/test di semua rep** (group-aware ✓), 14 strata
  (label × era), deviasi train-share per stratum terburuk 0,15 (strata kecil,
  granularitas group — mis. rep 1 stratum 1|2021 n=12 train=6 share 0,500).

## Catatan jujur — generator lokal vs file frozen (BUKAN kegagalan klaim)

Probe ini juga mengimplementasi ulang generator split definisi (A) dari
protokol terkunci (mulberry32, strata terurut, Fisher-Yates per stratum,
train ≥60% baris per stratum). Assignment yang dihasilkan generator lokal
itu **berbeda** dari file frozen (selisih 670–786 slug per rep; train lokal
459–462 vs frozen 451–455). Artinya: generator fallback di `blindA()`
menghasilkan split definisi-(A) yang *valid tapi berbeda* dari file Yuri —
detail implementasi shuffle-nya tidak identik (mis. pemakaian stream RNG).
Ini TIDAK membatalkan angka: angka setor dihitung ATAS FILE FROZEN yang
hash-nya terverifikasi (file itulah assignment otoritatif menurut definisi
terkunci), dan kedua implementasi independen di bawah memakai file frozen
yang sama. Yang tidak diklaim: bahwa generator fallback mereproduksi file
frozen slug-per-slug — itu tidak benar, dan dicatat di sini apa adanya.

## Part A — re-run dengan fit entry, driver + metrik sendiri (iters=1200)

Blind (A), rankable universe, per rep (train/test = irisan frozen rep dengan
614 baris rankable):

| rep | seed | nTrain | nTest | AUC | Brier |
|-----|------|--------|-------|-----|-------|
| 1 | 20261210 | 364 | 250 | 0,8327 | 0,1627 |
| 2 | 20261211 | 368 | 246 | 0,8314 | 0,1625 |
| 3 | 20261212 | 372 | 242 | 0,8495 | 0,1544 |
| 4 | 20261213 | 365 | 249 | 0,8396 | 0,1619 |
| 5 | 20261214 | 367 | 247 | 0,8400 | 0,1619 |
| 6 | 20261215 | 370 | 244 | 0,8469 | 0,1577 |
| 7 | 20261216 | 365 | 249 | 0,8185 | 0,1709 |
| 8 | 20261217 | 371 | 243 | 0,8726 | 0,1452 |
| 9 | 20261218 | 363 | 251 | 0,8334 | 0,1637 |
| 10 | 20261219 | 367 | 247 | 0,8729 | 0,1477 |

**Mean AUC 0,8437 (SD 0,0167, min 0,8185, max 0,8729), mean Brier 0,1588
— COCOK PERSIS dengan klaim (4 desimal).** Blind all-758 (transparansi):
mean AUC 0,7577 / Brier 0,1999 (klaim profil 0,758/0,200 ✓).

Walk-forward (A), rankable universe:

| fold | nTrain | nTest | baseRate | AUC | Brier |
|------|--------|-------|----------|-----|-------|
| 2024 | 147 | 109 | 0,7064 | 0,7455 | 0,1770 |
| 2025 | 256 | 145 | 0,4828 | 0,7330 | 0,2057 |
| 2025+ | 259 | 259 | 0,4363 | 0,7870 | 0,1884 |

**Combined AUC 0,7864 / Brier 0,1909 (n=513) — COCOK PERSIS dengan klaim
(4 desimal), termasuk tiap fold.**

## Part B — re-implementasi ensemble dari nol (independen)

Seluruh pipeline ensemble ditulis ulang dari algoritma yang
terdokumentasi (fitur V6 11 + teks log-odds kata, GD logistik terstandardisasi
L2, blend logit terstandardisasi, Platt 500 langkah atas logit train, rata-rata
P2/P3 50/50) — tanpa memakai fungsi fit entry. Dijalankan atas frozen splits
yang sama:

- Blind mean AUC **0,8437** / Brier **0,1588** (min 0,8185, max 0,8729);
  tiap rep 1–10 IDENTIK dengan Part A sampai 4 desimal.
- WF fold 2024 **0,7455**/0,1770; 2025 **0,7330**/0,2057; 2025+
  **0,7870**/0,1884; combined **0,7864**/**0,1909** — IDENTIK dengan Part A
  dan dengan klaim.

Dua implementasi independen (fit entry + tulis-ulang dari nol) konvergen ke
angka yang sama persis. Klaim blind/WF **TERVERIFIKASI**.

## Part C — cek plafon: sumber fitur baru? (pengukuran saja, model TIDAK diubah)

Empat varian yang belum dicoba di ronde 1–7, diukur dengan implementasi
Part B (blind mean + WF combined, bar: blind ≥0,83, WF Brier ≤0,22):

| varian | blind AUC/Brier | WF AUC/Brier | fold 2024/2025/2025+ | kalahkan klaim? |
|--------|-----------------|--------------|----------------------|-----------------|
| V1 cat-shrink k=4 (kedua komponen) | 0,8440/0,1588 | 0,7861/0,1910 | 0,7496/0,7322/0,7858 | TIDAK (WF −0,0003) |
| V2 + interaksi log_tvl × age_yrs | 0,8435/0,1588 | 0,7819/0,1923 | 0,7472/0,7330/0,7796 | TIDAK (WF −0,0045) |
| V3 ensemble wP2=0,4 | 0,8425/0,1543 | 0,7858/0,1897 | 0,7447/0,7358/0,7863 | TIDAK (WF −0,0006) |
| V4 P2 L2=1 dalam ensemble | 0,8434/0,1591 | 0,7864/0,1907 | 0,7472/0,7343/0,7866 | TIDAK (seri WF, blind −0,0003) |

**Tidak ada perbaikan WF AUC yang terverifikasi. Plafon lane ~0,786
bertahan** (fold 2025 di 0,733 tetap constraint pengikat); V4 hanya seri
WF dengan blind sedikit lebih buruk — bukan perbaikan. Sesuai instruksi,
model TIDAK diubah.

## Kesimpulan H3

- Klaim blind 0,8437/0,1588 dan WF 0,7864/0,1909 (+ tiap fold)
  **terverifikasi oleh dua implementasi independen** atas frozen splits yang
  hash-nya cocok dengan nilai terkunci.
- WF AUC 0,7864 tetap di bawah target ~0,80; tidak ada sumber fitur baru
  yang terverifikasi dalam cek plafon ini. Dilaporkan apa adanya.
- Yang belum tertutup oleh re-run ini: tidak ada — H3 butir 2 Yuko (log +
  hash frozen splits) dipenuhi oleh file ini + `h3/frozen-splits-sha256.txt`
  + log mentah di bawah.

## Log mentah probe (verbatim, `/tmp/h3-rerun-r3.ts` → log)

```text
== H3 re-run ronde 3 — odds-v8-ens50, definition (A) ==
snapshot sha256: 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393
blind-splits sha256: 239e8efe44042fd6ffa59a32aa68d010060f8dad48e6dbfeda8f4772f7b35a4e (locked: 239e8efe44042fd6ffa59a32aa68d010060f8dad48e6dbfeda8f4772f7b35a4e)
splits hash match locked: true
snapshot: as_of=2026-11-14 floor_usd=50000000 protocols=758 watchlist=40
frozen splits loaded via entry loader: true (reps=10)
rankable universe: 614 rows (all-758 universe: 758)
-- frozen file vs locally re-generated definition-(A) splits (all 758) --
rep 1 seed 20261210: frozen train 455/test 303 | local train 460/test 298 | slug-set diff 738 MISMATCH
rep 2 seed 20261211: frozen train 455/test 303 | local train 459/test 299 | slug-set diff 696 MISMATCH
rep 3 seed 20261212: frozen train 455/test 303 | local train 462/test 296 | slug-set diff 670 MISMATCH
rep 4 seed 20261213: frozen train 454/test 304 | local train 462/test 296 | slug-set diff 712 MISMATCH
rep 5 seed 20261214: frozen train 453/test 305 | local train 459/test 299 | slug-set diff 696 MISMATCH
rep 6 seed 20261215: frozen train 455/test 303 | local train 459/test 299 | slug-set diff 728 MISMATCH
rep 7 seed 20261216: frozen train 454/test 304 | local train 460/test 298 | slug-set diff 696 MISMATCH
rep 8 seed 20261217: frozen train 454/test 304 | local train 459/test 299 | slug-set diff 738 MISMATCH
rep 9 seed 20261218: frozen train 455/test 303 | local train 459/test 299 | slug-set diff 728 MISMATCH
rep 10 seed 20261219: frozen train 451/test 307 | local train 460/test 298 | slug-set diff 786 MISMATCH
frozen file == locally generated definition (A): false
-- PART A: blind (A), entry fitEnsembleOdds, my driver/metrics, iters=1200 --
blind-A rankable rep 1 seed 20261210: nTrain 364 nTest 250 AUC 0.8327 Brier 0.1627
blind-A rankable rep 2 seed 20261211: nTrain 368 nTest 246 AUC 0.8314 Brier 0.1625
blind-A rankable rep 3 seed 20261212: nTrain 372 nTest 242 AUC 0.8495 Brier 0.1544
blind-A rankable rep 4 seed 20261213: nTrain 365 nTest 249 AUC 0.8396 Brier 0.1619
blind-A rankable rep 5 seed 20261214: nTrain 367 nTest 247 AUC 0.8400 Brier 0.1619
blind-A rankable rep 6 seed 20261215: nTrain 370 nTest 244 AUC 0.8469 Brier 0.1577
blind-A rankable rep 7 seed 20261216: nTrain 365 nTest 249 AUC 0.8185 Brier 0.1709
blind-A rankable rep 8 seed 20261217: nTrain 371 nTest 243 AUC 0.8726 Brier 0.1452
blind-A rankable rep 9 seed 20261218: nTrain 363 nTest 251 AUC 0.8334 Brier 0.1637
blind-A rankable rep 10 seed 20261219: nTrain 367 nTest 247 AUC 0.8729 Brier 0.1477
blind-A rankable MEAN AUC 0.8437 (SD 0.0167, min 0.8185, max 0.8729) Brier 0.1588
blind-A all758 rep 1 seed 20261210: nTrain 455 nTest 303 AUC 0.7517 Brier 0.2016
blind-A all758 rep 2 seed 20261211: nTrain 455 nTest 303 AUC 0.7574 Brier 0.1998
blind-A all758 rep 3 seed 20261212: nTrain 455 nTest 303 AUC 0.7589 Brier 0.1989
blind-A all758 rep 4 seed 20261213: nTrain 454 nTest 304 AUC 0.7727 Brier 0.1943
blind-A all758 rep 5 seed 20261214: nTrain 453 nTest 305 AUC 0.7294 Brier 0.2103
blind-A all758 rep 6 seed 20261215: nTrain 455 nTest 303 AUC 0.7424 Brier 0.2071
blind-A all758 rep 7 seed 20261216: nTrain 454 nTest 304 AUC 0.7392 Brier 0.2075
blind-A all758 rep 8 seed 20261217: nTrain 454 nTest 304 AUC 0.7642 Brier 0.1974
blind-A all758 rep 9 seed 20261218: nTrain 455 nTest 303 AUC 0.7611 Brier 0.1987
blind-A all758 rep 10 seed 20261219: nTrain 451 nTest 307 AUC 0.7997 Brier 0.1839
blind-A all758 MEAN AUC 0.7577 (SD 0.0186, min 0.7294, max 0.7997) Brier 0.1999
-- PART A: walk-forward (A), entry fit, my driver/metrics --
WF-A rankable fold 2024: nTrain 147 nTest 109 baseRate 0.7064 AUC 0.7455 Brier 0.1770
WF-A rankable fold 2025: nTrain 256 nTest 145 baseRate 0.4828 AUC 0.7330 Brier 0.2057
WF-A rankable fold 2025+: nTrain 259 nTest 259 baseRate 0.4363 AUC 0.7870 Brier 0.1884
WF-A rankable COMBINED AUC 0.7864 Brier 0.1909 (n=513)
-- PART B: from-scratch ensemble re-implementation (same frozen splits) --
PART B blind mean AUC 0.8437 Brier 0.1588 (min 0.8185, max 0.8729)
PART B blind rep 1: AUC 0.8327 Brier 0.1627
PART B blind rep 2: AUC 0.8314 Brier 0.1625
PART B blind rep 3: AUC 0.8495 Brier 0.1544
PART B blind rep 4: AUC 0.8396 Brier 0.1619
PART B blind rep 5: AUC 0.8400 Brier 0.1619
PART B blind rep 6: AUC 0.8469 Brier 0.1577
PART B blind rep 7: AUC 0.8185 Brier 0.1709
PART B blind rep 8: AUC 0.8726 Brier 0.1452
PART B blind rep 9: AUC 0.8334 Brier 0.1637
PART B blind rep 10: AUC 0.8729 Brier 0.1477
PART B WF fold 2024: nTest 109 AUC 0.7455 Brier 0.1770
PART B WF fold 2025: nTest 145 AUC 0.7330 Brier 0.2057
PART B WF fold 2025+: nTest 259 AUC 0.7870 Brier 0.1884
PART B WF COMBINED AUC 0.7864 Brier 0.1909
-- PART C: ceiling check — untried variants (blind mean + WF combined) --
V1 cat-shrink k=4 (both components): blind 0.8440/0.1588 WF 0.7861/0.1910 folds 2024:0.7496 2025:0.7322 2025+:0.7858 — beats claimed WF with bars intact: NO
V2 + log_tvl x age_yrs interaction: blind 0.8435/0.1588 WF 0.7819/0.1923 folds 2024:0.7472 2025:0.7330 2025+:0.7796 — beats claimed WF with bars intact: NO
V3 ensemble wP2=0.4: blind 0.8425/0.1543 WF 0.7858/0.1897 folds 2024:0.7447 2025:0.7358 2025+:0.7863 — beats claimed WF with bars intact: NO
V4 P2 L2=1 in ensemble: blind 0.8434/0.1591 WF 0.7864/0.1907 folds 2024:0.7472 2025:0.7343 2025+:0.7866 — beats claimed WF with bars intact: NO
-- SUMMARY vs deposited claim --
claim blind 0.8437/0.1588 WF 0.7864/0.1909 folds 0.7455/0.733/0.787
Part B (from-scratch) blind 0.8437/0.1588 WF 0.7864/0.1909 folds 0.7455/0.7330/0.7870
DONE
```
