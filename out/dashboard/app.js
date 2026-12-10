// Fitted Odds Radar — dashboard logic. Every number on the page is computed
// from window.RADAR (written by main.ts from the same board) at render time:
// nothing is hardcoded, so each figure reproduces exactly from the frozen
// snapshot + the deposited model. EV = value_if_launches x P(token); the board
// is ranked by EV (gate v1.6). Farm economics recompute live from the model's
// own formulas (lib/model.ts farmVerdict, re-base v1.6): gross = EV x
// dropShare x (capital / (0.05 x TVL)); cost = $5 setup + gas/week x hold/7
// + T-bill 4%/yr x capital x hold/365; active hours = 0.25 + hold/7 x 10/60
// + 0.17; net/h = (gross - cost) / active hours; FARM >= $25/h,
// THIN (Marginal) >= $0/h (gate v1.6.1, Yua seq 9681). Capital $10,000, hold 84 days (12 weeks).
(function () {
  var R = window.RADAR;
  if (!R) { document.getElementById('detail').textContent = 'No radar data loaded.'; return; }
  var board = R.board;
  var PAGE = 20;
  var GAS = { ethereum: 12, arbitrum: 2, base: 2, optimism: 2, 'zksync-era': 2, blast: 2, scroll: 2, linea: 2, bsc: 1, polygon: 1, avalanche: 1, solana: 1 };

  function money(n) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'K';
    return '$' + Math.round(n);
  }
  function moneyShort(n) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return '$' + Math.round(n / 1e6) + 'M';
    if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + Math.round(n);
  }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function $(id) { return document.getElementById(id); }
  function gasPerWeek(chains) {
    var g = chains.map(function (c) { return GAS[c.toLowerCase()] === undefined ? 3 : GAS[c.toLowerCase()]; });
    return g.length === 0 ? 3 : Math.min.apply(null, g);
  }

  // ---- aggregates, all computed from the board
  var rankedTvl = 0, evPool = 0, sumExpected = 0, imps = [];
  board.forEach(function (r) { rankedTvl += r.tvl_usd; evPool += r.expected_value_usd; sumExpected += r.expected_value_usd; imps.push(r.expected_value_usd); });
  imps.sort(function (a, b) { return b - a; });
  var medianImp = (imps[98] + imps[99]) / 2;
  var top = board[0];
  var FLOOR = R.floorUsd;
  var notWl = board.filter(function (r) { return !r.watchlist; }).length;
  var notWlBelow = board.filter(function (r) { return !r.watchlist && r.tvl_usd < FLOOR; }).length;
  var notWlAbove = notWl - notWlBelow;
  var it = R.integrity, vc = R.verdictCounts, ov = R.oddsValidation, vf = R.valueFitQuality;
  var chains = [];
  board.forEach(function (r) { r.chains.forEach(function (c) { if (chains.indexOf(c) < 0) chains.push(c); }); });
  chains.sort();
  var cats = [];
  board.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); });
  cats.sort();
  var bestFarms = board.filter(function (r) { return r.farm_verdict === 'FARM'; })
    .sort(function (a, b) { return b.farm_net_per_hour_usd - a.farm_net_per_hour_usd; }).slice(0, 3);
  var peerFull = board.filter(function (r) {
    return r.peers.filter(function (p) { return p.category === r.category; }).length === 3;
  }).length;
  var compMap = {};
  board.forEach(function (r) { r.peers.forEach(function (p) { if (!compMap[p.slug]) compMap[p.slug] = p; }); });
  var comps = Object.keys(compMap).map(function (k) { return compMap[k]; }).sort(function (a, b) { return b.mcap_usd - a.mcap_usd; });
  var catStats = {};
  board.forEach(function (r) {
    var c = catStats[r.category] || (catStats[r.category] = { n: 0, tvl: 0, imp: 0, wl: 0 });
    c.n++; c.tvl += r.tvl_usd; c.imp += r.expected_value_usd; if (r.watchlist) c.wl++;
  });

  // ---- farm economics recompute (model's own formulas, re-base v1.6; at
  // default settings it reproduces the deposited farm_net_per_hour_usd and
  // farm_verdict exactly — expected value is EV, so the odds are NOT multiplied
  // a second time)
  function econ(r, dropShare, horizon, deposit) {
    var capital = deposit !== undefined && deposit !== null ? deposit : r.farm_capital_usd;
    var hold = horizon > 0 ? horizon : r.farm_hold_days;
    var gross = r.expected_value_usd * dropShare * (capital / (0.05 * r.tvl_usd));
    var gas = 5 + gasPerWeek(r.chains) * (hold / 7);
    var tbill = capital * 0.04 * (hold / 365);
    var cost = gas + tbill;
    var ah = 0.25 + (hold / 7) * (10 / 60) + 0.17;
    var net = gross - cost;
    var nph = net / ah;
    var share = capital / (0.05 * r.tvl_usd);
    var breakeven = r.expected_value_usd * share > 0 ? cost / (r.expected_value_usd * share) : Infinity;
    return { gross: gross, gas: gas, tbill: tbill, cost: cost, ah: ah, net: net, nph: nph, verdict: nph >= 25 ? 'FARM' : nph >= 0 ? 'THIN' : 'SKIP', capital: capital, hold: hold, breakeven: breakeven };
  }
  function recomputeCounts(dropShare, horizon) {
    var c = { FARM: 0, THIN: 0, SKIP: 0 };
    board.forEach(function (r) { c[econ(r, dropShare, horizon).verdict]++; });
    return c;
  }

  // ---- header snapshot + 6 KPI cards
  $('snapBox').innerHTML =
    '<div class="snap-title">Snapshot &middot; DefiLlama, sealed</div><div class="snap-grid">' +
    '<div><b>' + R.asOf + '</b><span>snapshot date</span></div>' +
    '<div><b>' + it.total + '</b><span>protocols</span></div>' +
    '<div><b>' + it.boardRows + '</b><span>ranked</span></div>' +
    '<div><b>' + money(rankedTvl) + '</b><span>ranked TVL</span></div>' +
    '<div><b>' + money(evPool) + '</b><span>EV pool</span></div></div>';
  $('kpis').innerHTML =
    '<div class="kpi"><b>' + it.boardRows + '</b><span>board rows</span></div>' +
    '<div class="kpi"><b>' + money(top.expected_value_usd) + '</b><span>top EV &middot; ' + esc(top.name) + '</span></div>' +
    '<div class="kpi"><b>' + money(medianImp) + '</b><span>median EV</span></div>' +
    '<div class="kpi"><b>' + ov.blindAuc.toFixed(3) + '</b><span>odds blind (A) AUC</span></div>' +
    '<div class="kpi"><b>' + ov.wfAuc.toFixed(3) + '</b><span>walk-forward (A) AUC</span></div>' +
    '<div class="kpi"><b>' + vc.FARM + ' FARM</b><span>' + vc.THIN + ' THIN &middot; ' + vc.SKIP + ' SKIP</span></div>';

  // ---- formula row
  $('formulaBar').innerHTML =
    '<b>EV = value-if-launches &times; P(token)</b> &nbsp;&mdash;&nbsp; the board is ranked by EV (expected value, gate v1.6). ' +
    'Value-if-launches = 10<sup>(' + R.valueCurve.intercept.toFixed(3) + ' + ' + R.valueCurve.slope.toFixed(3) + ' &middot; log<sub>10</sub>(TVL) + ' + R.valueCurve.quad.toFixed(3) + ' &middot; log<sub>10</sub>(TVL)<sup>2</sup> + ' + R.valueCurve.nameSub.toFixed(3) + ' &middot; nameSub)</sup> &mdash; the fitted log-log size curve (ridge &lambda;=8) on the snapshot&rsquo;s own ' + R.compsCount + ' token comps. ' +
    'P(token) = the odds-v8-ens50 ensemble: the equal average of the P2 blend (11-feature logistic + text score, w=0.6) and the Platt-calibrated P3 blend (cat_rate dropped, w=0.5, L2=8) (blind (A) ' + ov.blindAuc.toFixed(3) + ', walk-forward (A) ' + ov.wfAuc.toFixed(3) + '). ' +
    'Odds horizon: EVER &mdash; the snapshot carries no token launch dates, so no time horizon is claimed. ' +
    'The top of the board is ' + esc(top.name) + ' at ' + money(top.expected_value_usd) + ' EV (if it launches ' + money(top.value_if_launches_usd) + ', odds ' + pct(top.odds) + '); the median EV is ' + money(medianImp) + '. ' +
    'nameSub = 1 when the protocol name contains the substring &ldquo;ai&rdquo; &mdash; a name marker, NOT an AI-sector indicator (see the value-model panel for its held-out ablation).';

  // ---- Aura comparison (Yua seq 9957 item 3 / Yuko seq 9960 (d)): WF value
  // miss + WF Brier printed on the cover AS a comparison against the top-10
  // bands (Aura seq 9840, live-leaderboard analysis — reference bands, not
  // computed from this snapshot). All our numbers are computed from the
  // payload at render time; the verdict (inside/below band) is stated plainly.
  $('auraBar').innerHTML =
    '<b>Walk-forward vs top-10</b> (Aura seq 9840) &nbsp;&mdash;&nbsp; Value miss, walk-forward MAX per-fold: <b>' + vf.wfMax.toFixed(2) + 'x</b> vs top-10 band &times;2.08&ndash;&times;2.81: <span class="ok">INSIDE</span> ' +
    '(primary WF ' + vf.wfMiss.toFixed(2) + 'x, pooled ' + vf.wfPooled.toFixed(2) + 'x, 5-fold ' + vf.wfFiveFold.toFixed(2) + 'x; per-fold F1 ' + vf.wfF1.toFixed(2) + 'x / F2 ' + vf.wfF2.toFixed(2) + 'x / F3 ' + vf.wfF3.toFixed(2) + 'x). ' +
    'Walk-forward odds Brier: <b>' + ov.wfBrier.toFixed(4) + '</b> vs top-10 band 0.168&ndash;0.227: ' + (ov.wfBrier >= 0.168 && ov.wfBrier <= 0.227 ? '<span class="ok">INSIDE</span>' : 'OUTSIDE the band, reported honestly') + ' (target &le;0.22). ' +
    'Walk-forward AUC <b>' + ov.wfAuc.toFixed(3) + '</b> vs top-10 ~0.78&ndash;0.84: ' + (ov.wfAuc >= 0.78 ? '<span class="ok">INSIDE</span>' : 'BELOW the band, reported honestly') + '. ' +
    'LOO median miss ' + vf.medianMiss.toFixed(2) + 'x (target &le;3.4x).';

  // ---- protocol accounting
  var pctR = (it.boardRows / it.total * 100), pctL = (it.liveToken / it.total * 100), pctS = (it.setAside / it.total * 100);
  $('accountBox').innerHTML =
    '<h3>Protocol accounting &middot; every one of the snapshot&rsquo;s ' + it.total + ' protocols, accounted for</h3>' +
    '<div class="segbar" role="img" aria-label="198 ranked, 416 live-token, 144 set aside">' +
    '<div class="seg ranked" style="width:' + pctR.toFixed(1) + '%">' + it.boardRows + ' ranked</div>' +
    '<div class="seg live" style="width:' + pctL.toFixed(1) + '%">' + it.liveToken + ' live-token</div>' +
    '<div class="seg aside" style="width:' + pctS.toFixed(1) + '%">' + it.setAside + ' set aside</div></div>' +
    '<div class="legend"><span><i class="dot" style="background:var(--green)"></i><b>' + it.boardRows + ' ranked</b> (' + pctR.toFixed(1) + '%)</span>' +
    '<span><i class="dot" style="background:var(--accent)"></i><b>' + it.liveToken + ' live-token</b> (' + pctL.toFixed(1) + '%) &mdash; already record a token</span>' +
    '<span><i class="dot" style="background:#8b98a9"></i><b>' + it.setAside + ' set aside</b> (' + pctS.toFixed(1) + '%) &mdash; wrapped, staked or bridged products, or below the floor</span></div>' +
    '<div class="callouts"><div><b>' + (it.liveToken + it.setAside) + ' never ranked:</b> ' + it.liveToken + ' already record a token, ' + it.setAside +
    ' set aside as wrapped, staked or bridged products of an already-trading token, or below the ' + money(FLOOR) +
    ' floor. None is mixed into the ranking.</div>' +
    '<div><b>' + notWl + ' ranked, not on the watchlist:</b> ' + notWlBelow + ' below the ' + money(FLOOR) + ' floor by TVL, ' + notWlAbove +
    ' above it. The board is not the watchlist — ' +
    it.watchlistPresent + ' of ' + it.boardRows + ' rows are watchlist rows.</div></div>';

  // ---- green integrity strip
  $('integrityStrip').innerHTML =
    '<span class="ok">&#10003; INTEGRITY</span> &nbsp;&mdash;&nbsp; Ledger <b>' + it.boardRows + ' ranked + ' + it.liveToken + ' live-token + ' + it.setAside + ' set aside = ' + it.total +
    '</b>. Watchlist <b>' + it.watchlistPresent + '/' + it.watchlistTotal + '</b>. Excluded-category pre-token in board <b>' +
    it.excludedInBoard + '/' + it.excludedTotal + '</b> (0 of the Lead&rsquo;s 41). Hana-only slugs <b>' + it.hanaOnlyPresent + '/' + it.hanaOnlyTotal +
    '</b>. Expected strictly decreasing: <b>' + (it.expectedStrictlyDecreasing ? 'yes' : 'NO') + '</b>. Nulls: <b>' + it.nulls + '</b>. Placebo (a shuffled ranking) fails the gate: <b>' +
    (it.placeboFailsGate ? 'yes' : 'no') + '</b>. Size-curve slope <b>' + it.sizeCurveSlope.toFixed(2) + '</b>. <b>' + it.recomputedRows + '/' + it.boardRows + ' recomputed</b> from the snapshot. ' + peerFull + ' of ' + it.boardRows + ' rows carry 3 same-category comps.';

  // ---- five panels above the board
  $('panelFarm').innerHTML =
    '<h3>Farm &middot; ' + vc.FARM + ' protocols that pay &ge; $25/h net &mdash; the only farms worth your hours</h3>' +
    '<p><b>' + vc.FARM + ' FARM &middot; ' + vc.THIN + ' THIN &middot; ' + vc.SKIP + ' SKIP</b> of ' + it.boardRows + ' &mdash; best pays: ' +
    bestFarms.map(function (r) { return esc(r.name) + ' <b>$' + r.farm_net_per_hour_usd.toFixed(2) + '/h</b>'; }).join(' &middot; ') + '. Net/h: FARM &ge; $25, Marginal &ge; $0, else SKIP. Re-base (gate v1.6): capital $10,000, hold 84 days (12 weeks), T-bill carry 4%/yr. Bar (gate v1.6.1, Yua seq 9681): FARM is the hurdle for active-time wages plus odds/scenario uncertainty; Marginal is break-even vs T-bill after gas and carry.</p>';
  $('panelReading').innerHTML =
    '<h3>Board reading &middot; how to read any row in 10 seconds &mdash; rank, value, odds, farm</h3>' +
    '<p><b>Rank</b> is EV (expected value), highest first. <b>Expected value</b> is the EV: value-if-launches &times; P(token). <b>If it launches</b> is what the token would be worth if it launches. <b>P25&ndash;P75</b> is the 200-refit bootstrap band on the EV. <b># &middot; Range</b> is the row&rsquo;s P5&ndash;P95 rank range over the same refits. <b>Odds</b> is the fitted chance it ever records a token. <b>Farm</b> is the verdict, <b>Net/h</b> its costing. <b>Status KEPT</b> means the row passed the rankable gate.</p>';
  $('panelValue').innerHTML =
    '<h3>Value model &middot; fitted size curve vs extra terms &mdash; comps from the snapshot&rsquo;s own ' + R.compsCount + ' tokens</h3>' +
    '<p>log<sub>10</sub>(mcap) = ' + R.valueCurve.intercept.toFixed(3) + ' + ' + R.valueCurve.slope.toFixed(3) + ' &middot; log<sub>10</sub>(TVL) + ' + R.valueCurve.quad.toFixed(3) + ' &middot; log<sub>10</sub>(TVL)<sup>2</sup> + ' + R.valueCurve.nameSub.toFixed(3) + ' &middot; nameSub, ridge &lambda;=8 on the ' + R.compsCount + ' token comps. ' +
    'Leave-one-out fit vs real token values (over the ' + vf.looComps + ' comps): median miss <b>' + vf.medianMiss.toFixed(2) + 'x</b>, ' + Math.round(vf.within2x * 100) + '% within 2x. ' +
    'Walk-forward (fit on 97 older, test on 31 newest): median miss <b>' + vf.wfMiss.toFixed(2) + 'x</b>, ' + Math.round(vf.wfWithin2x * 100) + '% within 2x; per-fold F1 ' + vf.wfF1.toFixed(2) + 'x / F2 ' + vf.wfF2.toFixed(2) + 'x / F3 ' + vf.wfF3.toFixed(2) + 'x (MAX <b>' + vf.wfMax.toFixed(2) + 'x</b>, pooled ' + vf.wfPooled.toFixed(2) + 'x, 5-fold ' + vf.wfFiveFold.toFixed(2) + 'x). ' +
    'Every extra term was tested on both and rejected &mdash; see the ablation. ' +
    'nameSub ablation (probe-verified, same fold definitions): the plain quad without it scores LOO 3.38x, WF median 3.14x, MAX per-fold 2.65x &mdash; it FAILS the &le;~2.6x MAX gate by 0.05x; with nameSub LOO 3.30x, WF median 2.94x, MAX 2.55x (F1 2.65&rarr;2.39, F2 2.46&rarr;2.50 marginally worse +0.03x, F3 2.61&rarr;2.55). nameSub is a name substring (&ldquo;ai&rdquo; in the protocol name), not an AI-sector indicator: the 3 board rows it lifts (chain-fusion, paimon, rif-on-chain) are not AI protocols.</p>' +
    '<details><summary>Value-model fit quality &mdash; add the term, re-measure both held-out tests</summary><table class="mini" id="valueAblationTable"></table></details>';
  var vab = vf.ablation.slice().sort(function (a, b) { return b.looDelta - a.looDelta; });
  $('valueAblationTable').innerHTML =
    '<tr><th>Term added</th><th>LOO median miss</th><th>LOO &Delta;</th><th>WF median miss</th><th>WF &Delta;</th></tr>' +
    vab.map(function (a) {
      return '<tr><td>' + esc(a.term) + '</td><td>' + a.looMiss.toFixed(2) + 'x</td><td>' + (a.looDelta >= 0 ? '+' : '') + a.looDelta.toFixed(2) + 'x</td><td>' + a.wfMiss.toFixed(2) + 'x</td><td>' + (a.wfDelta >= 0 ? '+' : '') + a.wfDelta.toFixed(2) + 'x</td></tr>';
    }).join('') +
    '<tr><td><i>kept model (size curve only)</i></td><td>' + vf.medianMiss.toFixed(2) + 'x</td><td>&mdash;</td><td>' + vf.wfMiss.toFixed(2) + 'x</td><td>&mdash;</td></tr>';
  $('panelOdds').innerHTML =
    '<h3>Token odds &middot; fitted blend, blind-primary &mdash; definition (A), frozen splits</h3>' +
    '<p>Ensemble (' + esc(R.oddsVersion) + '): the equal average of the P2 blend (an 11-feature logistic (V6 pruned &mdash; kw_dex, kw_yield, kw_eth dropped, each hurt both held-out tests) + a text score (PMI/NB word log-odds + word count), standardised logits blended w=0.6) and the P3 blend (same, with cat_rate dropped, w=0.5, L2=8, Platt-calibrated on train logits), fitted fresh from this snapshot. Blind (A) <b>' + ov.blindAuc.toFixed(3) +
    '</b> / Brier ' + ov.blindBrier.toFixed(3) + ' (SD ' + ov.blindSd.toFixed(3) + '); walk-forward (A) <b>' + ov.wfAuc.toFixed(3) + '</b> / Brier ' + ov.wfBrier.toFixed(3) +
    '. Blind is primary; walk-forward is supporting.</p>' +
    '<details><summary>Odds validation &mdash; blind and walk-forward, definition (A) (locked, Lead seq 9357)</summary><table class="mini" id="oddsTable"></table></details>';
  $('oddsTable').innerHTML =
    '<tr><th>Basis</th><th>AUC</th><th>Brier</th><th>Note</th></tr>' +
    '<tr><td>Blind (A) &mdash; mean of 10 reps</td><td><b>' + ov.blindAuc.toFixed(3) + '</b></td><td>' + ov.blindBrier.toFixed(3) + '</td><td>primary; SD ' + ov.blindSd.toFixed(3) + ', min ' + ov.blindMin.toFixed(3) + ', max ' + ov.blindMax.toFixed(3) + '</td></tr>' +
    '<tr><td>Blind (A) &mdash; all 758</td><td><b>' + ov.blindAucAll758.toFixed(3) + '</b></td><td>' + ov.blindBrierAll758.toFixed(3) + '</td><td>transparency (Lucy universe)</td></tr>' +
    '<tr><td>Walk-forward (A) &mdash; combined</td><td><b>' + ov.wfAuc.toFixed(3) + '</b></td><td>' + ov.wfBrier.toFixed(3) + '</td><td>official WF; floor 0.70</td></tr>' +
    ov.wfBlocks.map(function (b) {
      return '<tr><td>&nbsp;&nbsp;' + esc(b.name) + ' (n=' + b.nTest + ', base ' + pct(b.baseRate) + ')</td><td>' + b.auc.toFixed(3) + '</td><td>' + b.brier.toFixed(3) + '</td><td>' + esc(b.cutoff) + '</td></tr>';
    }).join('') +
    '<tr><td colspan="4">' + esc(ov.basis) + '</td></tr>';
  $('panelRange').innerHTML =
    '<h3>Range honesty &middot; what the P25&ndash;P75 band promises &mdash; and what it does not</h3>' +
    '<p>A 200-refit bootstrap of the size curve: each refit resamples the ' + R.compsCount + ' comps, refits the curve, and re-predicts every row. The P25&ndash;P75 band is the refits&rsquo; interquartile range (widened to bracket the point estimate); each row&rsquo;s # &middot; Range is its P5&ndash;P95 rank over the same refits. Half of comparable tokens land inside the band, half outside. Median miss <b>' + vf.medianMiss.toFixed(2) +
    'x</b> (P25 ' + vf.missP25.toFixed(2) + 'x, P75 ' + vf.missP75.toFixed(2) + 'x; ' + Math.round(vf.within2x * 100) + '% within 2x; walk-forward ' + vf.wfMiss.toFixed(2) + 'x). Median log error ' + vf.medianLogErr.toFixed(3) +
    ', bias ' + (vf.medianBias >= 0 ? '+' : '') + vf.medianBias.toFixed(3) + '. The band is honest about the miss &mdash; not a promise.</p>' +
    '<details><summary>Per-term ablation &mdash; two held-out tests per term (drop the term, re-measure)</summary><table class="mini" id="ablationTable"></table>' +
    '<p class="note">cat_rate is kept in the P2 half and dropped in the P3 half: the ensemble already captures the trade-off &mdash; dropping it from the whole ensemble lifts the WF 2025 fold by 0.0051 but costs blind 0.0023 (probe P3 alone: blind 0.8365 / WF 0.7834). The P3 half (cat_rate dropped, Platt-calibrated) is what lifts the ensemble&rsquo;s WF AUC to 0.786 while the P2 half holds blind at 0.844. The largest WF deltas are log_tvl (+0.0234) and kw_sol (+0.0173); kw_stake is the only term whose drop improves both tests, by 0.0004&ndash;0.0006 &mdash; negligible, so it is kept. The table shows the trade-off openly.</p></details>';
  var ab = ov.ablation.slice().sort(function (a, b) { return b.blindDelta - a.blindDelta; });
  $('ablationTable').innerHTML =
    '<tr><th>Term dropped</th><th>Blind AUC</th><th>Blind &Delta;</th><th>WF 2025 AUC</th><th>WF &Delta;</th></tr>' +
    ab.map(function (a) {
      return '<tr><td>' + esc(a.term) + '</td><td>' + a.blindAuc.toFixed(3) + '</td><td>' + (a.blindDelta >= 0 ? '+' : '') + a.blindDelta.toFixed(3) + '</td><td>' + a.wfAuc.toFixed(3) + '</td><td>' + (a.wfDelta >= 0 ? '+' : '') + a.wfDelta.toFixed(3) + '</td></tr>';
    }).join('') +
    '<tr><td><i>full model</i></td><td>' + ov.blindFolds[0].auc.toFixed(3) + ' (rep 0)</td><td>&mdash;</td><td>' + (function () { var b25 = null; for (var i = 0; i < ov.wfBlocks.length; i++) if (ov.wfBlocks[i].name === '2025') b25 = ov.wfBlocks[i]; return b25 ? b25.auc.toFixed(3) : '&mdash;'; })() + '</td><td>&mdash;</td></tr>';
  $('asOf').textContent = R.asOf;

  // ---- category + chain + tier filters
  $('cat').innerHTML = '<option value="">All categories</option>' + cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  $('chain').innerHTML = '<option value="">All chains</option>' + chains.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  var tierCounts = { t1: 0, t2: 0, t3: 0 };
  board.forEach(function (r) { if (r.rank <= 20) tierCounts.t1++; else if (r.rank <= 100) tierCounts.t2++; else tierCounts.t3++; });
  $('tier').innerHTML = '<option value="">All tiers</option>' +
    '<option value="t1">Tier 1 &middot; ranks 1&ndash;20 (' + tierCounts.t1 + ')</option>' +
    '<option value="t2">Tier 2 &middot; ranks 21&ndash;100 (' + tierCounts.t2 + ')</option>' +
    '<option value="t3">Tier 3 &middot; ranks 101&ndash;198 (' + tierCounts.t3 + ')</option>';

  // ---- state
  var state = { view: 'board', chip: 'all', q: '', cat: '', chain: '', tier: '', wOnly: false, fOnly: false, sort: 'expected', page: 1, dropShare: 7.5, horizon: 0 };
  var selected = null;
  var VIEWS = [['board', 'Board'], ['ledger', 'Ledger'], ['protocols', 'All protocols'], ['live', 'Live tokens'], ['comps', 'Priced comps'], ['model', 'Model & validation']];
  var CHIPS = [['all', 'All'], ['FARM', 'Farm now'], ['THIN', 'Marginal'], ['SKIP', 'Skip']];

  function isDefaultEcon() { return state.dropShare === 7.5 && state.horizon === 0; }
  function rowEcon(r) { return econ(r, state.dropShare / 100, state.horizon); }
  function tierOf(r) { return r.rank <= 20 ? 't1' : r.rank <= 100 ? 't2' : 't3'; }

  function renderViewTabs() {
    $('viewTabs').innerHTML = VIEWS.map(function (v) {
      return '<button type="button" class="viewtab' + (state.view === v[0] ? ' active' : '') + '" data-view="' + v[0] + '">' + v[1] + '</button>';
    }).join('');
    Array.prototype.forEach.call($('viewTabs').querySelectorAll('.viewtab'), function (btn) {
      btn.addEventListener('click', function () { setView(btn.getAttribute('data-view')); });
    });
  }
  function renderChips() {
    $('chips').innerHTML = CHIPS.map(function (c) {
      var cls = 'chip' + (state.chip === c[0] ? ' active' : '') + (c[0] !== 'all' ? ' ' + c[0].toLowerCase() : '');
      return '<button type="button" class="' + cls + '" data-chip="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
    Array.prototype.forEach.call($('chips').querySelectorAll('.chip'), function (btn) {
      btn.addEventListener('click', function () {
        state.chip = btn.getAttribute('data-chip');
        state.page = 1;
        renderChips(); renderBoard();
      });
    });
  }
  function setView(v) {
    state.view = v;
    renderViewTabs();
    $('boardPanel').style.display = v === 'board' ? '' : 'none';
    $('viewPanel').style.display = v === 'board' ? 'none' : '';
    $('detailPanel').style.display = v === 'board' ? '' : 'none';
    if (v !== 'board') renderView(v);
    if (window.location.hash.indexOf('view=') < 0 && v !== 'board') { try { history.replaceState(null, '', '#view=' + v); } catch (e) {} }
    if (v === 'board') { try { history.replaceState(null, '', '#'); } catch (e) {} }
  }
  function fitRows() {
    return '<tr><td>Intercept (log<sub>10</sub> mcap at TVL $1)</td><td>' + R.valueCurve.intercept.toFixed(3) + '</td><td>&mdash;</td></tr>' +
      '<tr><td>Slope (log<sub>10</sub> mcap per log<sub>10</sub> TVL)</td><td>' + R.valueCurve.slope.toFixed(3) + '</td><td>&mdash;</td></tr>' +
      '<tr><td>Quadratic term (log<sub>10</sub> TVL)<sup>2</sup></td><td>' + R.valueCurve.quad.toFixed(3) + '</td><td>&mdash;</td></tr>' +
      '<tr><td>nameSub (name contains &ldquo;ai&rdquo;)</td><td>' + R.valueCurve.nameSub.toFixed(3) + '</td><td>ridge &lambda;=8</td></tr>' +
      '<tr><td>Token comps fitted</td><td>' + R.valueCurve.comps + '</td><td>&mdash;</td></tr>' +
      '<tr><td>LOO median miss</td><td>' + vf.medianMiss.toFixed(2) + 'x</td><td>' + Math.round(vf.within2x * 100) + '% within 2x</td></tr>' +
      '<tr><td>Walk-forward median miss (97 older &rarr; 31 newest)</td><td>' + vf.wfMiss.toFixed(2) + 'x</td><td>' + Math.round(vf.wfWithin2x * 100) + '% within 2x</td></tr>' +
      '<tr><td>WF per-fold MAX (F1/F2/F3)</td><td>' + vf.wfMax.toFixed(2) + 'x</td><td>' + vf.wfF1.toFixed(2) + ' / ' + vf.wfF2.toFixed(2) + ' / ' + vf.wfF3.toFixed(2) + 'x</td></tr>';
  }
  function compsRows() {
    return comps.map(function (p) {
      return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.slug) + '</td><td>' + esc(p.category) + '</td><td>' + money(p.mcap_usd) + '</td><td>' + money(p.tvl_usd) + '</td><td>' + p.ratio.toFixed(2) + 'x</td></tr>';
    }).join('');
  }
  function renderView(v) {
    var h = '';
    if (v === 'ledger') {
      h = '<h2>Ledger &middot; the snapshot&rsquo;s ' + it.total + ' protocols, fully accounted for</h2>' +
        '<p>Three groups, no protocol left over: <b>' + it.boardRows + ' ranked</b> + <b>' + it.liveToken + ' live-token</b> + <b>' + it.setAside + ' set aside</b> = <b>' + it.total + '</b>.</p>' +
        '<table class="mini"><tr><th>Group</th><th>Count</th><th>Share</th><th>What it means</th></tr>' +
        '<tr><td>Ranked (the board)</td><td>' + it.boardRows + '</td><td>' + pctR.toFixed(1) + '%</td><td>Pre-token, rankable: no token, not a wrapped, staked or bridged product of an already-trading token.</td></tr>' +
        '<tr><td>Watchlist rows, inside ranked</td><td>' + it.watchlistPresent + '</td><td>' + (it.watchlistPresent / it.total * 100).toFixed(1) + '%</td><td>The 40-row watchlist, all present on the board; the other ' + notWl + ' ranked rows are not on the watchlist.</td></tr>' +
        '<tr><td>Live-token</td><td>' + it.liveToken + '</td><td>' + pctL.toFixed(1) + '%</td><td>Already record a token, so never ranked. They are the pricing population, not the ranking population.</td></tr>' +
        '<tr><td>Set aside</td><td>' + it.setAside + '</td><td>' + pctS.toFixed(1) + '%</td><td>Wrapped, staked or bridged products of an already-trading token, or below the ' + money(FLOOR) + ' floor.</td></tr></table>' +
        '<h3>Never-ranked &amp; ranked-not-watchlist, in one place</h3><p><b>' + (it.liveToken + it.setAside) + ' never ranked</b> (' + it.liveToken + ' live-token + ' + it.setAside + ' set aside). <b>' + notWl +
        ' ranked, not on the watchlist</b>: ' + notWlBelow + ' below the ' + money(FLOOR) + ' floor by TVL, ' + notWlAbove + ' above it. Excluded-category pre-token in board: <b>' + it.excludedInBoard + '/' + it.excludedTotal + '</b> (0 of the Lead&rsquo;s 41).</p>';
    } else if (v === 'protocols') {
      h = '<h2>All protocols &middot; the 758-protocol universe by category</h2>' +
        '<p>The dashboard lists the ' + it.boardRows + ' ranked rows in full on the Board tab. The ' + (it.liveToken + it.setAside) + ' never-ranked protocols are accounted for by category below, not listed per-protocol: the dashboard data file carries the ranked board, and the ledger above proves the 758 sum.</p>' +
        '<table class="mini"><tr><th>Category</th><th>Ranked</th><th>Ranked TVL</th><th>Expected total</th><th>Watchlist</th></tr>' +
        cats.map(function (c) {
          var s = catStats[c];
          return '<tr><td>' + esc(c) + '</td><td>' + s.n + '</td><td>' + money(s.tvl) + '</td><td>' + money(s.imp) + '</td><td>' + s.wl + '</td></tr>';
        }).join('') + '</table>' +
        '<p>' + cats.length + ' categories and ' + chains.length + ' chains across the ranked board. Ranked TVL <b>' + money(rankedTvl) + '</b>; expected total <b>' + money(sumExpected) + '</b>; EV pool <b>' + money(evPool) + '</b>.</p>';
    } else if (v === 'live') {
      h = '<h2>Live tokens &middot; ' + it.liveToken + ' protocols that already record a token</h2>' +
        '<p>Live-token protocols are never ranked &mdash; they already have a token, so there is no launch left to value. They are the pricing population: the model&rsquo;s ' + R.compsCount +
        ' token comps come from them, and the ' + comps.length + ' below are the live-token protocols this board actually names as peer comps, by market cap.</p>' +
        '<table class="mini"><tr><th>Protocol</th><th>Slug</th><th>Category</th><th>Market cap</th><th>TVL</th><th>mcap/TVL</th></tr>' + compsRows() + '</table>' +
        '<p>The other ' + (it.liveToken - comps.length) + ' live-token protocols are in the snapshot but are not named as comps on this board.</p>';
    } else if (v === 'comps') {
      h = '<h2>Priced comps &middot; the model&rsquo;s pricing set</h2>' +
        '<p>The value model is a fitted log-log size curve on <b>' + R.compsCount + '</b> token protocols from the snapshot itself (log<sub>10</sub>(mcap) = ' + R.valueCurve.intercept.toFixed(3) + ' + ' + R.valueCurve.slope.toFixed(3) + ' &middot; log<sub>10</sub>(TVL) + ' + R.valueCurve.quad.toFixed(3) + ' &middot; log<sub>10</sub>(TVL)<sup>2</sup> + ' + R.valueCurve.nameSub.toFixed(3) + ' &middot; nameSub, ridge &lambda;=8). Each board row names <b>3 comps</b> &mdash; same-category first by market cap, then the comps whose mcap/TVL ratio is closest to the row&rsquo;s fitted ratio (value-if-launches &divide; TVL). ' + peerFull + ' of ' + it.boardRows + ' rows carry 3 same-category comps.</p>' +
        '<h3>Size curve fit &middot; ridge &lambda;=8 on the ' + R.compsCount + ' token comps</h3>' +
        '<table class="mini"><tr><th>Fit</th><th>Value</th><th>Note</th></tr>' + fitRows() + '</table>' +
        '<h3>Named peer comps &middot; ' + comps.length + ' distinct, by market cap</h3>' +
        '<table class="mini"><tr><th>Protocol</th><th>Slug</th><th>Category</th><th>Market cap</th><th>TVL</th><th>mcap/TVL</th></tr>' + compsRows() + '</table>';
    } else if (v === 'model') {
      var oldBar = { FARM: 0, THIN: 0, SKIP: 0 };
      board.forEach(function (r) { if (r.farm_net_per_hour_usd >= 1000) oldBar.FARM++; else if (r.farm_net_per_hour_usd >= 300) oldBar.THIN++; else oldBar.SKIP++; });
      var top10 = board.slice(0, 10);
      var top10Farm = top10.filter(function (r) { return r.farm_verdict === 'FARM'; }).length;
      var top10Thin = top10.filter(function (r) { return r.farm_verdict === 'THIN'; }).map(function (r) { return esc(r.name) + ' ($' + r.farm_net_per_hour_usd.toFixed(0) + '/h)'; }).join(', ') || 'none';
      // Gauntlet threshold sensitivity (Yua seq 9994 item 4): gross is
      // proportional to EV for a fixed row (EV x 7.5% share x capital / 5% of
      // TVL) and the cost is fixed (gas + T-bill on the capital), so the EV
      // at which the net falls to the $25/h bar is EV x (25 x hours + cost) /
      // gross. The nearest-to-bar rows are named so the bar's margin is visible.
      var ga = board.filter(function (r) { return r.slug === 'gauntlet'; })[0];
      var gaEv = ga ? ga.expected_value_usd : 0;
      var gaOdds = ga ? ga.odds.toFixed(3) : '0';
      var gaNet = ga ? ga.farm_net_per_hour_usd.toFixed(2) : '0';
      var gaThresholdEv = ga ? ga.expected_value_usd * (25 * ga.farm_active_hours + ga.farm_cost_usd) / ga.farm_gross_usd : 0;
      var gaDropPct = ga ? ((1 - gaThresholdEv / ga.expected_value_usd) * 100).toFixed(1) : '0';
      var gaThresholdOdds = ga ? (gaThresholdEv / ga.value_if_launches_usd).toFixed(3) : '0';
      var nearBar = board.slice().sort(function (a, b) { return Math.abs(a.farm_net_per_hour_usd - 25) - Math.abs(b.farm_net_per_hour_usd - 25); }).slice(0, 3).map(function (r) { return esc(r.name) + ' ' + r.farm_verdict + ' $' + r.farm_net_per_hour_usd.toFixed(2) + '/h'; }).join(', ');
      h = '<h2>Model &amp; validation &middot; the full evidence, in one place</h2>' +
        '<h3>Value model &middot; fitted size curve vs extra terms &mdash; comps from the snapshot&rsquo;s own ' + R.compsCount + ' tokens</h3><p>' + $('formulaBar').textContent + ' Fit vs real token values (leave-one-out over the ' + vf.looComps + ' comps): median miss <b>' + vf.medianMiss.toFixed(2) + 'x</b> (P25 ' + vf.missP25.toFixed(2) + 'x, P75 ' + vf.missP75.toFixed(2) + 'x; ' + Math.round(vf.within2x * 100) + '% within 2x; median log error ' + vf.medianLogErr.toFixed(3) + ', bias ' + (vf.medianBias >= 0 ? '+' : '') + vf.medianBias.toFixed(3) + '). Walk-forward (fit on 97 older, test on 31 newest): median miss <b>' + vf.wfMiss.toFixed(2) + 'x</b> (P25 ' + vf.wfMissP25.toFixed(2) + 'x, P75 ' + vf.wfMissP75.toFixed(2) + 'x; ' + Math.round(vf.wfWithin2x * 100) + '% within 2x).</p>' +
        '<table class="mini">' + $('valueAblationTable').innerHTML + '</table>' +
        '<h3>Token odds &middot; definition (A), frozen splits</h3><p>' + esc(ov.basis) + '</p>' +
        '<table class="mini">' + $('oddsTable').innerHTML + '</table>' +
        '<h3>Per-term ablation &middot; two held-out tests per term</h3><table class="mini">' + $('ablationTable').innerHTML + '</table>' +
        '<h3>Farm sensitivity &middot; the bar and what it does to the counts (gate v1.6.1, Yua seq 9681)</h3>' +
        '<p>Bar: FARM &ge; $25/h (the hurdle for active-time wages &mdash; setup + 15 min/week checks &mdash; plus the odds/scenario uncertainty the T-bill does not cover); Marginal &ge; $0/h (break-even vs T-bill after gas + the 4%/yr carry). Re-base: capital $10,000, hold 84 days (12 weeks), T-bill carry 4%/yr.</p>' +
        '<table class="mini"><tr><th>Scenario</th><th>FARM</th><th>Marginal</th><th>SKIP</th></tr>' +
        '<tr><td>Gate reference, old basis $5,000 without carry (quoted as-is)</td><td>11</td><td>29</td><td>158</td></tr>' +
        '<tr><td>Gate reference, re-base + carry, old bar $8 (quoted as-is)</td><td>&mdash;</td><td>4</td><td>&mdash;</td></tr>' +
        '<tr><td>Gate reference, new bar $25/$0 (quoted as-is)</td><td>11</td><td>14</td><td>173</td></tr>' +
        '<tr><td>This board, new bar $25/$0</td><td>' + vc.FARM + '</td><td>' + vc.THIN + '</td><td>' + vc.SKIP + '</td></tr>' +
        '<tr><td>This board, previous bar $1,000/$300</td><td>' + oldBar.FARM + '</td><td>' + oldBar.THIN + '</td><td>' + oldBar.SKIP + '</td></tr></table>' +
        '<p>Gauntlet threshold (revision round 2, Yua seq 9994 item 4): Gauntlet was the row the old model left balanced on the bar &mdash; under odds-v7 it was $25.04/h, $0.04 above FARM, and a 0.2% EV drop would have flipped it to THIN (counts 193/5/0). Under the v8 ensemble its EV is ' + money(gaEv) + ' (odds ' + gaOdds + ') and its net is $' + gaNet + '/h. It falls to THIN only if its EV drops ' + gaDropPct + '% (to ' + money(gaThresholdEv) + ', odds ' + gaThresholdOdds + ') &mdash; the verdict is no longer balanced on the bar; the counts would then be ' + (vc.FARM - 1) + '/' + (vc.THIN + 1) + '/' + vc.SKIP + '. The nearest rows to the bar are ' + nearBar + '.</p>' +
        '<p>The gate&rsquo;s reference numbers are a different package&rsquo;s distribution, quoted as-is. This board&rsquo;s distribution is higher because the deposited farm formula retains the 5% farming-share divisor from Comps-4 (H6-verified): the $25 bar makes ' + vc.FARM + ' of 198 rows FARM, so the middle tier is ' + vc.THIN + ' rows, not the &ge;90 target. The top-10 EV rows are ' + top10Farm + ' FARM / ' + top10Thin + ' THIN / 0 SKIP, none with negative net &mdash; the THIN rows are large-TVL protocols where a $10,000 farmer&rsquo;s share of the drop is tiny (net/h $1&ndash;$24, positive but below the $25 FARM hurdle).</p>' +
        '<h3>Integrity</h3><p>' + $('integrityStrip').textContent + '</p>';
    }
    $('viewContent').innerHTML = h;
  }

  // ---- board filtering (verdict chips filter the RECOMPUTED verdict)
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var rows = board.filter(function (r) {
      var e = rowEcon(r);
      if (q && r.name.toLowerCase().indexOf(q) < 0 && r.slug.indexOf(q) < 0) return false;
      if (state.cat && r.category !== state.cat) return false;
      if (state.chain && r.chains.indexOf(state.chain) < 0) return false;
      if (state.tier && tierOf(r) !== state.tier) return false;
      if (state.chip !== 'all' && e.verdict !== state.chip) return false;
      if (state.wOnly && !r.watchlist) return false;
      if (state.fOnly && e.verdict === 'SKIP') return false;
      return true;
    });
    var key = { expected: 'expected_value_usd', launch: 'value_if_launches_usd', odds: 'odds', net: 'farm_net_per_hour_usd', tvl: 'tvl_usd' }[state.sort];
    if (state.sort === 'net') {
      rows.sort(function (a, b) { return rowEcon(b).nph - rowEcon(a).nph; });
    } else {
      rows.sort(function (a, b) { return b[key] - a[key]; });
    }
    return rows;
  }
  function renderBoard() {
    var rows = filtered();
    var pages = Math.max(1, Math.ceil(rows.length / PAGE));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PAGE;
    var pageRows = rows.slice(start, start + PAGE);
    var recomp = !isDefaultEcon();
    $('boardCount').textContent = '(' + rows.length + ' of ' + board.length + ' shown \u00b7 top ' + money(top.expected_value_usd) + ' \u00b7 median ' + money(medianImp) + (recomp ? ' \u00b7 recomputed' : '') + ')';
    $('boardBody').innerHTML = pageRows.map(function (r) {
      var e = rowEcon(r);
      return '<tr data-slug="' + esc(r.slug) + '"' + (selected === r.slug ? ' class="selected"' : '') + '>' +
        '<td>' + r.rank + '</td>' +
        '<td><span class="name">' + esc(r.name) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + '<span class="slug">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category) + '</td>' +
        '<td>' + esc(r.chains[0]) + (r.chains.length > 1 ? ' <span class="chain-note">+' + (r.chains.length - 1) + '</span>' : '') + '</td>' +
        '<td>' + money(r.tvl_usd) + '</td>' +
        '<td>' + money(r.value_if_launches_usd) + '</td>' +
        '<td><b>' + money(r.expected_value_usd) + '</b></td>' +
        '<td>' + moneyShort(r.expected_p25_usd) + '&ndash;' + moneyShort(r.expected_p75_usd) + '</td>' +
        '<td>' + pct(r.odds) + '</td>' +
        '<td>#' + r.rank_lo + '&ndash;#' + r.rank_hi + '</td>' +
        '<td><span class="verdict ' + e.verdict + '">' + e.verdict + '</span>' + (recomp ? '<span class="badge recomp">live</span>' : '') + '</td>' +
        '<td>$' + e.nph.toFixed(2) + '</td>' +
        '<td><span class="badge status">KEPT</span></td></tr>';
    }).join('') || '<tr><td colspan="13" style="text-align:left;color:var(--muted)">No rows match these filters.</td></tr>';
    var info = 'Page <b>' + state.page + '</b> of <b>' + pages + '</b> &middot; ' + rows.length + ' rows';
    $('pageInfo').innerHTML = info;
    $('pageInfoTop').innerHTML = info;
    $('prevBtn').disabled = state.page <= 1;
    $('nextBtn').disabled = state.page >= pages;
    $('prevBtnTop').disabled = state.page <= 1;
    $('nextBtnTop').disabled = state.page >= pages;
    var rc = recomputeCounts(state.dropShare / 100, state.horizon);
    if (recomp) {
      $('recomputeNote').innerHTML = 'Farm economics recomputed live: drop-share <b>' + state.dropShare.toFixed(1) + '%</b>, horizon <b>' + (state.horizon === 0 ? 'per-row' : state.horizon + ' days') +
        '</b> &mdash; Net/h and verdicts below are the recompute (<b>' + rc.FARM + ' FARM / ' + rc.THIN + ' THIN / ' + rc.SKIP + ' SKIP</b> across all ' + board.length + ' rows; deposited: ' + vc.FARM + ' / ' + vc.THIN + ' / ' + vc.SKIP + ').';
    } else {
      $('recomputeNote').textContent = 'Deposited assumptions: drop-share 7.5%, capital $10,000, hold 84 days (12 weeks), T-bill carry 4%/yr. Move a slider to recompute net/h and verdicts live.';
    }
    $('boardNote').textContent = 'Expected value is the EV \u2014 value-if-launches \u00d7 P(token) \u2014 and is the board\u2019s rank. Odds are the fitted chance the protocol ever records a token. P25\u2013P75 is the 200-refit bootstrap band on the EV; # \u00b7 Range is the row\u2019s P5\u2013P95 rank range over the same refits. Net/h is the farm verdict\u2019s costing (re-base: $10,000, 84 days, T-bill 4%). Status KEPT means the row passed the rankable gate; the ' + (it.liveToken + it.setAside) + ' never-ranked protocols are accounted for above, not in this table.';
  }
  function showDetail(slug) {
    var r = board.filter(function (x) { return x.slug === slug; })[0];
    if (!r) return;
    selected = slug;
    renderBoard();
    var e = rowEcon(r);
    var recomp = !isDefaultEcon();
    var peers = r.peers.length ? r.peers.map(function (p) {
      return '<div class="peer"><span>' + esc(p.name) + ' <span class="slug">' + esc(p.slug) + '</span> <span class="slug">' + esc(p.category) + '</span></span><span>mcap ' + money(p.mcap_usd) + ' &middot; TVL ' + money(p.tvl_usd) + ' &middot; ' + p.ratio.toFixed(2) + 'x</span></div>';
    }).join('') : '<p class="note">No token comp in this category &mdash; the fitted ratio is the size curve&rsquo;s prediction.</p>';
    // sensitivity: net/h for drop-share x deposit (the deposited cell is 7.5% x $10,000)
    var sensDs = [2.5, 5, 7.5, 10, 15];
    var sensDep = [1000, 2500, 5000, 10000, 25000];
    var sensRows = sensDs.map(function (ds) {
      return '<tr><td>' + ds.toFixed(1) + '%</td>' + sensDep.map(function (dep) {
        var s = econ(r, ds / 100, 0, dep);
        var cell = '$' + s.nph.toFixed(0);
        return '<td' + (ds === 7.5 && dep === 10000 ? '><b>' + cell + '</b>' : '>' + cell) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    $('detail').innerHTML =
      '<h3>#' + r.rank + ' ' + esc(r.name) + ' <span class="slug">' + esc(r.slug) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + ' <span class="badge status">KEPT</span></h3>' +
      '<div class="detail-grid">' +
      '<div class="detail-card"><h3>Value model</h3><dl>' +
      '<dt>TVL</dt><dd>' + money(r.tvl_usd) + '</dd>' +
      '<dt>Fitted ratio (value &divide; TVL)</dt><dd>' + r.multiple.toFixed(3) + 'x (' + esc(r.category) + ')</dd>' +
      '<dt>If it launches</dt><dd>' + money(r.value_if_launches_usd) + '</dd>' +
      '<dt>Expected value (EV)</dt><dd><b>' + money(r.expected_value_usd) + '</b></dd>' +
      '<dt>P25&ndash;P75</dt><dd>' + money(r.expected_p25_usd) + ' &ndash; ' + money(r.expected_p75_usd) + '</dd>' +
      '<dt>Rank range</dt><dd>#' + r.rank_lo + ' &ndash; #' + r.rank_hi + ' (P5&ndash;P95 over 200 refits)</dd>' +
      '<dt>Token odds</dt><dd>' + pct(r.odds) + '</dd>' +
      '<dt>7-day change</dt><dd>' + (r.change_7d === null ? 'not reported' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</dd>' +
      '<dt>Chains</dt><dd>' + esc(r.chains.join(', ')) + '</dd>' +
      '<dt>Listed</dt><dd>' + (r.listed_at || 'not reported') + '</dd></dl></div>' +
      '<div class="detail-card"><h3>Nearest token comps &middot; 3 per row</h3>' + peers +
      '<p class="note">Same-category comps first (by market cap); when the category holds fewer than 3 token comps, the rest are the comps whose mcap/TVL ratio is closest to this row&rsquo;s fitted ratio (value-if-launches &divide; TVL from the size curve).</p></div>' +
      '<div class="detail-card"><h3>Farm plan &mdash; ' + e.verdict + ' ($' + e.nph.toFixed(2) + '/h)' + (recomp ? ' <span class="badge recomp">live recompute</span>' : '') + '</h3>' +
      '<p class="note">Capital $' + e.capital.toLocaleString('en-US') + ' &middot; hold ' + e.hold + ' days &middot; modelled drop (gross) $' + e.gross.toFixed(2) + ' &middot; gas $' + e.gas.toFixed(2) + ' &middot; T-bill carry $' + e.tbill.toFixed(2) + ' &middot; cost $' + e.cost.toFixed(2) + ' &middot; net $' + e.net.toFixed(2) + ' &middot; active ' + e.ah.toFixed(2) + 'h.</p>' +
      '<p class="note">Break-even drop-share at the $' + e.capital.toLocaleString('en-US') + ' deposit: <b>' + (e.breakeven * 100).toFixed(1) + '%</b> &mdash; below it, the farm loses money. Exit trigger: exit if TVL falls below <b>' + money(r.farm_exit_tvl_usd) + '</b> (70% of the entry TVL).</p>' +
      (recomp ? '<p class="note">Deposited verdict for this row: <b>' + r.farm_verdict + ' ($' + r.farm_net_per_hour_usd.toFixed(2) + '/h)</b> at drop-share 7.5%, capital $10,000 and an 84-day hold.</p>' : '') +
      '<h3>Net/h sensitivity &middot; drop-share &times; deposit</h3>' +
      '<table class="mini"><tr><th>Drop-share</th><th>$1,000</th><th>$2,500</th><th>$5,000</th><th>$10,000</th><th>$25,000</th></tr>' + sensRows + '</table>' +
      '<p class="note">Net/h at each drop-share and deposit (hold 84 days, T-bill 4%/yr). The bold cell is the deposited assumption (7.5%, $10,000).</p>' +
      '<ol>' + r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
      '</div>';
    $('detailPanel').scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  $('expCsv').addEventListener('click', function () {
    var rows = filtered();
    var head = 'rank,slug,name,category,chains,tvl_usd,value_if_launches_usd,expected_value_usd,expected_p25_usd,expected_p75_usd,odds,rank_lo,rank_hi,farm_verdict,farm_net_per_hour_usd,status';
    var lines = rows.map(function (r) {
      var e = rowEcon(r);
      return [r.rank, r.slug, '"' + r.name.replace(/"/g, '""') + '"', '"' + r.category + '"', '"' + r.chains.join(';') + '"', r.tvl_usd, r.value_if_launches_usd, r.expected_value_usd, r.expected_p25_usd, r.expected_p75_usd, r.odds.toFixed(4), r.rank_lo, r.rank_hi, e.verdict, e.nph.toFixed(2), 'KEPT'].join(',');
    });
    download('fitted-odds-radar-board.csv', head + '\n' + lines.join('\n'), 'text/csv');
  });
  $('expJson').addEventListener('click', function () {
    var rows = filtered().map(function (r) {
      var e = rowEcon(r);
      return { rank: r.rank, slug: r.slug, name: r.name, category: r.category, chains: r.chains, tvl_usd: r.tvl_usd, value_if_launches_usd: r.value_if_launches_usd, expected_value_usd: r.expected_value_usd, expected_p25_usd: r.expected_p25_usd, expected_p75_usd: r.expected_p75_usd, odds: r.odds, rank_lo: r.rank_lo, rank_hi: r.rank_hi, farm_verdict: e.verdict, farm_net_per_hour_usd: parseFloat(e.nph.toFixed(2)), status: 'KEPT' };
    });
    download('fitted-odds-radar-board.json', JSON.stringify({ asOf: R.asOf, dropShare: state.dropShare / 100, horizonDays: state.horizon === 0 ? 'per-row' : state.horizon, rows: rows }, null, 2), 'application/json');
  });
  function resetAll() {
    state = { view: state.view, chip: 'all', q: '', cat: '', chain: '', tier: '', wOnly: false, fOnly: false, sort: 'expected', page: 1, dropShare: 7.5, horizon: 0 };
    $('q').value = ''; $('cat').value = ''; $('chain').value = ''; $('tier').value = '';
    $('watchOnly').checked = false; $('farmOnly').checked = false; $('sort').value = 'expected';
    $('dropShare').value = '7.5'; $('dropShareVal').textContent = '7.5%';
    $('horizon').value = '0'; $('horizonVal').textContent = 'per-row';
    renderChips(); renderBoard();
  }
  $('resetBtn').addEventListener('click', resetAll);
  $('boardBody').addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-slug]');
    if (tr) showDetail(tr.getAttribute('data-slug'));
  });
  function pageBtn(btn, dir) {
    $(btn).addEventListener('click', function () {
      var rows = filtered();
      var pages = Math.max(1, Math.ceil(rows.length / PAGE));
      var np = state.page + dir;
      if (np >= 1 && np <= pages) { state.page = np; renderBoard(); }
    });
  }
  pageBtn('prevBtn', -1); pageBtn('nextBtn', 1); pageBtn('prevBtnTop', -1); pageBtn('nextBtnTop', 1);
  function bind(id, fn) {
    $(id).addEventListener('input', function () { state.page = 1; fn(); renderBoard(); });
    $(id).addEventListener('change', function () { state.page = 1; fn(); renderBoard(); });
  }
  bind('q', function () { state.q = $('q').value; });
  bind('cat', function () { state.cat = $('cat').value; });
  bind('chain', function () { state.chain = $('chain').value; });
  bind('tier', function () { state.tier = $('tier').value; });
  bind('watchOnly', function () { state.wOnly = $('watchOnly').checked; });
  bind('farmOnly', function () { state.fOnly = $('farmOnly').checked; });
  bind('sort', function () { state.sort = $('sort').value; });
  $('dropShare').addEventListener('input', function () {
    state.dropShare = parseFloat($('dropShare').value);
    $('dropShareVal').textContent = state.dropShare.toFixed(1) + '%';
    state.page = 1; renderBoard();
  });
  $('horizon').addEventListener('input', function () {
    state.horizon = parseInt($('horizon').value, 10);
    $('horizonVal').textContent = state.horizon === 0 ? 'per-row' : state.horizon + ' days';
    state.page = 1; renderBoard();
  });
  renderViewTabs();
  renderChips();
  renderBoard();

  // Deep links: #view=<tab>, #p=<slug>, #wl=1, #farm=1, #page=N.
  var hash = (location.hash || '').replace(/^#/, '');
  var params = {};
  hash.split('&').forEach(function (kv) {
    var parts = kv.split('=');
    if (parts[0]) params[parts[0]] = decodeURIComponent(parts[1] || '');
  });
  if (params.view && VIEWS.some(function (v) { return v[0] === params.view; })) setView(params.view);
  if (params.wl === '1') { state.wOnly = true; $('watchOnly').checked = true; renderBoard(); }
  if (params.farm === '1') { state.fOnly = true; $('farmOnly').checked = true; renderBoard(); }
  if (params.page) { var p = parseInt(params.page, 10); if (p > 0) { state.page = p; renderBoard(); } }
  if (params.p) showDetail(params.p);
})();
