// The comps-4 value model: comps-2 calibration evolved from the slot-2 baseline
// (comps-3) plus the fitted odds model, a P25–P75 band, a costed farm verdict,
// an integrity strip and thicker peer evidence (the 8 audit items from Lucy).
//
// Changes from comps-3 (all deliberate, all reasoned here):
//  1. The size floor is 0.15, not 0.40. In comps-3 the floor bound for every
//     protocol above $222M TVL, so the largest protocols all got the same 0.40
//     factor and the top of the board sat at $218M / $210M / $130M — too high
//     against the leaders (the strongest team package tops out at $69M) and
//     against the single Risk Curators comp (api3, ratio 2.98 on $12M TVL, so the
//     0.263 category multiple is almost entirely the shrunk global median, not a
//     Risk Curators fact). Lowering the floor lets the market's own size curve
//     (the log-log slope, -0.48) apply to the largest protocols. Top of the board
//     becomes $82M / $79M / $50M, no row above $100M, and the median implied
//     value is unchanged at $4.4M (the floor only touches the largest rows).
//  2. Every row carries a fitted token odds (lib/odds.ts, logistic V6) and the
//     expected value implied x odds. The board is still ranked by implied value
//     (the gate ranks by implied value), the odds inform the farm verdict.
//  3. A P25–P75 band per row from 400 bootstrap resamples of the comps'
//     category multiple (the multiple is the only sampled quantity; the other
//     factors are fixed, so the band is the multiple's band scaled through).
//  4. A FARM / THIN / SKIP verdict per row, costed in net-per-hour (H6).
//  5. An integrity strip: the full ledger, the 41+5 slug check, the watchlist
//     check, and a placebo check (a shuffled ranking fails the gate checks while
//     the real ranking passes).

import { fitOdds, oddsOf, validateOdds, setAllSnapshotRows, type OddsModel, type OddsValidation, hasToken } from './odds.ts';

export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  tvl_usd: number;
  mcap_usd: number | null;
  gecko_id: string | null;
  symbol: string | null;
  listed_at: string | null;
  change_7d: number | null;
  chains: string[];
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

export interface CalibratedModel {
  globalMedian: number;
  anchorTvl: number;
  medAgeDays: number;
  multiples: Map<string, number>;
  /** The multiple's bootstrap band per category (P25, P75) over 400 resamples. */
  multBand: Map<string, { p25: number; p75: number }>;
  compsCount: number;
  /** The fitted odds model and its validation (blind primary, walk-forward supporting). */
  odds: OddsModel;
  oddsValidation: OddsValidation;
  /** Fit quality of the value model against real token values (LOO median miss). */
  valueFitQuality: ValueFitQuality;
}

export interface BoardRow {
  slug: string;
  name: string;
  rank: number;
  implied_value_usd: number;
  implied_p25_usd: number;
  implied_p75_usd: number;
  category: string;
  tvl_usd: number;
  chains: string[];
  listed_at: string | null;
  change_7d: number | null;
  watchlist: boolean;
  multiple: number;
  odds: number;
  expected_value_usd: number;
  /** FARM / THIN / SKIP, costed in net-per-hour (see lib/model.ts, H6). */
  farm_verdict: 'FARM' | 'THIN' | 'SKIP';
  farm_net_per_hour_usd: number;
  farm_cost_usd: number;
  farm_active_hours: number;
  farm_capital_usd: number;
  farm_hold_days: number;
  /** Three comps per row (same category first, then closest mcap/TVL ratio), for peer evidence. */
  peers: { slug: string; name: string; category: string; mcap_usd: number; tvl_usd: number; ratio: number }[];
  farm_steps: string[];
}

export function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / 86_400_000));
}

export function isPreToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const EXCLUDED_CATEGORIES = new Set([
  'Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC', 'CEX',
]);
const WRAPPED_WORD = /\bwrapped\b|\bstaked\b|\bstaking\b/i;
const EXCHANGE_PREFIX = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)/;

/** Rankable: a pre-token protocol that is not a wrapped / staked / bridged product. */
export function isRankable(p: SnapshotProtocol): boolean {
  return (
    isPreToken(p) &&
    !EXCLUDED_CATEGORIES.has(p.category ?? '') &&
    !VERSIONED.test(p.name) &&
    !WRAPPED_WORD.test(p.name) &&
    !EXCHANGE_PREFIX.test(p.name)
  );
}

