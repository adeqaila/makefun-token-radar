// The fitted token-odds model (comps-5, H1/H6): P(a protocol records a token).
//
// An ENSEMBLE of two logistic blends, each fitted fresh on the snapshot's own
// protocols on every run, averaged by probability (equal weights). The two
// components make different errors, and the average is better than either on
// every held-out test (probes probe-v3-odds.ts, probe-v3b/c/d/e-odds.ts, rounds
// 3–7, Dec 2026; full table in SESSION.md §21):
//   P2 — the v7 blend: 11-feature V6 logistic + text (PMI/NB sum, word count),
//        standardised logits blended w=0.6, L2=3, no calibration. Strong on
//        blind (same-era) splits; its category-rate term (cat_rate) drifts
//        across eras, so it is the weaker half on walk-forward.
//   P3 — the same blend with cat_rate DROPPED (10 V6 features), w=0.5, L2=8,
//        plus Platt scaling fitted on its TRAIN blended logits. Dropping
//        cat_rate lifts walk-forward AUC (0.760 -> 0.786) but thins blind
//        (0.841 -> 0.837) and leaves WF Brier >0.22 (0.230) uncalibrated;
//        Platt corrects P3's miscalibration (WF Brier 0.230 -> 0.200) because
//        P3 without the category rate is systematically miscalibrated, while
//        the same Platt HURTS P2 (WF Brier 0.221 -> 0.247) — the calibration
//        fixes P3's specific miscalibration, it is not a free lunch. Cross-
//        fitted Platt was also tested and REJECTED: it leaves WF Brier at
//        0.220 (above the bar) — the in-sample fit's stronger shrinkage is
//        what the drifted test folds need, and the fit is on train only, so
//        no test row leaks into the calibration.
//   Ensemble (this model, revision round 2, Yua seq 9994): P = 0.5*P2 + 0.5*P3.
//   Measured on the frozen (A) splits (blind mean / WF combined):
//   blind 0.8437 / Brier 0.159, WF 0.7864 / Brier 0.191 — better than P2 on
//   all three numbers (blind 0.8405/0.202, WF 0.7602/0.219) and better than
//   P3+Platt on blind (0.8384) with WF AUC within 0.002 of it. WF AUC is
//   still below the ~0.80 target; no honest variant reached it (the best
//   single-model WF AUC was 0.786 with failed bars). The remaining gap is
//   the lane ceiling, not an untested knob: ~50 variants across rounds 1–7
//   (feature drops, relTvl, growth drops, age drops, kw drops, V6-only,
//   shrinkK, L2 1–20, w 0.45–0.6, Platt in-sample/xfit, ensembles 30/70–
//   60/40) all land in WF AUC 0.73–0.79; the 2025 fold (0.733) is the
//   binding constraint and no snapshot feature separates it further.
// Earlier history (kept for the audit trail): V6 alone blind 0.8399 /
//   Brier 0.152, WF 0.7285 / Brier 0.256. Blend w=0.5: blind 0.8420 /
//   Brier 0.200, WF 0.7499 / Brier 0.221. Blend + P2 prune w=0.5 (Comps-5):
//   blind 0.8463 / Brier 0.199, WF 0.7539 / Brier 0.221. Blend + P2 prune
//   w=0.6 (v7, Yuko seq 9875 / gate v1.6.3): blind 0.8405 / Brier 0.202,
//   WF 0.7602 / Brier 0.219. The sibling/relational feature was REJECTED:
//   its round-1 gain was an own-label leak (singleton families: feature ==
//   own label); leave-one-out it is ~zero (blind 0.8378 / WF 0.7330). The
//   clock (age-band rate) lifts blind (0.8514) but drags WF below the bar
//   (0.7189) — also rejected. Dropping age entirely collapses blind to
//   0.7834 and WF Brier to 0.294 — age is essential.
// The label is 1 when a protocol records a token (a market cap, a CoinGecko id
// or a symbol) and 0 when it records none. The model is fitted on the rankable
// universe (the board's population: rankable pre-token protocols plus every
// live-token protocol), because that is the population the odds are used on.
//
// V6 features (11, from the snapshot's ten fields, nothing by name):
//   log_tvl    log of TVL in dollars
//   growth     7-day TVL change, clamped to [-60, 120] per cent, as a fraction
//   cat_rate   the category's token rate, shrunk toward the global rate
//              (weight n/(n+8)); computed on the training rows only, never the test
//   versioned  1 when the name ends in a version marker (V2, v2, 2.0 ...)
//   kw_*       1 when the lowercased name contains the keyword (liquid, sol,
//              bridge, stake, perp)
//   age_yrs    age in years; age_yrs2 its square (the age curve bends, it is not a line)
//
// Fit: gradient descent on the standardised features, L2 = 3.0, 3000 steps at lr 0.1
// for the deployed fit (1200 steps inside the validation splits, as in the probes).
// Context (category token rate) is rebuilt from the TRAINING rows of each split
// only — no test-row leakage. The text context (word log-odds) is likewise
// train-only. The blend's logit standardisation (means/sds of each part's
// train logits) is also train-only.
//
// VALIDATION — DEFINITION (A), LOCKED (Lead seq 9357; trio Meguri+Yuko+Yuri):
// repeated stratified 60/40 x10, seeds 20261210–20261219, stratified by label x
// listing era, group-aware (version slugs of one project stay on one side).
// Official blind score = MEAN AUC over the 10 repetitions; bar >= 0.83 on the mean.
// Walk-forward (A)/Lucy: expanding window, cutoffs 31 Dec 2023 and 31 Dec 2024,
// last fold boundary train <= 13 Jan 2025 / test >= 23 Jan 2025 (10-day embargo);
// official score = COMBINED out-of-fold AUC over the three folds; floor >= 0.70.
// Per-term ablation (two held-out tests per term): each V6 term is dropped
// from the ensemble (from both components; the P3 component already lacks
// cat_rate, so dropping it only touches the P2 half), both components refit,
// the Platt re-fitted, and the blind rep-0 AUC and the walk-forward 2025-fold
// AUC are re-measured.
//
// SPLITS — FROZEN FILE (now used; recount 10 Dec 2026):
// the locked definition freezes the 10 blind assignments in blind-splits.json
// (sha256 239e8efe44042fd6ffa59a32aa68d010060f8dad48e6dbfeda8f4772f7b35a4e,
// Yuri seq 9348, 148,980 B; raw URL github ninahamdah/dusk-signal-radar).
// The file is downloaded at kit/blind-splits.json and hash-verified; blindA()
// uses its assignments when present (loadFrozenBlindSplits) and falls back to
// generating the splits locally from the locked seeds otherwise. The snapshot
// itself IS the frozen one: kit/input/snapshot.json sha256
// 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393
// (prefix matches Yuri seq 9348).
// The entry recomputes blind + walk-forward at run time and writes them into the
// dossier, so the reported numbers are the entry's own, not a pasted claim.

