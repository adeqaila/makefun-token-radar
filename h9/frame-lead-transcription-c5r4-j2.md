# Transkripsi visual FRAME Lead (Comps-5, ronde 4 J2) — dari gambar saja

Sumber: /tmp/h9-judge-r4/lead-1-board.jpg, lead-2-detail.jpg,
lead-3-filtered.jpg (diunduh dari repo publik mumun110795/token-radar-20261127
@ 969148bb). Ditulis oleh operator juri setelah membaca ketiga gambar.
Bukan profil teks: hanya yang terlihat di frame.

## FRAME 1 — board (lead-1-board.jpg, 1440x900)

- Header: logo titik hijau + judul monospace "TOKEN RADAR". Subjudul: "A fitted
  radar for token launches: every pre-token protocol in the snapshot, priced by
  a curve fitted to the protocols that already trade — never a guessed
  multiple."
- Pojok kanan atas: snapshot 2026-11-14; source DeFiLlama
  https://api.llama.fi/protocols, fetched 2026-11-14T01:18:33.201Z; floor
  $50,000,000 · model radar-fitted-2.
- Tab: BOARD (aktif, hijau), LIVE TOKENS, MODEL & PROOF.
- Kotak ringkasan (satu blok teks): "watchlist covered 40/40 · ranked 234
  pre-token · ledger 758/758 protocols accounted for · verdicts 46 FARM ·
  73 THIN · 115 SKIP · curve graded blind: median miss ×7.35 (size split),
  ×2.33 (leave-one-out)".
- Kontrol filter: SEARCH (name or slug), CATEGORY (all categories), CHAIN
  (all chains), VERDICT (all verdicts), MIN TVL (any), checkbox "watchlist
  only" (tidak dicentang).
- Teks penjelasan: "The board ranks pre-token protocols only, by implied
  value: what the fitted curve prices each one at, from its own TVL, 7-day
  growth and age. Token odds are the share of look-alike protocols in this
  snapshot that already record a token. Click a column to sort, a row for the
  full dossier and farm plan."
- Tabel board. Kolom: #, PROTOCOL, TVL, 7D, IMPLIED VALUE (panah sort),
  TOKEN ODDS, EXPECTED VALUE, VERDICT. Hanya 8 baris terlihat (viewport
  1440x900, tabel terpotong di bawah — baris ke-8 Veda sebagian):
  1 CCIP — Bridge · Ethereum, Solana, Avalanche +18 — TVL $1.80B, 7D -2.9%,
  implied $184.1M, odds 35%, expected $64.1M, THIN;
  2 USDT0 — Bridge · Ethereum — $3.57B, +6.4%, $162.4M, 59%, $96.6M, FARM;
  3 Steakhouse Financial (WATCHLIST) — Risk Curators · Base, Ethereum,
  Robinhood Chain +8 — $2.75B, -2.2%, $121.3M, 57%, $69.1M, FARM;
  4 Sentora Curator — Risk Curators · Ethereum, Ink, Solana +1 — $2.76B,
  +2.4%, $120.5M, 51%, $62.0M, FARM;
  5 Unit — Bridge · Bitcoin, Zcash, Ethereum +5 — $851.8M, -11.0%, $113.4M,
  59%, $67.1M, FARM;
  6 Bittensor dTAO (WATCHLIST) — Dexs · Bittensor — $376.0M, -6.6%, $113.1M,
  20%, $23.1M, THIN;
  7 Nonce Capital (WATCHLIST) — Risk Curators · Ethereum, Optimism — $513.8M,
  -9.7%, $106.2M, 19%, $20.0M, THIN;
  8 Veda (WATCHLIST) — Onchain Capital Allocator · Ink, Ethereum, Optimism
  +10 — $1.56B, -8.3%, $101.0M, 59%, $60.0M, FARM (baris terpotong di tepi
  bawah gambar).
- TIDAK terlihat di frame board ini: rumus fitted curve; angka blind AUC /
  Brier / walk-forward AUC / Brier; tabel per-fold; tabel ablasi; strip
  perbandingan vs top-10; strip integrity (ledger selain "758/758", placebo,
  slope kurva); net per jam / biaya gas / carry; kolom P25–P75 atau rank range;
  median implied value; tombol export; slider asumsi; pagination.
- Keterbacaan: tipografi monospace besar, kontras hijau-hitam tinggi; header,
  angka, dan label terbaca jelas bahkan diperkecil; tapi hanya 8 baris board
  yang muat dalam satu viewport.