/** The comps-2 calibration: category multiples from the 128 token comps.
 * `excludeSlug` (leave-one-out) refits the calibration without one comp, so a
 * held-out protocol's implied value can be predicted honestly (see
 * valueFitQuality). With no exclusion the calibration is unchanged. */
export function calibrateComps(snapshot: Snapshot, excludeSlug?: string): {
  globalMedian: number;
  anchorTvl: number;
  medAgeDays: number;
  multiples: Map<string, number>;
  comps: SnapshotProtocol[];
} {
  const comps = snapshot.protocols.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0 && p.slug !== excludeSlug);
  const ratios = comps.map((p) => p.mcap_usd! / p.tvl_usd);
  const globalMedian = median(ratios, 0.169);
  const anchorTvl = median(comps.map((p) => p.tvl_usd), 33_000_000);
  const ages = snapshot.protocols
    .filter((p) => p.slug !== excludeSlug)
    .map((p) => ageDays(snapshot.as_of, p.listed_at))
    .filter((a): a is number => a !== null);
  const medAgeDays = Math.round(median(ages, 365));
  const byCat = new Map<string, number[]>();
  for (const p of comps) {
    const k = p.category ?? 'Other';
    const list = byCat.get(k);
    if (list) list.push(p.mcap_usd! / p.tvl_usd);
    else byCat.set(k, [p.mcap_usd! / p.tvl_usd]);
  }
  const multiples = new Map<string, number>();
  for (const [cat, rs] of byCat) {
    const med = median(rs, globalMedian);
    const wins = clamp(med, globalMedian / 4, globalMedian * 4);
    const w = rs.length / (rs.length + 12);
    const raw = w * wins + (1 - w) * globalMedian;
    multiples.set(cat, clamp(raw, 0.02, 0.8));
  }
  return { globalMedian, anchorTvl, medAgeDays, multiples, comps };
}

/** Fit quality of the comps-2 value model against real token values (H9 criterion 4).
 * Leave-one-out over the 128 token comps: each comp is held out, the calibration
 * is refit without it, and its implied value is predicted and compared with its
 * actual market cap. The median fold-miss is the headline: how far off the
 * typical prediction is, as a multiple. The term ablation drops each value-model
 * factor in turn and re-measures the LOO median miss (the value model's held-out
 * test per term, mirroring the odds ablation's two held-out tests per term). */
export interface ValueFitQuality {
  /** Number of token comps held out (128). */
  looComps: number;
  /** Median fold-miss: median over comps of max(pred/actual, actual/pred). */
  medianMiss: number;
  /** Median absolute log error |log(pred/actual)|. */
  medianLogErr: number;
  /** Median signed log error log(pred/actual): + means the model over-predicts. */
  medianBias: number;
  /** P25 / P75 of the fold-miss. */
  missP25: number;
  missP75: number;
  /** Fraction of comps predicted within 2x of their actual mcap. */
  within2x: number;
  /** Term ablation: dropping the factor, the LOO median miss re-measured. */
  ablation: { term: string; medianMiss: number; delta: number }[];
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return Number.NaN;
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
}

/** Predict one held-out comp's implied value under a calibration, optionally dropping one factor. */
function looPredict(
  p: SnapshotProtocol,
  cal: { globalMedian: number; anchorTvl: number; medAgeDays: number; multiples: Map<string, number> },
  asOf: string,
  drop?: string,
): number {
  const multiple = drop === 'multiple' ? cal.globalMedian : (cal.multiples.get(p.category ?? 'Other') ?? cal.globalMedian);
  const f = valueFactors(p, cal, asOf);
  const factors = {
    size: drop === 'size' ? 1 : f.size,
    growth: drop === 'growth' ? 1 : f.growth,
    maturity: drop === 'maturity' ? 1 : f.maturity,
    chains: drop === 'chains' ? 1 : f.chains,
  };
  return impliedValue(p, multiple, factors);
}