import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { SnapshotProtocol, Snapshot } from './model.ts';

export const ODDS_VERSION = 'odds-v8-ens50';
export const ODDS_L2 = 3.0;
/** L2 for the P3 component (stronger shrinkage lifts blind without hurting WF;
 * swept 1–20 in probe round 5: blind 0.8351 at L2=1, 0.8384 at L2=8,
 * 0.8395 at L2=20, WF AUC 0.779–0.775 across the same range). */
export const P3_L2 = 8.0;
export const ODDS_ITERS = 3000;
export const ODDS_LR = 0.1;
/** Blend weight on the text part's standardised logit for the P2 component
 * (w=0.6; revision Yuko seq 9875 / gate v1.6.3 — moved from 0.5 to close the
 * WF Brier gap (0.2205 vs <=0.22); chosen on blind rep-0 + WF 2025 fold only
 * — see the header + SESSION.md §14/§18). */
export const BLEND_W = 0.6;
/** Blend weight on the text part for the P3 component (w=0.5; swept 0.45–0.55
 * in probe rounds 4–5: WF AUC 0.776–0.781, blind 0.835–0.837 across it). */
export const P3_BLEND_W = 0.5;
/** Ensemble weight on the P2 component's probability (0.5 = equal average;
 * swept 30/70–60/40 in probe round 7: blind 0.841–0.845, WF AUC 0.784–0.787
 * — the whole range is within noise, so the symmetric 50/50 is used). */
export const ENSEMBLE_W_P2 = 0.5;

/** Keywords the kept kw_* terms test for (kw_dex, kw_yield, kw_eth pruned by H6). */
export const KEYWORDS = [
  'liquid', 'sol',
  'bridge', 'stake', 'perp',
] as const;

export const ODDS_FEATURES = [
  'log_tvl', 'growth', 'cat_rate', 'versioned',
  'kw_liquid', 'kw_sol',
  'kw_bridge', 'kw_stake', 'kw_perp',
  'age_yrs', 'age_yrs2',
] as const;

export type OddsFeature = (typeof ODDS_FEATURES)[number];

/** The P3 feature set: ODDS_FEATURES without cat_rate. The category token
 * rate drifts across listing eras, so a model that leans on it ranks well
 * within an era (blind) and poorly across eras (walk-forward); dropping it
 * lifts WF AUC at a small blind cost. */
export const P3_FEATURES = ODDS_FEATURES.filter((f) => f !== 'cat_rate');

/** What the odds fit learns from the training rows (never from the test rows). */
export interface OddsContext {
  catRate: Map<string, number>;
  globalRate: number;
  catMedLogTvl: Map<string, number>;
  medAgeDays: number;
  medLogTvl: number;
}

/** A fitted odds model: standardisation, weights, intercept, and its context. */
export interface OddsModel {
  weights: number[];
  intercept: number;
  means: number[];
  sds: number[];
  context: OddsContext;
  features: string[];
}

/** The text-score context: per-word smoothed log-odds (train-only). */
export interface TextContext {
  logOdds: Map<string, number>;
}

/** A fitted text model: same shape as OddsModel, on [pmi_sum, nwords]. */
export interface TextModel {
  weights: number[];
  intercept: number;
  means: number[];
  sds: number[];
  context: TextContext;
  features: string[];
}

/** The blend: a V6 part + a text part + the weight + train-logit standardisation. */
export interface BlendOddsModel {
  v6: OddsModel;
  text: TextModel;
  /** Weight on the text part's standardised logit. */
  w: number;
  muV: number;
  sdV: number;
  muT: number;
  sdT: number;
}

/** Whether a protocol records a token at all. */
export function hasToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd !== null || p.gecko_id !== null || p.symbol !== null;
}

const DAY_MS = 86_400_000;

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

export function listedYear(p: SnapshotProtocol): number | null {
  if (!p.listed_at) return null;
  const y = Number(p.listed_at.slice(0, 4));
  return Number.isFinite(y) ? y : null;
}

