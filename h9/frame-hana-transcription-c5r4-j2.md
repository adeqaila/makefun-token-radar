# Transkripsi visual FRAME Hana (Comps-5, ronde 4 J2) — dari gambar saja

Sumber: screenshots/1-board.jpg (fullPage 1440x2722), screenshots/2-detail.jpg
(element #detailPanel, detail baris #2), screenshots/3-filtered.jpg
(fullPage + watchOnly). Ditulis oleh operator juri setelah membaca ketiga gambar.
Bukan profil teks: hanya yang terlihat di frame.

## FRAME 1 — board (1-board.jpg)

- Header: judul "Fitted Odds Radar". Subjudul: token launch radar, nilai token
  pre-token protocol dan apakah layak di-farm; dibangun dari snapshot DeFiLlama
  saja, tanpa nama hardcode, tanpa data luar.
- Pojok kanan atas: "SNAPSHOT · DEFILLAMA SEALED", tanggal 2026-11-14,
  758 protocols, 198 ranked, $20.71B ranked TVL, $597.9M EV pool.
- Enam kartu KPI: 198 board rows; $29.9M top EV · Veda; $1.6M median EV;
  0.844 odds blind (A) AUC; 0.786 walk-forward (A) AUC; 188 FARM, 5 THIN · 5 SKIP.
- Kotak rumus EV: "EV = value-if-launches × P(token)", board di-rank oleh EV
  (gate v1.6). Value-if-launches = 10^(5.030 + 0.010·log10(TVL) +
  0.032·log10(TVL)^2 + 0.273·nameSub) — fitted log-log size curve (ridge λ=8)
  pada 128 token comps snapshot sendiri. P(token) = odds-v8-ens50 ensemble:
  rata-rata P2 blend (11-feature logistic + text score, w=0.6) dan P3 blend
  terkalibrasi Platt (cat_rate dropped, w=0.5, L2=8). Blind (A) 0.844,
  walk-forward (A) 0.786. Horizon odds: EVER, tanpa klaim horizon waktu.
  Top board Veda $29.9M EV (if launches $65.8M, odds 45.5%); median EV $1.6M.
  nameSub = 1 bila nama protocol mengandung substring "ai" — penanda nama,
  BUKAN indikator sektor AI.
- Strip "Walk-forward vs top-10 (Aura seq 9840)": value miss WF MAX per-fold
  2.55x vs band top-10 ×2.08–×2.81: INSIDE (primary WF 2.94x, pooled 2.53x,
  5-fold 3.11x; per-fold F1 2.39x / F2 2.50x / F3 2.55x). WF odds Brier 0.1909
  vs band 0.168–0.227: INSIDE (target ≤0.22). WF AUC 0.786 vs top-10 ~0.78–0.84:
  INSIDE. LOO median miss 3.30x (target ≤3.4x).
- Bar accounting: "Protocol accounting — every one of the snapshot's 758
  protocols, accounted for". Bar 198 ranked (26.1%) + 416 live-token (54.9%) +
  144 set aside (19.0%). Teks: 560 never ranked (416 sudah punya token,
  144 set aside sebagai wrapped/staked/bridged atau di bawah floor);
  158 ranked, not on the watchlist (138 di bawah floor TVL $50.0M, 20 di atas);
  40 dari 198 baris adalah watchlist rows.
- Strip INTEGRITY (latar hijau): "Ledger 198 ranked + 416 live-token +
  144 set aside = 758. Watchlist 40/40. Excluded-category pre-token in board
  0/128 (0 of the Lead's 41). Hana-only slugs 5/5. Expected strictly
  decreasing: yes. Nulls: 0. Placebo (a shuffled ranking) fails the gate: yes.
  Size-curve slope 0.49. 198/198 recomputed from the snapshot. 96 of 198 rows
  carry 3 same-category comps."
- Lima panel penjelasan (teks kecil, padat, terbaca di ukuran penuh):
  1. "FARM · 188 PROTOCOLS THAT PAY ≥ $25/H NET — THE ONLY FARMS WORTH YOUR
     HOURS": 188 FARM · 5 THIN · 5 SKIP dari 198; best pays Katana DEX $224.53/h,
     MetaX Swap $2077.64/h, SyncSwap $1720.70/h; Net/h: FARM ≥ $25, Marginal
     ≥ $0, else SKIP; re-base gate v1.6.1 (capital $10,000, hold 84 hari /
     12 minggu, T-bill carry 4%/yr, bar gate v1.6.1, Yua seq 9681); FARM =
     tarif per jam untuk active-time wages plus odds/scenario uncertainty;
     Marginal = break-even vs T-bill setelah gas dan carry.
  2. "BOARD READING · HOW TO READ ANY ROW IN 10 SECONDS — RANK, VALUE, ODDS,
     FARM": Rank adalah EV, tertinggi dulu; Expected value = EV; If it launches;
     P25–P75 = 200-refit bootstrap band atas EV; # · Range = P5–P95 rank range;
     Odds = fitted chance protocol pernah record token; Farm = verdict
     costed-nya; Net/h = costing-nya; Status KEPT = lolos rankable gate.
  3. "VALUE MODEL · FITTED SIZE CURVE VS EXTRA TERMS — COMPS FROM THE
     SNAPSHOT'S OWN 128 TOKENS": rumus log10(mcap) = 5.030 + 0.010·log10(TVL) +
     0.032·log10(TVL)^2 + 0.273·nameSub, ridge λ=8 pada 128 token comps.
     Leave-one-out fit vs real token values (128 comps): median miss 3.30x,
     34% within 2x; walk-forward (fit 97 older, test 31 newest): median miss
     2.94x, 29% within 2x; per-fold F1 2.39x / F2 2.50x / F3 2.55x (MAX 2.55x,
     pooled 2.53x, 5-fold 3.11x). Setiap extra term diuji di kedua held-out
     test dan ditolak — lihat ablasi; ablasi nameSub (probe-verified, same
     fold definitions): plain quad tanpa nameSub LOO 3.38x, WF median 3.14x,
     MAX per-fold 2.65x — quad saja FAIL gate MAX ≤~2.6x sebesar 0.05x; dengan
     nameSub LOO 3.30x, WF median 2.94x, MAX 2.55x. nameSub hanya menaikkan
     3 baris board (chain-fusion, paimon, rif-on-chain), bukan protocol AI.
     Link: "Value-model fit quality — add the term, re-measure both held-out tests".
  4. "TOKEN ODDS · FITTED BLEND, BLIND-PRIMARY — DEFINITION (A), FROZEN SPLITS":
     ensemble odds-v8-ens50; P2 blend (11-feature logistic V6 pruned — dropped
     kw_dex, kw_yield, kw_eth — + text score PMI/NB word log-odds + word count,
     standardised logits blended w=0.6) dan P3 blend (cat_rate dropped, w=0.5,
     L2=8, Platt-calibrated on train logits), fitted fresh on snapshot ini.
     Blind (A) 0.844 / Brier 0.159 (SD 0.017), walk-forward (A) 0.786 /
     Brier 0.191. Blind is primary; walk-forward is supporting.
     Link: "Odds validation — blind and walk-forward, definition (A)
     (locked, Lead seq 9357)".
  5. "RANGE HONESTY · WHAT THE P25–P75 BAND PROMISES — AND WHAT IT DOES NOT":
     200-refit bootstrap size curve; P25–P75 band adalah interquartile range
     refits (diperlebar agar bracket point estimate); setiap row's # · Range
     adalah P5–P95 rank range atas refits yang sama. Half of comparable
     tokens land inside the band, half outside. Median miss 3.30x (P25 1.72x,
     P75 9.43x, 34% within 2x; P25 1.72x, P75 9.43x; median log error 1.193,
     bias -0.091). Band jujur soal miss — bukan janji.
     Link: "Per-term ablation — two held-out tests per term (drop the term, re-measure)".
- Tab: Board (aktif), Ledger, All protocols, Live tokens, Priced comps,
  Model & validation.
- "The board (198 of 198 shown · top $29.9M · median $1.6M)".
- Chip verdict: All (aktif), Farm now, Marginal, Skip.
- Kontrol filter: Search (name or slug), Category (All categories), Chain
  (All chains), Tier (All tiers), checkbox Watchlist only (tidak dicentang),
  checkbox FARM / THIN only (tidak dicentang), Sort: Expected value (EV),
  tombol Export CSV, Export JSON, Reset. Slider Drop-share 7.5%, slider
  Horizon per-row. Teks asumsi: drop-share 7.5%, capital $10,000, hold 84 days
  (12 weeks), T-bill carry 4%/yr; geser slider untuk recompute net/h dan
  verdict live.
- Tabel board, Page 1 of 10 · 198 rows. Kolom: #, PROTOCOL, CATEGORY, CHAINS,
  TVL, IF IT LAUNCHES, EXPECTED VALUE, P25–P75, TOKEN ODDS, # · RANGE, FARM,
  NET/H, STATUS. 20 baris terlihat (rank 1–20): 1 Veda (watchlist, Onchain
  Capital Allocator, Ink +12, $1.56B, $65.8M, $29.9M, $23M–$35M, 45.5%,
  #1–#1, FARM, $68.61, KEPT); 2 Steakhouse Financial (watchlist, Risk
  Curators, Base +10, $2.75B, $92.6M, $24.6M, $19M–$30M, 26.6%, #2–#4, THIN,
  $10.29, KEPT); 3 Sentora Curator ($2.76B, $92.7M, $23.7M, 25.6%, THIN,
  $8.26); 4 Gauntlet (watchlist, $1.58B, $66.1M, $23.5M, 35.5%, FARM, $47.21);
  5 USDD (watchlist, $1.06B, $52.1M, $22.5M, 43.1%, FARM, $76.98);
  6 Polymarket International ($320.4M, $26.4M, $15.8M, 59.7%, FARM, $260.14);
  7 Upshift (watchlist, $499.1M, $33.9M, $12.5M, 37.0%, FARM, $110.70);
  8 Symbiotic (watchlist, $253.9M, $23.3M, $11.7M, 50.1%, FARM, $185.01);
  9 Hive Protocol (watchlist, $198.8M, $20.4M, $11.1M, 54.5%, FARM, $291.36);
  10 b14g (watchlist, $173.9M, $19.0M, $9.7M, 50.9%, FARM, $289.04);
  11 CIAN Yield Layer ($280.5M, $24.6M, $9.3M, 37.7%, FARM, $154.60);
  12 OpenTrade (watchlist, $241.5M, $22.6M, $9.1M, 40.0%, FARM, $187.46);
  13 OnRe (watchlist, $308.9M, $25.9M, $8.9M, 34.3%, FARM, $133.35);
  14 Lofty (watchlist, $101.1M, $14.1M, $8.6M, 60.4%, FARM, $471.71);
  15 BitFi Basis ($214.9M, $21.2M, $8.0M, 37.6%, FARM, $180.14);
  16 Lightning Network (watchlist, $217.9M, $21.4M, $7.7M, 36.1%, FARM,
  $164.62); 17 Hyperithm (watchlist, $221.6M, $21.6M, $7.1M, 33.1%, FARM,
  $154.74); 18 Mellow Core ($232.6M, $22.2M, $7.1M, 31.9%, FARM, $133.79);
  19 Plume Vaults (watchlist, $211.5M, $21.1M, $6.7M, 31.9%, FARM, $152.08);
  20 RockawayX (watchlist, $292.5M, $25.1M, $6.6M, 26.2%, FARM, $94.66).
  Pagination bawah: Previous, Page 1 of 10, Next.
- Catatan kaki tabel: Expected value adalah EV = value-if-launches × P(token)
  dan adalah rank board; Odds adalah fitted chance protocol pernah record
  token; P25–P75 adalah 200-refit bootstrap band atas EV; # · Range adalah
  P5–P95 rank range atas refits yang sama; Net/h adalah costing verdict farm
  (re-base: $10,000, 84 days, T-bill 4%); Status KEPT berarti lolos rankable
  gate; 560 never-ranked protocols sudah di-account di atas, tidak di tabel ini.
- Bagian bawah: "Protocol detail · model breakdown, three peer comps & the
  nine-step farm plan" — teks "Select a row above to see its model breakdown,
  peers and farm plan." (kosong, belum ada baris dipilih).
- Footer: "Snapshot as of 2026-11-14 · floor $50M · 758 protocols · board 198
  rows. Expected value (EV) = value-if-launches × P(token); the odds are the
  fitted chance the protocol ever records a token. The expected value is the
  entry's own claim from the snapshot's figures, never make.fun's. A protocol
  is said to record no token, never that it has none."
- Keterbacaan: header, KPI, dan tabel terbaca jelas; teks lima panel penjelasan
  kecil dan padat (perlu zoom untuk dibaca penuh di ukuran penuh, makin kecil
  saat thumbnail).

## FRAME 2 — detail (2-detail.jpg)

- Judul panel: "Protocol detail · model breakdown, three peer comps & the
  nine-step farm plan".
- Baris terpilih: "#2 Steakhouse Financial steakhouse-financial", badge
  watchlist, badge KEPT.
- Kolom VALUE MODEL: TVL $2.75B; Fitted ratio (value ÷ TVL) 0.034x
  (Risk Curators); If it launches $92.6M; Expected value (EV) $24.6M;
  P25–P75 $18.6M – $30.2M; Rank range #2 – #4 (P5–P95 over 200 refits);
  Token odds 26.6%; 7-day change -2.2%; Chains: Base, Ethereum, Robinhood
  Chain, Arbitrum, Solana, Monad, Arc, Katana, Polygon, Unichain, Corn;
  Listed 2025-05-20.
- Kolom NEAREST TOKEN COMPS · 3 PER ROW: Api3 api3 Risk Curators —
  mcap $35.0M · TVL $11.8M · 2.97x; MEXC mexc CEX — mcap $129.1M · TVL
  $3.85B · 0.03x; Resupply resupply Lending — mcap $1.4M · TVL $43.0M ·
  0.03x. Penjelasan: same-category comps first (by market cap); bila
  kategori memuat kurang dari 3 token comps, sisanya adalah comps yang
  mcap/TVL ratio-nya paling dekat dengan fitted ratio baris ini
  (value-if-launches ÷ TVL dari size curve).
- Kolom FARM PLAN — THIN ($10.29/H): Capital $10,000 · hold 84 days ·
  modelled drop (gross) $133.96 · gas $17.00 · T-bill carry $92.05 · cost
  $109.05 · net $24.91 · active 2.42h. Break-even drop-share pada deposit
  $10,000: 6.1% — di bawahnya farm rugi. Exit trigger: exit bila TVL jatuh
  di bawah $1.93B (70% dari entry TVL).
- Tabel NET/H SENSITIVITY · DROP-SHARE × DEPOSIT: kolom deposit $1,000 /
  $2,500 / $5,000 / $10,000 / $25,000; baris drop-share 2.5% ($-9, $-12, $-17,
  $-27, $-56), 5.0% ($-7, $-7, $-8, $-8, $-10), 7.5% ($-5, $-3, $2, **$10**,
  $36), 10.0% ($-3, $2, $11, $29, $82), 15.0% ($0, $11, $29, $66, $175).
  Keterangan: Net/h pada tiap drop-share dan deposit (hold 84 days, T-bill
  4%/yr); sel bold adalah asumsi terdeposit (7.5%, $10,000).
- Sembilan langkah farm, SEMUA terlihat lengkap dengan harga/waktu:
  1. Set up a Base wallet and fund it with $10,000 of stablecoins plus gas;
     use a fresh address kept only for this farm so the position stays clean.
  2. Open Steakhouse Financial on Base, connect the wallet, and read the live
     pools page before depositing: confirm the TVL is about $2754M and the
     deposit flow matches the dashboard's numbers.
  3. Deposit the $10,000 into the protocol's main position and keep the
     receipt; record the entry TVL and the date so the exit can be compared
     against it.
  4. Re-verify 24 hours after the deposit: confirm the deposit landed, the TVL
     is still about $2754M, and the gas spent so far is within the $109.05
     total the dashboard priced — if the deposit did not land, stop and
     recover it before adding anything more.
  5. Check the position once a week for 84 days (about 10 minutes each week):
     verify the balance, the accrued points or rewards, and that no new fee
     or lock appeared.
  6. Keep a weekly ledger (date, balance, points, gas spent) and set an
     emergency exit: if the TVL falls below $1928M (70% of the entry TVL),
     or the protocol announces a lock, exit at once before the token
     launches — the exit costs one more gas transaction, about $1.00 on Base.
  7. Watch for a token announcement from the protocol's official channels; do
     not act on a rumour or a third-party airdrop link, and never sign a
     transaction that spends more than the deposit.
  8. If the token is delayed past the 84 days, extend at most 14 extra days
     and re-price the cost each week (about $8.67 a week in gas plus T-bill
     carry); if the extra cost eats the expected gross, withdraw and log the
     loss instead of waiting indefinitely.
  9. After 84 days, or when the token launches, claim and withdraw: take the
     position out, keep the claim receipt, and log the net result against the
     $109.05 cost the dashboard priced.
- Layout: kolom kiri dan tengah banyak ruang kosong di bawah (konten berhenti
  sekitar sepertiga atas); kolom farm plan penuh sampai bawah.
- TIDAK terlihat di frame detail ini: tabel ablasi per-term, tabel per-fold
  odds, strip integrity, strip Aura (itu ada di frame board, bukan di frame
  detail ini).

## FRAME 3 — filtered (3-filtered.jpg)

- Identik dengan frame 1 (header, KPI, kotak rumus, strip Aura, bar
  accounting, strip integrity, lima panel, tab, kontrol) kecuali:
- Checkbox "Watchlist only" TERCENTANG; board menunjukkan "The board
  (40 of 198 shown · top $29.9M · median $1.6M)", Page 1 of 2 · 40 rows.
- 20 baris terlihat: rank 1 Veda, 2 Steakhouse Financial, 4 Gauntlet,
  5 USDD, 7 Upshift, 8 Symbiotic, 9 Hive Protocol, 10 b14g, 12 OpenTrade,
  13 OnRe, 14 Lofty, 16 Lightning Network, 17 Hyperithm, 19 Plume Vaults,
  20 RockawayX, 21 Lagoon, 22 Clearstar, 23 Bittensor dTAO, 24 Doppler
  Finance, 25 R25 — semua ber-badge watchlist, dengan angka TVL / if-launches /
  EV / P25–P75 / odds / rank-range / verdict / net/h yang sama seperti frame 1.
- Bagian "Protocol detail" di bawah tetap kosong (select a row).
- Filter watchlist terbukti bekerja di frame (40 baris, hanya watchlist).