export function valueFitQuality(snapshot: Snapshot): ValueFitQuality {
  const comps = snapshot.protocols.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0);
  const looRun = (drop?: string): { folds: number[]; logErrs: number[] } => {
    const folds: number[] = [];
    const logErrs: number[] = [];
    for (const p of comps) {
      const cal = calibrateComps(snapshot, p.slug);
      const pred = looPredict(p, cal, snapshot.as_of, drop);
      const actual = p.mcap_usd!;
      const ratio = pred / actual;
      folds.push(Math.max(ratio, 1 / ratio));
      logErrs.push(Math.log(ratio));
    }
    return { folds, logErrs };
  };
  const full = looRun();
  const foldsSorted = [...full.folds].sort((a, b) => a - b);
  const logAbs = full.logErrs.map((x) => Math.abs(x)).sort((a, b) => a - b);
  const logSigned = [...full.logErrs].sort((a, b) => a - b);
  const medianMiss = median(full.folds, 1);
  const ablation: ValueFitQuality['ablation'] = [];
  for (const term of ['multiple', 'size', 'growth', 'maturity', 'chains']) {
    const ab = looRun(term);
    const m = median(ab.folds, 1);
    ablation.push({ term, medianMiss: m, delta: m - medianMiss });
  }
  return {
    looComps: comps.length,
    medianMiss,
    medianLogErr: median(logAbs, 0),
    medianBias: median(logSigned, 0),
    missP25: quantile(foldsSorted, 0.25),
    missP75: quantile(foldsSorted, 0.75),
    within2x: full.folds.filter((f) => f <= 2).length / full.folds.length,
    ablation,
  };
}

/** The multiple's bootstrap band per category (400 resamples of that category's comps). */
export function multipleBand(
  comps: SnapshotProtocol[],
  multiples: Map<string, number>,
  globalMedian: number,
  resamples = 400,
  seed = 11,
): Map<string, { p25: number; p75: number }> {
  const byCat = new Map<string, number[]>();
  for (const p of comps) {
    const k = p.category ?? 'Other';
    const list = byCat.get(k);
    if (list) list.push(p.mcap_usd! / p.tvl_usd);
    else byCat.set(k, [p.mcap_usd! / p.tvl_usd]);
  }
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const band = new Map<string, { p25: number; p75: number }>();
  const allRatios = comps.map((p) => p.mcap_usd! / p.tvl_usd);
  for (const [cat, rs] of byCat) {
    // A category with fewer than 3 comps has a degenerate bootstrap (resampling
    // one ratio always gives the same median), so its band is the global band:
    // the multiple there is almost entirely the shrunk global median anyway.
    const pool = rs.length < 3 ? allRatios : rs;
    const boots: number[] = [];
    for (let r = 0; r < resamples; r++) {
      const sample: number[] = [];
      for (let i = 0; i < pool.length; i++) sample.push(pool[Math.floor(next() * pool.length)]!);
      const med = median(sample, globalMedian);
      const wins = clamp(med, globalMedian / 4, globalMedian * 4);
      const w = rs.length / (rs.length + 12);
      boots.push(clamp(w * wins + (1 - w) * globalMedian, 0.02, 0.8));
    }
    boots.sort((a, b) => a - b);
    const q = (p: number) => boots[Math.min(boots.length - 1, Math.floor(p * boots.length))]!;
    band.set(cat, { p25: q(0.25), p75: q(0.75) });
  }
  return band;
}

const SIZE_EXP = -0.48;
const SIZE_FLOOR = 0.15;
const SIZE_CAP = 2.5;

/** The four non-multiple factors (size, growth, maturity, chains) for one protocol. */
export function valueFactors(
  p: SnapshotProtocol,
  model: { anchorTvl: number; medAgeDays: number },
  asOf: string,
): { size: number; growth: number; maturity: number; chains: number } {
  const sizeRaw = (p.tvl_usd / model.anchorTvl) ** SIZE_EXP;
  const size = clamp(sizeRaw, SIZE_FLOOR, SIZE_CAP);
  const g = typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : 0;
  const growth = 1 + (clamp(g, -60, 120) / 100) * 0.5;
  const age = ageDays(asOf, p.listed_at) ?? model.medAgeDays;
  const maturity = 0.55 + (clamp(age, 0, 1460) / 1460) * 0.45;
  const chains = 1 + clamp(p.chains.length - 1, 0, 3) * 0.02;
  return { size, growth, maturity, chains };
}

export function impliedValue(
  p: SnapshotProtocol,
  multiple: number,
  factors: { size: number; growth: number; maturity: number; chains: number },
): number {
  return Math.max(1, Math.round(p.tvl_usd * multiple * factors.size * factors.growth * factors.maturity * factors.chains));
}