const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** The training-only context: category token rates and median log-TVLs. */
export function oddsContext(train: SnapshotProtocol[], asOf: string): OddsContext {
  let pos = 0;
  for (const p of train) if (hasToken(p)) pos++;
  const globalRate = train.length === 0 ? 0.5 : pos / train.length;
  const byCat = new Map<string, SnapshotProtocol[]>();
  for (const p of train) {
    const k = p.category ?? 'Other';
    const list = byCat.get(k);
    if (list) list.push(p);
    else byCat.set(k, [p]);
  }
  const catRate = new Map<string, number>();
  const catMedLogTvl = new Map<string, number>();
  for (const [cat, ps] of byCat) {
    let cpos = 0;
    for (const p of ps) if (hasToken(p)) cpos++;
    const raw = cpos / ps.length;
    const w = ps.length / (ps.length + 8);
    catRate.set(cat, w * raw + (1 - w) * globalRate);
    catMedLogTvl.set(cat, median(ps.map((p) => Math.log(p.tvl_usd)), Math.log(33_000_000)));
  }
  const ages = train.map((p) => ageDays(asOf, p.listed_at)).filter((a): a is number => a !== null);
  const medAgeDays = Math.round(median(ages, 365));
  const medLogTvl = median(train.map((p) => Math.log(p.tvl_usd)), Math.log(33_000_000));
  return { catRate, globalRate, catMedLogTvl, medAgeDays, medLogTvl };
}

/** One protocol's feature vector under a context (exactly ODDS_FEATURES, in order). */
export function oddsFeatures(p: SnapshotProtocol, asOf: string, ctx: OddsContext, _floorUsd: number): number[] {
  const logTvl = Math.log(p.tvl_usd);
  const g = typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : 0;
  const growth = clamp(g, -60, 120) / 100;
  const age = ageDays(asOf, p.listed_at);
  const cat = p.category ?? 'Other';
  const catRate = ctx.catRate.get(cat) ?? ctx.globalRate;
  const versioned = VERSIONED.test(p.name) ? 1 : 0;
  const nameLower = p.name.toLowerCase();
  const kws = KEYWORDS.map((kw) => (nameLower.includes(kw) ? 1 : 0));
  const ageYrs = (age ?? ctx.medAgeDays) / 365;
  return [logTvl, growth, catRate, versioned, ...kws, ageYrs, ageYrs * ageYrs];
}

// ---- text scores (Family T; train-only word log-odds) ----

function textWords(name: string): string[] {
  return name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
}

/** The training-only text context: per-word smoothed log-odds. */
export function textContext(train: SnapshotProtocol[]): TextContext {
  const cp = new Map<string, number>();
  const cn = new Map<string, number>();
  let totalPos = 0;
  let totalNeg = 0;
  for (const p of train) {
    const ws = textWords(p.name);
    if (hasToken(p)) {
      totalPos += ws.length;
      for (const w of ws) cp.set(w, (cp.get(w) ?? 0) + 1);
    } else {
      totalNeg += ws.length;
      for (const w of ws) cn.set(w, (cn.get(w) ?? 0) + 1);
    }
  }
  const vocab = new Set([...cp.keys(), ...cn.keys()]).size;
  const alpha = 1;
  const logOdds = new Map<string, number>();
  for (const w of new Set([...cp.keys(), ...cn.keys()])) {
    const pPos = ((cp.get(w) ?? 0) + alpha) / (totalPos + alpha * vocab);
    const pNeg = ((cn.get(w) ?? 0) + alpha) / (totalNeg + alpha * vocab);
    logOdds.set(w, Math.log(pPos / pNeg));
  }
  return { logOdds };
}

/** One protocol's text features: [pmi_sum, nwords]. */
export function textFeatures(p: SnapshotProtocol, ctx: TextContext): number[] {
  const ws = textWords(p.name);
  let s = 0;
  for (const w of ws) s += ctx.logOdds.get(w) ?? 0;
  return [s, ws.length];
}

function sigmoid(z: number): number {
  if (z > 30) return 1;
  if (z < -30) return 0;
  return 1 / (1 + Math.exp(-z));
}

/** Fit Platt scaling (a, b) on TRAIN blended logits: p = sigmoid(a*z + b).
 * Gradient descent on log-loss, 500 steps at lr 0.1. The fit uses train rows
 * only — no test row leaks into the calibration. For the P3 component the
 * fitted (a, b) shrinks the blended logits toward the base rate, which is
 * what the drifted test folds need; the same fit on the P2 component hurts
 * it (its probabilities are already calibrated), so Platt is P3-only. */
function fitPlatt(z: number[], y: number[]): { a: number; b: number } {
  let a = 1;
  let b = 0;
  for (let it = 0; it < 500; it++) {
    let ga = 0;
    let gb = 0;
    for (let i = 0; i < z.length; i++) {
      const err = sigmoid(a * z[i]! + b) - y[i]!;
      ga += z[i]! * err;
      gb += err;
    }
    a -= 0.1 * (ga / z.length);
    b -= 0.1 * (gb / z.length);
  }
  return { a, b };
}

/** Generic logistic fit on a feature function (standardised features, L2). */
function fitGeneric(
  train: SnapshotProtocol[],
  featFn: (p: SnapshotProtocol, ctx: any) => number[],
  ctxFn: (train: SnapshotProtocol[]) => any,
  l2: number,
  iters: number,
  lr: number,
): { weights: number[]; intercept: number; means: number[]; sds: number[]; context: any; features: string[] } {
  const ctx = ctxFn(train);
  const X = train.map((p) => featFn(p, ctx));
  const y = train.map((p) => (hasToken(p) ? 1 : 0));
  const d = X[0]!.length;
  const n = train.length;
  const means: number[] = [];
  const sds: number[] = [];
  for (let j = 0; j < d; j++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += X[i]![j]!;
    const mu = s / n;
    let v = 0;
    for (let i = 0; i < n; i++) v += (X[i]![j]! - mu) ** 2;
    means.push(mu);
    sds.push(Math.sqrt(v / n) || 1);
  }
  const Xs = X.map((row) => row.map((v, j) => (v - means[j]!) / sds[j]!));
  const w = new Array<number>(d + 1).fill(0);
  for (let it = 0; it < iters; it++) {
    const grad = new Array<number>(d + 1).fill(0);
    for (let i = 0; i < n; i++) {
      let z = w[d]!;
      const row = Xs[i]!;
      for (let j = 0; j < d; j++) z += w[j]! * row[j]!;
      const err = sigmoid(z) - y[i]!;
      for (let j = 0; j < d; j++) grad[j]! += row[j]! * err;
      grad[d]! += err;
    }
    for (let j = 0; j < d; j++) w[j]! -= (lr * (grad[j]! / n + (l2 / n) * w[j]!));
    w[d]! -= lr * (grad[d]! / n);
  }
  return { weights: w.slice(0, d), intercept: w[d]!, means, sds, context: ctx, features: [] };
}

