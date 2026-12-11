# Visual transcription — Lead frame (c5r5)
NOTE: Lead frames are IDENTICAL to c5r4 — same repo mumun110795/token-radar-20261127 @ 969148bb, same three images (/tmp/h9-judge-r4/lead-*.jpg); no new Lead frame was taken. Transcription below is the c5r4 text, unchanged.
Source images (read directly by the judge operator, 11 Dec 2026):
- /tmp/h9-judge-r4/lead-1-board.jpg — repo mumun110795/token-radar-20261127 @ 969148bb, board tab, 1440x900 viewport
- /tmp/h9-judge-r4/lead-2-detail.jpg — same repo, row #1 CCIP detail, 1440x900 viewport
- /tmp/h9-judge-r4/lead-3-filtered.jpg — same repo, board with VERDICT=FARM filter, 1440x900 viewport
Transcription is NEUTRAL: only what is visible in the frames. No profile-text claims.

## FRAME 1 — board (viewport, cut off at row 8)

Header: green dot + "TOKEN RADAR" in green monospace. Subtitle: "A fitted radar
for token launches: every pre-token protocol in the snapshot, priced by a curve
fitted to the protocols that already trade — never a guessed multiple."
Top right: "snapshot 2026-11-14", "source Defillama https://api.llama.fi/protocols,
fetched 2026-11-14T01:18:33.201Z", "floor $50,000,000 · model radar-fitted-2".
Tabs: BOARD (active, green) / LIVE TOKENS / MODEL & PROOF.
Summary bar: "watchlist covered 40/40 · ranked 234 pre-token · ledger 758/758
protocols accounted for · verdicts 46 FARM · 73 THIN · 115 SKIP" / "curve graded
blind: median miss ×7.35 (size split), ×2.33 (leave-one-out)".
Filters: SEARCH (name or slug), CATEGORY (all categories), CHAIN (all chains),
VERDICT (all verdicts), MIN TVL (any), Watchlist only checkbox (unchecked).
Intro text: "The board ranks pre-token protocols only, by implied value: what
the fitted curve prices each one at, from its own TVL, 7-day growth and age.
Token odds are the share of look-alike protocols in this snapshot that already
record a token. Click a column to sort, a row for the full dossier and farm plan."
Table columns: #, PROTOCOL, TVL, 7D, IMPLIED VALUE ▼, TOKEN ODDS, EXPECTED
VALUE, VERDICT. Rows 1–8 visible (row 8 cut off at the bottom edge):
#1 CCIP, Bridge · Ethereum, Solana, Avalanche +18, $1.80B, -2.9%, $184.1M, 35%,
$64.1M, THIN; #2 USDT0, Bridge · Ethereum, $3.57B, +6.4%, $162.4M, 59%, $96.6M,
FARM; #3 Steakhouse Financial [WATCHLIST], Risk Curators · Base, Ethereum,
Robinhood Chain +8, $2.75B, -2.2%, $121.3M, 57%, $69.1M, FARM; #4 Sentora
Curator, Risk Curators · Ethereum, Ink, Solana +1, $2.76B, +2.4%, $120.5M, 51%,
$62.0M, FARM; #5 Unit, Bridge · Bitcoin, Zcash, Ethereum +5, $851.8M, -11.0%,
$113.4M, 59%, $67.1M, FARM; #6 Bittensor dTAO [WATCHLIST], Dexs · Bittensor,
$376.0M, -6.6%, $113.1M, 20%, $23.1M, THIN; #7 Nonce Capital [WATCHLIST], Risk
Curators · Ethereum, Optimism, $513.8M, -9.7%, $106.2M, 19%, $20.0M, THIN; #8
Veda [WATCHLIST] (partially cut off), $1.56B, -8.3%, $101.0M, 59%, $60.0M, FARM.
NOT visible in this frame: no KPI cards, no value-model formula, no odds
AUC/Brier numbers, no integrity strip, no farm net/h column, no P25–P75 band,
no Aura comparison strip, no pagination (viewport cut off below row 8).

## FRAME 2 — detail (#1 CCIP)

Same header and tabs. "← back to the board".
"#1 · CCIP [THIN]". Sub-line: "Bridge · chains: Ethereum, Solana, Avalanche,
Base, Hyperliquid L1, Arbitrum, Ronin, Bittensor EVM, Optimism, Pharos, BOB,
Binance, 0G, Astar, World Chain, zkSync Era, Polygon, Linea, HashKey Chain,
Sonic, Shibarium · listed 2026-06-02 (165 days before the snapshot) · status:
pre-token (no token recorded in the snapshot)".
Six stat boxes: TVL $1,803,730,474, 7-day change -2.9%; IMPLIED VALUE
$184,067,883, "the curve's price for this protocol"; TOKEN ODDS 35%, "of
look-alikes that already trade"; EXPECTED VALUE $64,085,081, "odds × implied
value"; PLAN CASH COST $252, "gas, seeding and bridge-back"; PLAN CAPITAL PARKED
$2,500, "recoverable position, not a cost". PLAN TIME 175 min, "active, plus 60
days holding".
"How this price is built": Curve value $77,749,929 — "from TVL, -2.88% clamped
7-day growth and 165 days of age alone"; Category offset ×1.40 — "Bridge
protocols trade above the curve for their size"; Smearing ×1.69 — "the fitted
curve is corrected from median-log to mean dollars"; Implied value $184,067,883
= curve × offset × smearing, rounded; Verdict rule: "THIN: expected value (odds
× implied value) at least $8M without meeting the FARM bar: worth a thin
position or a watch".
"Farm plan — 7 steps": 1. "Open a fresh wallet for CCIP alone and seed it with
about $42 of gas money on Ethereum; write the seed phrase on paper and keep it
offline. Cost: about $42. Time: 10 minutes." 2. "Bridge $2,500 of USDC from
Ethereum through CCIP to its busiest destination chain. Cost: about $28 in fees,
with $2,500 parked ..." — step 2 is CUT OFF at the bottom edge; steps 3–7 are
NOT visible in this viewport.
NOT visible in this frame: no peer comps, no P25–P75 range, no odds validation
numbers, no integrity strip, no board table.

## FRAME 3 — filtered (VERDICT = FARM)

Identical header, tabs, summary bar, and intro text as frame 1. VERDICT filter
set to FARM (other filters unchanged, Watchlist only unchecked). Rows shown:
#2 USDT0 $162.4M 59% $96.6M FARM; #3 Steakhouse Financial [WATCHLIST] $121.3M
57% $69.1M FARM; #4 Sentora Curator $120.5M 51% $62.0M FARM; #5 Unit $113.4M 59%
$67.1M FARM; #8 Veda [WATCHLIST] $101.0M 59% $60.0M FARM; #9 Gauntlet
[WATCHLIST] $84.6M 57% $47.8M FARM; #10 USDD [WATCHLIST] $79.0M 58% $46.2M FARM;
#11 Aster Bridge (cut off at bottom edge) $604.6M +4.5% $72.2M 65% $46.6M FARM.
Same columns as frame 1; no additional panels visible.

## READABILITY NOTES (observed, not judged)
- Lead frames are 1440x900 viewport captures (not full-page): the board is cut
  off at row 8 in frame 1 and row 11 in frame 3; the detail frame cuts off the
  farm plan after step 2.
- At full size the monospace green-on-black text is legible; the header and
  summary bar stay readable when shrunk, but the table's small grey sub-lines
  (chain lists) become hard to read at thumbnail scale.
- No evidence tables (per-fold / ablation / ledger) are visible in any Lead
  frame; the "MODEL & PROOF" tab is present but never opened in the three
  frames.