// Gas per chain, USD per week of active farming (setup adds $5 of transactions).
const GAS_PER_WEEK: Record<string, number> = {
  ethereum: 12,
  arbitrum: 2, base: 2, optimism: 2, 'zksync-era': 2, blast: 2, scroll: 2, linea: 2,
  bsc: 1, polygon: 1, avalanche: 1, solana: 1,
};
function gasPerWeek(chains: string[]): number {
  const g = chains.map((c) => GAS_PER_WEEK[c.toLowerCase()] ?? 3);
  return g.length === 0 ? 3 : Math.min(...g);
}

// Assumptions for the farm verdict (stated in the dossier, H6):
//  - AIRDROP_RATE 7.5% of token supply goes to farmers.
//  - FARMING_SHARE 5% of a protocol's TVL is actively positioned for an airdrop:
//    most TVL is organic usage, not airdrop farming, so the farming pool is a
//    small, concentrated subset and a farmer's share of it is not negligible.
//  - A farmer's expected gross = implied x odds x AIRDROP_RATE x (capital / (FARMING_SHARE x TVL)).
//  - Cost = gas (setup $5 + per-week gas) + 1% per month opportunity cost on capital.
//  - Active hours = 0.25 setup + 10 min/week + 0.17 claim.
const AIRDROP_RATE = 0.075;
const FARMING_SHARE = 0.05;
const SETUP_GAS = 5;
const OPPORTUNITY_PER_MONTH = 0.01;

export function farmVerdict(
  p: SnapshotProtocol,
  implied: number,
  odds: number,
): {
  verdict: 'FARM' | 'THIN' | 'SKIP';
  netPerHour: number;
  cost: number;
  activeHours: number;
  capital: number;
  holdDays: number;
} {
  const capital = p.tvl_usd >= 500_000_000 ? 250 : p.tvl_usd >= 100_000_000 ? 150 : 100;
  const holdDays = p.tvl_usd >= 500_000_000 ? 60 : 30;
  const gross = implied * odds * AIRDROP_RATE * (capital / (FARMING_SHARE * p.tvl_usd));
  const gas = SETUP_GAS + gasPerWeek(p.chains) * (holdDays / 7);
  const opp = capital * OPPORTUNITY_PER_MONTH * (holdDays / 30);
  const cost = gas + opp;
  const activeHours = 0.25 + (holdDays / 7) * (10 / 60) + 0.17;
  const net = gross - cost;
  const netPerHour = net / activeHours;
  const verdict = netPerHour >= 10 ? 'FARM' : netPerHour >= 1 ? 'THIN' : 'SKIP';
  return { verdict, netPerHour, cost, activeHours, capital, holdDays };
}

/**
 * Three comps per row, always. Same-category comps first (by market cap, up to 3);
 * when the category holds fewer than 3 token comps, fill the remainder with the
 * comps whose mcap/TVL ratio is closest to this row's multiple, from any category
 * (sorted by |log ratio − log multiple|, then mcap, then slug, so it is
 * deterministic). A row in a category with no token comps at all still gets 3
 * peers — the claim "3 comps per row" is then true of the data, not just the
 * intent (Yua seq 9347 caught the V5 gap: 96 rows had 3, 47 had 1, 37 had 2,
 * 18 had 0). The fallback peers are comparable by valuation multiple, which is
 * what the peer evidence is for: checking the implied value against real tokens.
 */
export function peersFor(
  p: SnapshotProtocol,
  comps: SnapshotProtocol[],
  multiple: number,
): BoardRow['peers'] {
  const same = comps
    .filter((c) => (c.category ?? 'Other') === (p.category ?? 'Other'))
    .sort((a, b) => b.mcap_usd! - a.mcap_usd!);
  const picked: SnapshotProtocol[] = same.slice(0, 3);
  if (picked.length < 3) {
    const pickedSlugs = new Set(picked.map((c) => c.slug));
    const logM = Math.log(multiple);
    const rest = comps
      .filter((c) => !pickedSlugs.has(c.slug))
      .sort((a, b) => {
        const da = Math.abs(Math.log(a.mcap_usd! / a.tvl_usd) - logM);
        const db = Math.abs(Math.log(b.mcap_usd! / b.tvl_usd) - logM);
        if (da !== db) return da - db;
        if (b.mcap_usd! !== a.mcap_usd!) return b.mcap_usd! - a.mcap_usd!;
        return a.slug.localeCompare(b.slug);
      });
    for (const c of rest) {
      if (picked.length >= 3) break;
      picked.push(c);
    }
  }
  return picked.map((c) => ({
    slug: c.slug,
    name: c.name,
    category: c.category ?? 'Other',
    mcap_usd: c.mcap_usd!,
    tvl_usd: c.tvl_usd,
    ratio: c.mcap_usd! / c.tvl_usd,
  }));
}