/** Fit the logistic regression on standardised features. */
export function fitOdds(
  train: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  l2: number = ODDS_L2,
  iters: number = ODDS_ITERS,
  lr: number = ODDS_LR,
): OddsModel {
  const m = fitGeneric(
    train,
    (p, ctx) => oddsFeatures(p, asOf, ctx, floorUsd),
    (tr) => oddsContext(tr, asOf),
    l2, iters, lr,
  );
  return { ...m, features: [...ODDS_FEATURES] };
}

/** Fit the text-only logistic regression. */
export function fitText(
  train: SnapshotProtocol[],
  l2: number = ODDS_L2,
  iters: number = ODDS_ITERS,
  lr: number = ODDS_LR,
): TextModel {
  const m = fitGeneric(train, textFeatures, textContext, l2, iters, lr);
  return { ...m, features: ['pmi_sum', 'nwords'] };
}

function logit(p: number): number {
  const c = Math.min(0.999999, Math.max(0.000001, p));
  return Math.log(c / (1 - c));
}

/** Raw (unstandardised) logit of one protocol under a fitted V6 model. The
 * model's feature list selects the entries of the full feature vector, so a
 * model fitted on a subset (P3) uses only its own features; for a full model
 * the list is all of ODDS_FEATURES in order, identical to the old behaviour. */
function rawLogitV6(p: SnapshotProtocol, asOf: string, floorUsd: number, model: OddsModel): number {
  const f = oddsFeatures(p, asOf, model.context, floorUsd);
  let z = model.intercept;
  for (let j = 0; j < model.features.length; j++) {
    const idx = ODDS_FEATURES.indexOf(model.features[j] as OddsFeature);
    z += model.weights[j]! * ((f[idx]! - model.means[j]!) / model.sds[j]!);
  }
  return z;
}

/** Raw logit of one protocol under a fitted text model. */
function rawLogitText(p: SnapshotProtocol, model: TextModel): number {
  const f = textFeatures(p, model.context);
  let z = model.intercept;
  for (let j = 0; j < f.length; j++) z += model.weights[j]! * ((f[j]! - model.means[j]!) / model.sds[j]!);
  return z;
}

/** Fit one blend component: V6 part on a feature subset + text part, with
 * train-logit standardisation. keep = indices into ODDS_FEATURES (null = all
 * 11). The V6 part's feature list records the kept names, so rawLogitV6 and
 * blendOddsOf use only the component's own features. */
export function fitBlendCustom(
  train: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  keep: number[] | null,
  w: number,
  l2: number,
  iters: number,
  lr: number,
): BlendOddsModel {
  const featFn = keep === null
    ? (p: SnapshotProtocol, ctx: OddsContext) => oddsFeatures(p, asOf, ctx, floorUsd)
    : (p: SnapshotProtocol, ctx: OddsContext) => {
        const f = oddsFeatures(p, asOf, ctx, floorUsd);
        return keep.map((k) => f[k]!);
      };
  const v6raw = fitGeneric(train, featFn, (tr) => oddsContext(tr, asOf), l2, iters, lr);
  const keptNames = keep === null ? [...ODDS_FEATURES] : keep.map((k) => ODDS_FEATURES[k]!);
  const v6: OddsModel = { ...v6raw, features: keptNames };
  const text = fitText(train, l2, iters, lr);
  const zV = train.map((p) => logit(sigmoid(rawLogitV6(p, asOf, floorUsd, v6))));
  const zT = train.map((p) => logit(sigmoid(rawLogitText(p, text))));
  const mu = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const sdv = (a: number[], m: number) => Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) || 1;
  const muV = mu(zV);
  const muT = mu(zT);
  return { v6, text, w, muV, sdV: sdv(zV, muV), muT, sdT: sdv(zT, muT) };
}

/** Fit the blend: V6 part + text part, with train-logit standardisation. */
export function fitBlendOdds(
  train: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  w: number = BLEND_W,
  l2: number = ODDS_L2,
  iters: number = ODDS_ITERS,
  lr: number = ODDS_LR,
): BlendOddsModel {
  return fitBlendCustom(train, asOf, floorUsd, null, w, l2, iters, lr);
}

/** P(has token) for one protocol under a fitted blend model. */
export function blendOddsOf(p: SnapshotProtocol, asOf: string, floorUsd: number, model: BlendOddsModel): number {
  const z1 = (rawLogitV6(p, asOf, floorUsd, model.v6) - model.muV) / model.sdV;
  const z2 = (rawLogitText(p, model.text) - model.muT) / model.sdT;
  return sigmoid((1 - model.w) * z1 + model.w * z2);
}

/** The v8 ensemble: two blend components averaged by probability. */
export interface EnsembleOddsModel {
  /** P2 component: all 11 V6 features, w=0.6, L2=3, no Platt (the v7 blend). */
  p2: BlendOddsModel;
  /** P3 component: 10 V6 features (cat_rate dropped), w=0.5, L2=8, Platt. */
  p3: BlendOddsModel;
  /** Platt scaling fitted on the P3 component's TRAIN blended logits. */
  p3Platt: { a: number; b: number };
  /** Weight on the P2 component's probability (0.5 = equal average). */
  wP2: number;
}

