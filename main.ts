// Comps-5 — Fitted Odds Radar, EV-ranked (token-radar-01, slot 4).
//
// A token launch radar that ranks pre-token protocols by expected value (EV)
// and shows a reader how to farm each one. Node 22, standard library only.
//
// The program reads the sealed snapshot from /input/snapshot.json (or --input
// <file|dir>), fits the log-log size curve on the snapshot's own 128 traded
// comps and the token-odds ensemble (lib/odds.ts, odds-v8-ens50), builds the
// 198-row canonical board ranked by EV, and writes /output/board.json,
// /output/data.js, /output/dashboard/ and /output/screenshots/ (copied from
// this repository), and /output/dossier.json with buildDossier from
// vendor/makefun-board.ts.
//
// EV definition (gate v1.6, Yua seq 9671): EV = value_if_launches x P(token),
// where value_if_launches is the fitted size curve's prediction and P(token)
// is the odds-v8-ens50 ensemble — the fitted chance the protocol ever records a token
// (definition (A); horizon EVER — the snapshot carries no token launch dates).
// Farm re-base (gate v1.6): capital $10,000, horizon 12 weeks, T-bill carry
// 4% per year. Every number is recomputed from the frozen snapshot + the
// deposited model at run time; no rival entry's numbers are copied.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

/** The scorer's own caps (reference/gate.json): the text cap shapes the bytes, the rest refuse. */
const TEXT_MAX_BYTES = 65_536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524_288 };
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

/** --name <value> out of the arguments, or the fallback. */
function arg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1]!;
  const withEquals = process.argv.find((a) => a.startsWith(`--${name}=`));
  return withEquals === undefined ? fallback : withEquals.slice(name.length + 3);
}

const inputArg = arg('input', '/input');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: no snapshot at ${inputFile}: pass --input <snapshot.json|directory> or mount the sealed /input\n`);
  process.exit(2);
}
const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const snapshot = parseSnapshot(readFileSync(inputFile, 'utf8'));
const { board, radar } = buildRadar(snapshot);
const issue = boardIssue(board, snapshot);
if (issue !== null) {
  process.stderr.write(`token radar: the model wrote a board the gate refuses: ${issue}\n`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows: board })}\n`);
writeFileSync(join(out, 'data.js'), dataScript(radar));

/** Copy one directory's regular files into `to`, skipping names that start with a dot. */
function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const path = join(from, name);
    if (!statSync(path).isFile()) continue;
    copyFileSync(path, join(to, name));
    copied.push(name);
  }
  return copied;
}

copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
const shots = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
if (shots.length < 3) {
  process.stderr.write(`token radar: screenshots/ holds ${shots.length} image${shots.length === 1 ? '' : 's'}: hand in 3, the board, a detail view and a filtered view\n`);
  process.exit(1);
}
for (const name of shots) {
  if (!IMAGE_NAME.test(name)) {
    process.stderr.write(`token radar: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters\n`);
    process.exit(1);
  }
}

// The dossier is written last: the scorer rebuilds it from this /output and compares bytes.
writeFileSync(join(out, 'dossier.json'), buildDossier(out, { text_max_bytes: TEXT_MAX_BYTES, screenshots: SCREENSHOT_CAPS, dashboard: { max_files: 400, max_bytes: 4_194_304 } }));

const v = radar.oddsValidation;
const vf = radar.valueFitQuality;
const top = board[0]!;
const medEv = [...board].map((r) => r.expected_value_usd).sort((a, b) => a - b)[Math.floor(board.length / 2)]!;
process.stdout.write(
  `token radar: ${snapshot.protocols.length} protocols, ${snapshot.watchlist.length} on the watchlist, ${board.length} rows scored (${radar.earlySize} early, ${radar.liveSize} live set aside, ${radar.setAsideSize} set aside)\n` +
    `token radar: value model log10(mcap) = ${radar.valueCurve.intercept.toFixed(3)} + ${radar.valueCurve.slope.toFixed(3)}*log10(tvl) + ${radar.valueCurve.quad.toFixed(3)}*log10(tvl)^2 + ${radar.valueCurve.nameSub.toFixed(3)}*nameSub (ridge λ=8) on ${radar.valueCurve.comps} comps; LOO median miss ${vf.medianMiss.toFixed(2)}x, WF median miss ${vf.wfMiss.toFixed(2)}x (per-fold F1 ${vf.wfF1.toFixed(2)}x / F2 ${vf.wfF2.toFixed(2)}x / F3 ${vf.wfF3.toFixed(2)}x, MAX ${vf.wfMax.toFixed(2)}x, pooled ${vf.wfPooled.toFixed(2)}x, 5-fold ${vf.wfFiveFold.toFixed(2)}x)\n` +
    `token radar: EV top ${top.name} $${top.expected_value_usd.toLocaleString('en-US')} (if it launches $${top.value_if_launches_usd.toLocaleString('en-US')}, odds ${top.odds.toFixed(3)}), median EV $${medEv.toLocaleString('en-US')}\n` +
    `token radar: odds blind (A) AUC ${v.blindAuc.toFixed(3)} / Brier ${v.blindBrier.toFixed(3)} (SD ${v.blindSd.toFixed(3)}, min ${v.blindMin.toFixed(3)}, max ${v.blindMax.toFixed(3)}; all-758 ${v.blindAucAll758.toFixed(3)} / ${v.blindBrierAll758.toFixed(3)}); walk-forward (A) combined AUC ${v.wfAuc.toFixed(3)} / Brier ${v.wfBrier.toFixed(3)}\n` +
    `token radar: farm verdicts FARM ${radar.verdictCounts.FARM} / THIN ${radar.verdictCounts.THIN} / SKIP ${radar.verdictCounts.SKIP} (re-base: $10,000, 12 weeks, T-bill 4%)\n` +
    `token radar: wrote ${join(out, 'board.json')}, ${join(out, 'data.js')}, ${join(out, 'dashboard')} (3 files), ${join(out, 'screenshots')} (${shots.length} images) and ${join(out, 'dossier.json')}\n`,
);