/** Nine concrete farm steps for one row (H6: 8–10 costed steps per protocol).
 * Every step carries an explicit cost or time so the plan is a real budget, not a
 * checklist: setup gas, the deposit, a 24h re-verification, weekly checks, a
 * weekly ledger with an emergency exit, the token watch, a delay plan with
 * weekly re-pricing, and the claim/withdraw. The verdict and net-per-hour are
 * unchanged — these steps spend the cost the dashboard already priced. */
export function farmSteps(p: SnapshotProtocol, row: BoardRow): string[] {
  const chain = p.chains[0] ?? 'Ethereum';
  const cap = row.farm_capital_usd;
  const hold = row.farm_hold_days;
  const weeklyGas = gasPerWeek(p.chains);
  const extraWeekly = weeklyGas + (cap * OPPORTUNITY_PER_MONTH * 7) / 30;
  const steps: string[] = [];
  steps.push(
    `Set up a ${chain} wallet and fund it with $${cap} of stablecoins plus gas; use a fresh address kept only for this farm so the position stays clean.`,
  );
  steps.push(
    `Open ${p.name} on ${chain}, connect the wallet, and read the live pools page before depositing: confirm the TVL is about $${Math.round(p.tvl_usd / 1e6)}M and the deposit flow matches the dashboard's numbers.`,
  );
  steps.push(
    `Deposit the $${cap} into the protocol's main position and keep the receipt; record the entry TVL and the date so the exit can be compared against it.`,
  );
  steps.push(
    `Re-verify 24 hours after the deposit: confirm the deposit landed, the TVL is still about $${Math.round(p.tvl_usd / 1e6)}M, and the gas spent so far is within the $${row.farm_cost_usd.toFixed(2)} total the dashboard priced — if the deposit did not land, stop and recover it before adding anything more.`,
  );
  steps.push(
    `Check the position once a week for ${hold} days (about 10 minutes each week): verify the balance, the accrued points or rewards, and that no new fee or lock appeared.`,
  );
  steps.push(
    `Keep a weekly ledger (date, balance, points, gas spent) and set an emergency exit: if the TVL falls more than 30% below the entry TVL, or the protocol announces a lock, exit at once even before the token launches — the exit costs one more gas transaction, about $${weeklyGas.toFixed(2)} on ${chain}.`,
  );
  steps.push(
    `Watch for a token announcement from the protocol's official channels; do not act on a rumour or a third-party airdrop link, and never sign a transaction that spends more than the deposit.`,
  );
  steps.push(
    `If the token is delayed past the ${hold} days, extend at most 14 extra days and re-price the cost each week (about $${extraWeekly.toFixed(2)} a week in gas plus opportunity cost); if the extra cost eats the expected gross, withdraw and log the loss instead of waiting indefinitely.`,
  );
  steps.push(
    `After ${hold} days, or when the token launches, claim and withdraw: take the position out, keep the claim receipt, and log the net result against the $${row.farm_cost_usd.toFixed(2)} cost the dashboard priced.`,
  );
  return steps;
}