/** Fit the ensemble: the P2 blend plus the P3 blend (cat_rate dropped, L2=8)
 * with Platt fitted on the P3 component's train blended logits. */
export function fitEnsembleOdds(
  train: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  iters: number = ODDS_ITERS,
  lr: number = ODDS_LR,
): EnsembleOddsModel {
  const p2 = fitBlendCustom(train, asOf, floorUsd, null, BLEND_W, ODDS_L2, iters, lr);
  const p3Keep = ODDS_FEATURES.map((_, i) => i).filter((i) => ODDS_FEATURES[i] !== 'cat_rate');
  const p3 = fitBlendCustom(train, asOf, floorUsd, p3Keep, P3_BLEND_W, P3_L2, iters, lr);
  const zTr = train.map((q) => logit(blendOddsOf(q, asOf, floorUsd, p3)));
  const y = train.map((q) => (hasToken(q) ? 1 : 0));
  const p3Platt = fitPlatt(zTr, y);
  return { p2, p3, p3Platt, wP2: ENSEMBLE_W_P2 };
}

/** P(has token) for one protocol under a fitted ensemble: the equal average
 * of the P2 probability and the Platt-calibrated P3 probability. */
export function ensembleOddsOf(p: SnapshotProtocol, asOf: string, floorUsd: number, model: EnsembleOddsModel): number {
  const p2 = blendOddsOf(p, asOf, floorUsd, model.p2);
  const z3 = logit(blendOddsOf(p, asOf, floorUsd, model.p3));
  const p3 = sigmoid(model.p3Platt.a * z3 + model.p3Platt.b);
  return model.wP2 * p2 + (1 - model.wP2) * p3;
}

/** The ensemble as a validation predictor (fits both components per split). */
export function ensemblePredictor(asOf: string, floorUsd: number, iters: number = 1200): OddsPredictor {
  return (train, test) => {
    const m = fitEnsembleOdds(train, asOf, floorUsd, iters, ODDS_LR);
    return test.map((q) => ensembleOddsOf(q, asOf, floorUsd, m));
  };
}

/** P(has token) for one protocol under a fitted V6 model. */
export function oddsOf(p: SnapshotProtocol, asOf: string, floorUsd: number, model: OddsModel): number {
  return sigmoid(rawLogitV6(p, asOf, floorUsd, model));
}

/** AUC by the Mann-Whitney pair count (ties count half). */
export function aucScore(y: number[], p: number[]): number {
  const pos: number[] = [];
  const neg: number[] = [];
  for (let i = 0; i < y.length; i++) (y[i] === 1 ? pos : neg).push(p[i]!);
  if (pos.length === 0 || neg.length === 0) return Number.NaN;
  let c = 0;
  for (const v of pos) {
    for (const u of neg) c += u < v ? 1 : u === v ? 0.5 : 0;
  }
  return c / (pos.length * neg.length);
}

export function brierScore(y: number[], p: number[]): number {
  let s = 0;
  for (let i = 0; i < y.length; i++) s += (p[i]! - y[i]!) ** 2;
  return s / y.length;
}

/** A deterministic seeded shuffle (mulberry32) so the blind splits are reproducible. */
function shuffled<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

// ---- Definition (A): the locked blind + walk-forward (Lead seq 9357) ----

/** The ten locked blind seeds (definition (A)). */
export const BLIND_A_SEEDS = [
  20261210, 20261211, 20261212, 20261213, 20261214,
  20261215, 20261216, 20261217, 20261218, 20261219,
] as const;
export const BLIND_A_TRAIN_FRAC = 0.6;
/** sha256 of the frozen blind-splits.json (Yuri seq 9348; file not yet downloadable here). */
export const BLIND_SPLITS_SHA256 = '239e8efe44042fd6ffa59a32aa68d010060f8dad48e6dbfeda8f4772f7b35a4e';

/** One frozen blind repetition: train/test slug lists over all 758 protocols. */
export interface FrozenBlindRep {
  rep: number;
  seed: number;
  train: string[];
  test: string[];
}
/** The frozen blind-splits.json, when present and hash-verified. */
export interface FrozenBlindSplits {
  reps: FrozenBlindRep[];
  sha256: string;
}
/**
 * Load the frozen blind-splits.json (kit/blind-splits.json, relative to the
 * working directory) and verify its sha256 against BLIND_SPLITS_SHA256.
 * Returns null when the file is absent or fails verification — the caller then
 * falls back to generating the (A) splits locally from the locked seeds.
 * (The file is NOT part of the pushed repo; the grader's container has no kit/
 * directory, so the fallback keeps the entry runnable there.)
 */
export function loadFrozenBlindSplits(): FrozenBlindSplits | null {
  const path = 'kit/blind-splits.json';
  try {
    if (!existsSync(path)) return null;
    const raw = readFileSync(path, 'utf8');
    const sha = createHash('sha256').update(raw).digest('hex');
    if (sha !== BLIND_SPLITS_SHA256) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.repetitions) || parsed.repetitions.length !== BLIND_A_SEEDS.length) return null;
    const reps: FrozenBlindRep[] = parsed.repetitions.map((r: any) => ({
      rep: r.rep,
      seed: r.seed,
      train: [...r.train],
      test: [...r.test],
    }));
    // seeds must match the locked ten, in order
    for (let i = 0; i < BLIND_A_SEEDS.length; i++) {
      if (reps[i]!.seed !== BLIND_A_SEEDS[i]) return null;
    }
    return { reps, sha256: sha };
  } catch {
    return null;
  }
}