## FRAME 2 — detail (lead-2-detail.jpg, 1440x900)

- Header dan tab sama seperti frame 1 (TOKEN RADAR, BOARD / LIVE TOKENS /
  MODEL & PROOF). Link "← back to the board".
- Baris terpilih: "#1 · CCIP", badge THIN.
- Deskripsi: "Bridge · chains: Ethereum, Solana, Avalanche, Base,
  Hyperliquid L1, Arbitrum, Ronin, Bittensor EVM, Optimism, Pharos, BOB,
  Binance, 0G, Astar, World Chain, zkSync Era, Polygon, Linea, HashKey Chain,
  Sonic, Shibarium · listed 2026-06-02 (165 days before the snapshot) ·
  status: pre-token (no token recorded in the snapshot)".
- Enam kartu angka: TVL $1,803,730,474 (7-day change -2.9%); IMPLIED VALUE
  $184,067,883 (the curve's price for this protocol); TOKEN ODDS 35% (of
  look-alikes that already trade); EXPECTED VALUE $64,085,081 (odds × implied
  value); PLAN CASH COST $252 (gas, seeding and bridge-back); PLAN CAPITAL
  PARKED $2,500 (recoverable position, not a cost). Kartu ketujuh: PLAN TIME
  175 min (active, plus 60 days holding).
- "How this price is built": Curve value $77,749,929 — from TVL, -2.88%
  clamped 7-day growth and 165 days of age alone; Category offset ×1.40 —
  Bridge protocols trade above the curve for their size; Smearing ×1.69 —
  the fitted curve is corrected from median-log to mean dollars; Implied
  value $184,067,883 = curve × offset × smearing, rounded; Verdict rule —
  THIN: expected value (odds × implied value) at least $8M without meeting
  the FARM bar: worth a thin position or a watch.
- "Farm plan — 7 steps": langkah 1 terlihat lengkap ("Open a fresh wallet
  for CCIP alone and seed it with about $42 of gas money on Ethereum; write
  the seed phrase on paper and keep it offline. Cost: about $42. Time:
  10 minutes."); langkah 2 TERPOTONG di tepi bawah gambar ("Bridge $2,500 of
  USDC from Ethereum through CCIP to its busiest destination chain. Cost:
  about $28 in fees, with $2,500 parked ..."); langkah 3–7 TIDAK terlihat
  sama sekali (di luar frame).
- TIDAK terlihat di frame detail ini: peer comps per baris; P25–P75 atau rank
  range; net per jam; tabel sensitivitas; tabel ablasi; tabel per-fold;
  strip integrity; strip perbandingan top-10.
- Keterbacaan: teks besar dan sangat terbaca; tapi konten detail terpotong
  di bawah (farm plan tidak lengkap dalam frame).

## FRAME 3 — filtered (lead-3-filtered.jpg, 1440x900)

- Identik dengan frame 1 (header, tab, kotak ringkasan, teks penjelasan)
  kecuali: dropdown VERDICT disetel ke "FARM" (bukan "all verdicts").
- Tabel board difilter FARM saja; 8 baris terlihat (terpotong di bawah):
  2 USDT0 ($3.57B, +6.4%, $162.4M, 59%, $96.6M, FARM);
  3 Steakhouse Financial (WATCHLIST, $2.75B, -2.2%, $121.3M, 57%, $69.1M);
  4 Sentora Curator ($2.76B, +2.4%, $120.5M, 51%, $62.0M);
  5 Unit ($851.8M, -11.0%, $113.4M, 59%, $67.1M);
  8 Veda (WATCHLIST, $1.56B, -8.3%, $101.0M, 59%, $60.0M);
  9 Gauntlet (WATCHLIST, $1.58B, +5.6%, $84.6M, 57%, $47.8M);
  10 USDD (WATCHLIST, $1.06B, -2.8%, $79.0M, 58%, $46.2M);
  11 Aster Bridge ($604.6M, +4.5%, $72.2M, 65%, $46.6M — baris terpotong
  di tepi bawah).
- Filter verdict terbukti bekerja di frame (hanya baris FARM yang tampil).
- Keterbatasan yang sama seperti frame 1: tidak ada rumus, angka odds
  held-out (AUC/Brier), tabel bukti, strip Aura/integrity, atau net/h di frame.