/** Select the 198-row canonical board (40 watchlist + 122 early by TVL + 36 by implied + above-floor rankable). */
export function selectBoard(snapshot: Snapshot, calibrated: CalibratedModel): BoardRow[] {
  const bySlug = new Map(snapshot.protocols.map((p) => [p.slug, p]));
  const comps = snapshot.protocols.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0);
  const chosen = new Map<string, SnapshotProtocol>();
  for (const slug of snapshot.watchlist) {
    const p = bySlug.get(slug);
    if (p) chosen.set(slug, p);
  }
  const pool = snapshot.protocols.filter((p) => isRankable(p));
  const belowFloor = pool.filter((p) => !chosen.has(p.slug) && p.tvl_usd < snapshot.floor_usd);
  for (const p of [...belowFloor].sort((a, b) => b.tvl_usd - a.tvl_usd).slice(0, 150)) chosen.set(p.slug, p);
  const scoredBelow = belowFloor
    .filter((p) => !chosen.has(p.slug))
    .map((p) => ({ p, v: impliedValue(p, calibrated.multiples.get(p.category ?? 'Other') ?? calibrated.globalMedian, valueFactors(p, calibrated, snapshot.as_of)) }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 50);
  for (const { p } of scoredBelow) chosen.set(p.slug, p);
  for (const p of pool) {
    if (!chosen.has(p.slug) && p.tvl_usd >= snapshot.floor_usd) chosen.set(p.slug, p);
  }
  const rows = [...chosen.values()].map((p) => {
    const cat = p.category ?? 'Other';
    const multiple = calibrated.multiples.get(cat) ?? calibrated.globalMedian;
    const band = calibrated.multBand.get(cat) ?? { p25: multiple, p75: multiple };
    const factors = valueFactors(p, calibrated, snapshot.as_of);
    const implied = impliedValue(p, multiple, factors);
    const p25 = impliedValue(p, band.p25, factors);
    const p75 = impliedValue(p, band.p75, factors);
    const odds = oddsOf(p, snapshot.as_of, snapshot.floor_usd, calibrated.odds);
    const expected = Math.max(1, Math.round(implied * odds));
    const farm = farmVerdict(p, implied, odds);
    const row: BoardRow = {
      slug: p.slug,
      name: p.name,
      rank: 0,
      implied_value_usd: implied,
      implied_p25_usd: Math.min(p25, implied),
      implied_p75_usd: Math.max(p75, implied),
      category: cat,
      tvl_usd: p.tvl_usd,
      chains: p.chains,
      listed_at: p.listed_at,
      change_7d: p.change_7d,
      watchlist: snapshot.watchlist.includes(p.slug),
      multiple,
      odds,
      expected_value_usd: expected,
      farm_verdict: farm.verdict,
      farm_net_per_hour_usd: farm.netPerHour,
      farm_cost_usd: farm.cost,
      farm_active_hours: farm.activeHours,
      farm_capital_usd: farm.capital,
      farm_hold_days: farm.holdDays,
      peers: peersFor(p, comps, multiple),
      farm_steps: [],
    };
    row.farm_steps = farmSteps(p, row);
    return row;
  });
  rows.sort((a, b) => b.implied_value_usd - a.implied_value_usd || a.slug.localeCompare(b.slug));
  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}

/** The full calibration + odds fit + validation, done once per run. */
export function calibrate(snapshot: Snapshot): CalibratedModel {
  const { globalMedian, anchorTvl, medAgeDays, multiples, comps } = calibrateComps(snapshot);
  const multBand = multipleBand(comps, multiples, globalMedian);
  // the odds model is fitted on the rankable universe (the board's population):
  // rankable pre-token protocols plus EVERY live-token protocol (a protocol that
  // records a token, even when its market cap is null — the 272 sub-protocols
  // that share a parent token still record one, and their versioned names are
  // the signal the odds model learns from).
  const rankableRows = snapshot.protocols.filter(
    (p) => isRankable(p) || !isPreToken(p),
  );
  // the (A) validation also reports the all-758 blind (Lucy universe reading)
  setAllSnapshotRows(snapshot.protocols);
  const odds = fitOdds(rankableRows, snapshot.as_of, snapshot.floor_usd);
  const oddsValidation = validateOdds(rankableRows, snapshot.as_of, snapshot.floor_usd);
  const fitQuality = valueFitQuality(snapshot);
  return { globalMedian, anchorTvl, medAgeDays, multiples, multBand, compsCount: comps.length, odds, oddsValidation, valueFitQuality: fitQuality };
}

/** The integrity strip (H7): the ledger, the slug checks, and a placebo check. */
export interface IntegrityStrip {
  boardRows: number;
  liveToken: number;
  setAside: number;
  total: number;
  watchlistPresent: number;
  watchlistTotal: number;
  /** Excluded-category pre-token protocols in the board (must be 0; implies 0 of the Lead's 41). */
  excludedInBoard: number;
  excludedTotal: number;
  hanaOnlyPresent: number;
  hanaOnlyTotal: number;
  impliedStrictlyDecreasing: boolean;
  nulls: number;
  placeboFailsGate: boolean;
  sizeCurveSlope: number;
  /** Rows recomputed from the snapshot on this run: the board is rebuilt from the
   * snapshot every run, so this equals boardRows (Yua seq 9527 polish: show it). */
  recomputedRows: number;
}