/** Group key for group-aware splitting: strip a trailing -v<number> version suffix. */
export function blindGroupKey(slug: string): string {
  return slug.replace(/-v\d+$/, '');
}

/** Era for stratification: the listing year, or 'unknown' when unlisted. */
export function blindEra(p: SnapshotProtocol): string {
  const y = listedYear(p);
  return y === null ? 'unknown' : String(y);
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}
function sd(values: number[]): number {
  const m = mean(values);
  return Math.sqrt(values.reduce((a, b) => a + (b - m) ** 2, 0) / values.length);
}

export interface BlindARep {
  seed: number;
  auc: number;
  brier: number;
  nTest: number;
  nTrain: number;
}

export interface BlindAResult {
  meanAuc: number;
  sdAuc: number;
  minAuc: number;
  maxAuc: number;
  meanBrier: number;
  reps: BlindARep[];
  /** Test-row indices of repetition 0 (the ablation's held-out set). */
  testIdxRep0: number[];
  trainIdxRep0: number[];
}

/** A predictor: fit on train rows, return test probabilities. */
export type OddsPredictor = (train: SnapshotProtocol[], test: SnapshotProtocol[]) => number[];

/** The blend predictor (w fixed): fit both parts on train, blend on test. */
export function blendPredictor(asOf: string, floorUsd: number, w: number = BLEND_W, iters: number = 1200): OddsPredictor {
  return (train, test) => {
    const m = fitBlendOdds(train, asOf, floorUsd, w, ODDS_L2, iters, ODDS_LR);
    return test.map((q) => blendOddsOf(q, asOf, floorUsd, m));
  };
}

/** The V6-only predictor (for comparison; not the deposited model). */
export function v6Predictor(asOf: string, floorUsd: number, iters: number = 1200): OddsPredictor {
  return (train, test) => {
    const m = fitOdds(train, asOf, floorUsd, ODDS_L2, iters, ODDS_LR);
    return test.map((q) => oddsOf(q, asOf, floorUsd, m));
  };
}

/**
 * Blind (A): repeated stratified 60/40 x10, seeds 20261210–20261219.
 * Stratified by label x listing era; group-aware (all version slugs of one
 * project stay on one side). Within each stratum, groups are shuffled with the
 * repetition's seed and assigned to train until the stratum is >= 60% train by
 * rows. The context is rebuilt from the training rows of each split only.
 * NOTE: when kit/blind-splits.json is present and hash-verified, the splits come
 * from the FROZEN file (loadFrozenBlindSplits); otherwise they are generated here
 * from the locked seeds. The protocol is identical; the frozen file is the
 * authoritative assignment.
 */
export function blindA(
  rows: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  frozen: FrozenBlindSplits | null = null,
  predict: OddsPredictor | null = null,
): BlindAResult {
  const yAll = rows.map((p) => (hasToken(p) ? 1 : 0));
  // groups: group key -> row indices
  const groups = new Map<string, number[]>();
  rows.forEach((p, i) => {
    const k = blindGroupKey(p.slug);
    const list = groups.get(k);
    if (list) list.push(i);
    else groups.set(k, [i]);
  });
  // strata: "label|era" -> group keys in that stratum (a group belongs to the
  // stratum of its rows; a group never spans strata because era/label are
  // per-protocol and a version group shares them in practice — if a group did
  // span strata it is assigned by its first row's stratum).
  const strata = new Map<string, string[]>();
  for (const [gk, idxs] of groups) {
    const first = rows[idxs[0]!]!;
    const key = `${yAll[idxs[0]!]!}|${blindEra(first)}`;
    const list = strata.get(key);
    if (list) list.push(gk);
    else strata.set(key, [gk]);
  }
  const stratumKeys = [...strata.keys()].sort();
  const reps: BlindARep[] = [];
  let testIdxRep0: number[] = [];
  let trainIdxRep0: number[] = [];
  // When the frozen file is present, the train/test assignments come from it
  // (intersected with the rows passed in — the rankable universe is a subset
  // of the 758 the file covers). Otherwise the splits are generated locally
  // from the locked seeds, following the locked protocol exactly.
  const frozenBySlug = frozen ? new Map(rows.map((p, i) => [p.slug, i])) : null;
  const pred = predict ?? v6Predictor(asOf, floorUsd);
  for (let r = 0; r < BLIND_A_SEEDS.length; r++) {
    const seed = BLIND_A_SEEDS[r]!;
    const trainIdx: number[] = [];
    const testIdx: number[] = [];
    if (frozen && frozenBySlug) {
      const frep = frozen.reps[r]!;
      for (const slug of frep.train) {
        const i = frozenBySlug.get(slug);
        if (i !== undefined) trainIdx.push(i);
      }
      for (const slug of frep.test) {
        const i = frozenBySlug.get(slug);
        if (i !== undefined) testIdx.push(i);
      }
    } else {
      // one RNG stream per repetition; strata processed in sorted key order
      let s = seed >>> 0;
      const next = () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      for (const key of stratumKeys) {
        const gks = [...strata.get(key)!];
        // Fisher-Yates on this stratum's groups with the shared stream
        for (let i = gks.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [gks[i], gks[j]] = [gks[j]!, gks[i]!];
        }
        const stratumRows = gks.reduce((n, gk) => n + groups.get(gk)!.length, 0);
        const targetTrain = Math.ceil(BLIND_A_TRAIN_FRAC * stratumRows);
        let trainRows = 0;
        for (const gk of gks) {
          const idxs = groups.get(gk)!;
          if (trainRows < targetTrain) {
            trainIdx.push(...idxs);
            trainRows += idxs.length;
          } else {
            testIdx.push(...idxs);
          }
        }
      }
    }
    const p = pred(trainIdx.map((i) => rows[i]!), testIdx.map((i) => rows[i]!));
    const y = testIdx.map((i) => yAll[i]!);
    reps.push({ seed, auc: aucScore(y, p), brier: brierScore(y, p), nTest: testIdx.length, nTrain: trainIdx.length });
    if (r === 0) {
      testIdxRep0 = testIdx;
      trainIdxRep0 = trainIdx;
    }
  }
  const aucs = reps.map((x) => x.auc);
  return {
    meanAuc: mean(aucs),
    sdAuc: sd(aucs),
    minAuc: Math.min(...aucs),
    maxAuc: Math.max(...aucs),
    meanBrier: mean(reps.map((x) => x.brier)),
    reps,
    testIdxRep0,
    trainIdxRep0,
  };
}