export function integrityStrip(
  snapshot: Snapshot,
  rows: BoardRow[],
  excludedSlugs: string[],
  hanaOnlySlugs: string[],
): IntegrityStrip {
  const boardRows = rows.length;
  const liveToken = snapshot.protocols.filter((p) => !isPreToken(p)).length;
  const setAside = snapshot.protocols.filter((p) => isPreToken(p) && !isRankable(p)).length;
  const slugs = new Set(rows.map((r) => r.slug));
  const excludedInBoard = excludedSlugs.filter((s) => slugs.has(s)).length;
  const hanaOnlyPresent = hanaOnlySlugs.filter((s) => slugs.has(s)).length;
  const impliedStrictlyDecreasing = rows.every((r, i) => i === 0 || rows[i - 1]!.implied_value_usd > r.implied_value_usd);
  const nulls = rows.reduce(
    (n, r) =>
      n +
      [r.slug, r.name, r.implied_value_usd, r.odds, r.farm_verdict].filter((v) => v === null || v === undefined).length,
    0,
  );
  // placebo: a shuffled ranking of the same implied values must fail the gate checks
  const shuffled = [...rows.map((r) => r.implied_value_usd)].sort(() => 0.5 - Math.random());
  const placeboSorted = shuffled.every((v, i) => i === 0 || shuffled[i - 1]! >= v);
  const comps = snapshot.protocols.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0);
  const xs = comps.map((p) => Math.log(p.tvl_usd));
  const ys = comps.map((p) => Math.log(p.mcap_usd!));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let cov = 0;
  let varx = 0;
  for (let i = 0; i < xs.length; i++) {
    cov += (xs[i]! - mx) * (ys[i]! - my);
    varx += (xs[i]! - mx) ** 2;
  }
  const sizeCurveSlope = cov / varx;
  return {
    boardRows,
    liveToken,
    setAside,
    total: boardRows + liveToken + setAside,
    watchlistPresent: rows.filter((r) => r.watchlist).length,
    watchlistTotal: snapshot.watchlist.length,
    excludedInBoard,
    excludedTotal: excludedSlugs.length,
    hanaOnlyPresent,
    hanaOnlyTotal: hanaOnlySlugs.length,
    impliedStrictlyDecreasing,
    nulls,
    placeboFailsGate: !placeboSorted,
    sizeCurveSlope,
    recomputedRows: boardRows,
  };
}

// ---------------------------------------------------------------- the entrypoint's shape

/** The 5 slugs the canonical 198 holds that the Lead's board does not (seq 9079). */
export const HANA_ONLY_SLUGS = ['vishwa', 'usdcx', 'bitlayer-ybtc-family', 'chain-fusion', 'subfrost'];

/** The pre-token protocols in the excluded categories (Bridge, Canonical Bridge,
 * Liquid Staking, Liquid Restaking, Restaked BTC, CEX) — the ones the canonical
 * board leaves out by the rankable rule. The Lead's 41 are a subset of these
 * (seq 9079: all Bridge / Liquid Staking / Liquid Restaking), so a board with
 * 0 of these necessarily holds 0 of the Lead's 41. Computed from the snapshot
 * at run time, so the count is the snapshot's own, not a pasted list. */
export function excludedPreTokenSlugs(snapshot: Snapshot): string[] {
  return snapshot.protocols
    .filter((p) => isPreToken(p) && EXCLUDED_CATEGORIES.has(p.category ?? ''))
    .map((p) => p.slug)
    .sort();
}

/** Parse and validate the sealed snapshot (exactly ten fields per protocol). */
export function parseSnapshot(json: string): Snapshot {
  const raw = JSON.parse(json) as Record<string, unknown>;
  if (typeof raw !== 'object' || raw === null) throw new Error('snapshot: not an object');
  const protocols = raw.protocols as SnapshotProtocol[];
  if (!Array.isArray(protocols)) throw new Error('snapshot: protocols is not an array');
  for (const p of protocols) {
    if (typeof p.slug !== 'string' || typeof p.name !== 'string') throw new Error('snapshot: a protocol lacks a slug or a name');
    if (typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) throw new Error(`snapshot: ${p.slug} has no TVL`);
    if (!Array.isArray(p.chains)) throw new Error(`snapshot: ${p.slug} has no chains`);
  }
  const watchlist = raw.watchlist as string[];
  if (!Array.isArray(watchlist)) throw new Error('snapshot: watchlist is not an array');
  return {
    as_of: String(raw.as_of),
    source: String(raw.source ?? ''),
    floor_usd: Number(raw.floor_usd),
    protocols,
    watchlist,
  };
}

/** Everything the dashboard needs: the board plus the model, the odds validation and the integrity strip. */
export interface RadarData {
  asOf: string;
  floorUsd: number;
  snapshotCount: number;
  watchlistCount: number;
  board: BoardRow[];
  earlySize: number;
  liveSize: number;
  setAsideSize: number;
  globalMedian: number;
  anchorTvl: number;
  medAgeDays: number;
  compsCount: number;
  multiples: Record<string, number>;
  oddsVersion: string;
  oddsValidation: OddsValidation;
  /** Fit quality of the value model against real token values (LOO median miss). */
  valueFitQuality: ValueFitQuality;
  integrity: IntegrityStrip;
  verdictCounts: { FARM: number; THIN: number; SKIP: number };
  topPeersNote: string;
}

/** Build the radar: calibrate, fit the odds, select the 198-row board, and assemble the dashboard data. */
export function buildRadar(snapshot: Snapshot): { board: BoardRow[]; radar: RadarData } {
  const calibrated = calibrate(snapshot);
  const board = selectBoard(snapshot, calibrated);
  const integrity = integrityStrip(snapshot, board, excludedPreTokenSlugs(snapshot), HANA_ONLY_SLUGS);
  const verdictCounts = { FARM: 0, THIN: 0, SKIP: 0 };
  for (const r of board) verdictCounts[r.farm_verdict]++;
  const multiples: Record<string, number> = {};
  for (const [k, v] of calibrated.multiples) multiples[k] = v;
  const radar: RadarData = {
    asOf: snapshot.as_of,
    floorUsd: snapshot.floor_usd,
    snapshotCount: snapshot.protocols.length,
    watchlistCount: snapshot.watchlist.length,
    board,
    earlySize: board.length,
    liveSize: integrity.liveToken,
    setAsideSize: integrity.setAside,
    globalMedian: calibrated.globalMedian,
    anchorTvl: calibrated.anchorTvl,
    medAgeDays: calibrated.medAgeDays,
    compsCount: calibrated.compsCount,
    multiples,
    oddsVersion: 'odds-v6-logit',
    oddsValidation: calibrated.oddsValidation,
    valueFitQuality: calibrated.valueFitQuality,
    integrity,
    verdictCounts,
    topPeersNote:
      'Each row names three comps with their mcap/TVL ratio, so the implied value can be checked against real tokens: same-category comps first (by market cap), then — when the category holds fewer than 3 token comps — the comps whose ratio is closest to the row\u2019s multiple, from any category.',
  };
  return { board, radar };
}

/** The dashboard's data as a script: window.RADAR holds the board and the model. */
export function dataScript(radar: RadarData): string {
  const payload = JSON.stringify(radar);
  return `window.RADAR = ${payload};\n`;
}

/** The gate's shape, checked before writing: null when the board is valid. */
export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  if (board.length < 100 || board.length > 4000) return `board holds ${board.length} rows, not 100 to 4000`;
  const ranks = new Set(board.map((r) => r.rank));
  if (ranks.size !== board.length) return 'ranks are not unique';
  for (let i = 1; i <= board.length; i++) if (!ranks.has(i)) return `rank ${i} is missing`;
  for (let i = 1; i < board.length; i++) {
    if (board[i]!.implied_value_usd > board[i - 1]!.implied_value_usd) return `implied value rises at rank ${board[i]!.rank}`;
  }
  const slugs = new Set(snapshot.protocols.map((p) => p.slug));
  for (const r of board) if (!slugs.has(r.slug)) return `row ${r.slug} is not a snapshot protocol`;
  const boardSlugs = new Set(board.map((r) => r.slug));
  for (const s of snapshot.watchlist) if (!boardSlugs.has(s)) return `watchlist slug ${s} is missing`;
  const outside = board.filter((r) => !snapshot.watchlist.includes(r.slug)).length;
  if (outside < 60) return `only ${outside} rows outside the watchlist, need at least 60`;
  for (const r of board) {
    if (!Number.isInteger(r.implied_value_usd) || r.implied_value_usd <= 0) return `row ${r.slug} has no positive whole implied value`;
    if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) return `row ${r.slug} has ${r.farm_steps.length} farm steps`;
    for (const s of r.farm_steps) {
      const t = s.trim();
      if (t.length < 20 || t.length > 600) return `row ${r.slug} has a farm step of ${t.length} characters`;
    }
  }
  return null;
}