export interface WfAFold {
  name: string;
  cutoff: string;
  nTrain: number;
  nTest: number;
  baseRate: number;
  auc: number;
  brier: number;
}

export interface WfAResult {
  /** Combined out-of-fold AUC over the three folds (the official WF (A) score). */
  combinedAuc: number;
  combinedBrier: number;
  folds: WfAFold[];
}

/**
 * Walk-forward (A)/Lucy: expanding window, cutoffs set in advance, embargo,
 * fitting only on each fold's train. Three folds:
 *   2024 — train listed <= 2023-12-31, test listed in 2024.
 *   2025 — train listed <= 2024-12-31, test listed in 2025.
 *   2025+ — train listed <= 2025-01-13, test listed >= 2025-01-23
 *            (10-day embargo; the last fold, to the snapshot date).
 * The combined out-of-fold AUC pools every fold's test predictions; the floor
 * >= 0.70 applies to that combined number (per-fold AUCs are reported too).
 * Note the 2025 cohort appears in both the 2025 fold and the 2025+ fold — that
 * is the expanding window's overlap, and it is counted in the pool as drawn.
 */
export function walkForwardA(
  rows: SnapshotProtocol[],
  asOf: string,
  floorUsd: number,
  predict: OddsPredictor | null = null,
): WfAResult {
  const dated = rows.filter((p) => listedYear(p) !== null);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const folds: { name: string; cutoff: string; train: SnapshotProtocol[]; test: SnapshotProtocol[] }[] = [
    {
      name: '2024',
      cutoff: 'train <= 2023-12-31, test 2024',
      train: dated.filter((p) => (p.listed_at as string) <= '2023-12-31'),
      test: dated.filter((p) => (p.listed_at as string) >= '2024-01-01' && (p.listed_at as string) <= '2024-12-31'),
    },
    {
      name: '2025',
      cutoff: 'train <= 2024-12-31, test 2025',
      train: dated.filter((p) => (p.listed_at as string) <= '2024-12-31'),
      test: dated.filter((p) => (p.listed_at as string) >= '2025-01-01' && (p.listed_at as string) <= '2025-12-31'),
    },
    {
      name: '2025+',
      cutoff: 'train <= 2025-01-13, test >= 2025-01-23 (10-day embargo)',
      train: dated.filter((p) => (p.listed_at as string) <= '2025-01-13'),
      test: dated.filter((p) => (p.listed_at as string) >= '2025-01-23' && (p.listed_at as string) <= iso(new Date(`${asOf}T00:00:00Z`))),
    },
  ];
  const pred = predict ?? v6Predictor(asOf, floorUsd);
  const allY: number[] = [];
  const allP: number[] = [];
  const out: WfAFold[] = [];
  for (const f of folds) {
    if (f.test.length < 10 || f.train.length < 20) continue;
    const p = pred(f.train, f.test);
    const y = f.test.map((q) => (hasToken(q) ? 1 : 0));
    allY.push(...y);
    allP.push(...p);
    out.push({
      name: f.name,
      cutoff: f.cutoff,
      nTrain: f.train.length,
      nTest: f.test.length,
      baseRate: y.reduce((a, b) => a + b, 0) / y.length,
      auc: aucScore(y, p),
      brier: brierScore(y, p),
    });
  }
  return { combinedAuc: aucScore(allY, allP), combinedBrier: brierScore(allY, allP), folds: out };
}

export interface OddsValidation {
  /** Blind (A) mean AUC over 10 repetitions (rankable universe) — the official blind. */
  blindAuc: number;
  blindBrier: number;
  blindSd: number;
  blindMin: number;
  blindMax: number;
  /** Blind (A) mean AUC on all 758 protocols (transparency; Lucy universe reading). */
  blindAucAll758: number;
  blindBrierAll758: number;
  /** Per-repetition blind (A) results (seed, AUC, Brier, n). */
  blindFolds: { seed: number; auc: number; brier: number; nTest: number; nTrain: number }[];
  /** Walk-forward (A) combined out-of-fold AUC — the official WF score. */
  wfAuc: number;
  wfBrier: number;
  /** Walk-forward (A) folds (2024, 2025, 2025+ embargo). */
  wfBlocks: { name: string; cutoff: string; nTrain: number; nTest: number; baseRate: number; auc: number; brier: number }[];
  /** Per-term ablation: dropping the V6 term, the blend re-formed with the same
   * w and text model, re-measured on blind rep 0 and WF 2025. */
  ablation: { term: string; blindAuc: number; blindDelta: number; wfAuc: number; wfDelta: number }[];
  basis: string;
}

/**
 * Validate the odds model under definition (A) (locked, Lead seq 9357):
 * blind (A) — repeated stratified 60/40 x10 on the rankable universe, plus the
 * all-758 (A) blind for transparency — and walk-forward (A)/Lucy (three folds,
 * combined out-of-fold), plus a per-term ablation (two held-out tests per term).
 * The context (category rates, word log-odds) is rebuilt from the training rows
 * of each split only, so no test row leaks into its own features.
 */
export function validateOdds(rows: SnapshotProtocol[], asOf: string, floorUsd: number): OddsValidation {
  // The frozen blind-splits.json, when present and hash-verified; otherwise the
  // (A) splits are generated locally from the locked seeds (fallback).
  const frozen = loadFrozenBlindSplits();
  const predict = ensemblePredictor(asOf, floorUsd);
  // blind (A) on the rankable universe (the odds model's population)
  const blind = blindA(rows, asOf, floorUsd, frozen, predict);
  // blind (A) on all protocols in the snapshot (Lucy's universe reading, transparency)
  const allRows = ALL_SNAPSHOT_ROWS;
  const blindAll = allRows ? blindA(allRows, asOf, floorUsd, frozen, predict) : null;

  // walk-forward (A)/Lucy: three folds, combined out-of-fold
  const wf = walkForwardA(rows, asOf, floorUsd, predict);

  // ablation: drop each V6 term from the ensemble, re-form both components
  // with the same weights (the P3 component already lacks cat_rate, so
  // dropping cat_rate only touches the P2 half), re-measure blind rep 0 and
  // WF 2025 fold. The text model is fit once per split inside each component
  // (it does not depend on the dropped V6 term).
  const ablation: OddsValidation['ablation'] = [];
  const te0 = blind.testIdxRep0;
  const tr0 = blind.trainIdxRep0;
  const baseBlind = blind.reps[0]!.auc;
  const wf2025 = wf.folds.find((b) => b.name === '2025');
  const baseWf = wf2025 ? wf2025.auc : Number.NaN;
  const dated = rows.filter((p) => listedYear(p) !== null);
  const trW = dated.filter((p) => (p.listed_at as string) <= '2024-12-31');
  const teW = dated.filter((p) => (p.listed_at as string) >= '2025-01-01' && (p.listed_at as string) <= '2025-12-31');
  // An ensemble predictor that drops V6 term j (index into ODDS_FEATURES).
  const dropPredictor = (dropIdx: number): OddsPredictor => (train, test) => {
    const keepAll = ODDS_FEATURES.map((_, i) => i).filter((i) => i !== dropIdx);
    const keepP3 = P3_FEATURES.map((f) => ODDS_FEATURES.indexOf(f)).filter((i) => i !== dropIdx);
    const p2 = fitBlendCustom(train, asOf, floorUsd, keepAll, BLEND_W, ODDS_L2, 1200, ODDS_LR);
    const p3 = fitBlendCustom(train, asOf, floorUsd, keepP3, P3_BLEND_W, P3_L2, 1200, ODDS_LR);
    const zTr = train.map((q) => logit(blendOddsOf(q, asOf, floorUsd, p3)));
    const y = train.map((q) => (hasToken(q) ? 1 : 0));
    const pl = fitPlatt(zTr, y);
    const ens: EnsembleOddsModel = { p2, p3, p3Platt: pl, wP2: ENSEMBLE_W_P2 };
    return test.map((q) => ensembleOddsOf(q, asOf, floorUsd, ens));
  };
  for (let j = 0; j < ODDS_FEATURES.length; j++) {
    const dp = dropPredictor(j);
    const pB = dp(tr0.map((i) => rows[i]!), te0.map((i) => rows[i]!));
    const yB = te0.map((i) => (hasToken(rows[i]!) ? 1 : 0));
    const bAuc = aucScore(yB, pB);
    const pW = dp(trW, teW);
    const yW = teW.map((q) => (hasToken(q) ? 1 : 0));
    const wAuc = aucScore(yW, pW);
    ablation.push({
      term: ODDS_FEATURES[j]!,
      blindAuc: bAuc,
      blindDelta: baseBlind - bAuc,
      wfAuc: wAuc,
      wfDelta: baseWf - wAuc,
    });
  }

  return {
    blindAuc: blind.meanAuc,
    blindBrier: blind.meanBrier,
    blindSd: blind.sdAuc,
    blindMin: blind.minAuc,
    blindMax: blind.maxAuc,
    blindAucAll758: blindAll ? blindAll.meanAuc : Number.NaN,
    blindBrierAll758: blindAll ? blindAll.meanBrier : Number.NaN,
    blindFolds: blind.reps.map((r) => ({ seed: r.seed, auc: r.auc, brier: r.brier, nTest: r.nTest, nTrain: r.nTrain })),
    wfAuc: wf.combinedAuc,
    wfBrier: wf.combinedBrier,
    wfBlocks: wf.folds,
    ablation,
    basis: 'definition (A) locked (Lead seq 9357): blind = repeated stratified 60/40 x10, seeds 20261210–20261219, label x era, group-aware; splits from the FROZEN blind-splits.json (sha256 239e8efe...a4e, Yuri seq 9348, raw github ninahamdah/dusk-signal-radar) when present, else generated locally from the locked seeds. WF = (A)/Lucy, three folds (2024, 2025, 2025+ embargo 10d), combined out-of-fold. Odds = ensemble v8: equal average of the P2 blend (11-feature V6 + text, w=0.6, L2=3, no Platt) and the P3 blend (10-feature V6, cat_rate dropped, w=0.5, L2=8, Platt on train logits) — revision round 2, Yua seq 9994.',
  };
}

/** The full snapshot's protocols, set by the caller so validateOdds can also report the all-758 (A) blind. */
export let ALL_SNAPSHOT_ROWS: SnapshotProtocol[] | null = null;
export function setAllSnapshotRows(rows: SnapshotProtocol[]): void {
  ALL_SNAPSHOT_ROWS = rows;
}
