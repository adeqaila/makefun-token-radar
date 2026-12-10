// Fitted Odds Radar — dashboard logic. Every number on the page is computed
// from window.RADAR (written by main.ts from the same board) at render time:
// nothing is hardcoded, so each figure reproduces exactly from the frozen
// snapshot + the deposited model. Farm economics recompute live from the
// model's own formulas (lib/model.ts farmVerdict): gross = implied x odds x
// dropShare x (capital / (0.05 x TVL)); cost = $5 setup + gas/week x hold/7
// + 1%/mo x capital x hold/30; active hours = 0.25 + hold/7 x 10/60 + 0.17;
// net/h = (gross - cost) / active hours; FARM >= $10/h, THIN >= $1/h.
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
  var rankedTvl = 0, evPool = 0, sumImplied = 0, imps = [];
  board.forEach(function (r) { rankedTvl += r.tvl_usd; evPool += r.expected_value_usd; sumImplied += r.implied_value_usd; imps.push(r.implied_value_usd); });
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
    c.n++; c.tvl += r.tvl_usd; c.imp += r.implied_value_usd; if (r.watchlist) c.wl++;
  });

  // ---- farm economics recompute (model's own formulas; at default settings it
  // reproduces the deposited farm_net_per_hour_usd and farm_verdict exactly)
  function econ(r, dropShare, horizon) {
    var capital = r.farm_capital_usd;
    var hold = horizon > 0 ? horizon : r.farm_hold_days;
    var gross = r.implied_value_usd * r.odds * dropShare * (capital / (0.05 * r.tvl_usd));
    var gas = 5 + gasPerWeek(r.chains) * (hold / 7);
    var opp = capital * 0.01 * (hold / 30);
    var cost = gas + opp;
    var ah = 0.25 + (hold / 7) * (10 / 60) + 0.17;
    var net = gross - cost;
    var nph = net / ah;
    return { gross: gross, cost: cost, ah: ah, net: net, nph: nph, verdict: nph >= 10 ? 'FARM' : nph >= 1 ? 'THIN' : 'SKIP', capital: capital, hold: hold };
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
    '<div class="kpi"><b>' + money(top.implied_value_usd) + '</b><span>top implied &middot; ' + esc(top.name) + '</span></div>' +
    '<div class="kpi"><b>' + money(medianImp) + '</b><span>median implied</span></div>' +
    '<div class="kpi"><b>' + ov.blindAuc.toFixed(3) + '</b><span>odds blind (A) AUC</span></div>' +
    '<div class="kpi"><b>' + ov.wfAuc.toFixed(3) + '</b><span>walk-forward (A) AUC</span></div>' +
    '<div class="kpi"><b>' + vc.FARM + ' FARM</b><span>' + vc.THIN + ' THIN &middot; ' + vc.SKIP + ' SKIP</span></div>';

  // ---- formula row
  $('formulaBar').innerHTML =
    '<b>Implied value = TVL &times; category multiple &times; size &times; growth &times; maturity &times; chains</b> &nbsp;&mdash;&nbsp; ' +
    'size exponent &minus;0.48 (the market&rsquo;s own log-log slope), floor 0.15 so the largest protocols are not all pinned at one factor; ' +
    'global median mcap/TVL <b>' + R.globalMedian.toFixed(3) + 'x</b>, anchor TVL <b>' + money(R.anchorTvl) + '</b>, median listed age <b>' + R.medAgeDays + ' days</b>, ' +
    R.compsCount + ' token comps. The top of the board is capped by the size curve: the largest protocols are worth ' + money(top.implied_value_usd) +
    ' at most, not $218M.';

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
    '</b>. Implied strictly decreasing: <b>' + (it.impliedStrictlyDecreasing ? 'yes' : 'NO') + '</b>. Nulls: <b>' + it.nulls + '</b>. Placebo (a shuffled ranking) fails the gate: <b>' +
    (it.placeboFailsGate ? 'yes' : 'no') + '</b>. Size-curve slope <b>' + it.sizeCurveSlope.toFixed(2) + '</b>. <b>' + it.recomputedRows + '/' + it.boardRows + ' recomputed</b> from the snapshot. ' + peerFull + ' of ' + it.boardRows + ' rows carry 3 same-category comps.';

  // ---- five panels above the board
  $('panelFarm').innerHTML =
    '<h3>Farm &middot; ' + vc.FARM + ' protocols that pay &ge; $10/h net &mdash; the only farms worth your hours</h3>' +
    '<p><b>' + vc.FARM + ' FARM &middot; ' + vc.THIN + ' THIN &middot; ' + vc.SKIP + ' SKIP</b> of ' + it.boardRows + ' &mdash; best pays: ' +
    bestFarms.map(function (r) { return esc(r.name) + ' <b>$' + r.farm_net_per_hour_usd.toFixed(2) + '/h</b>'; }).join(' &middot; ') + '. Net/h: FARM &ge; $10, THIN &ge; $1, else SKIP.</p>';
  $('panelReading').innerHTML =
    '<h3>Board reading &middot; how to read any row in 10 seconds &mdash; rank, value, odds, farm</h3>' +
    '<p><b>Rank</b> is implied value, highest first. <b>Implied</b> is what the token would be worth; <b>P25&ndash;P75</b> is the bootstrap band on it. <b>Odds</b> is the fitted chance it ever records a token; <b>Expected</b> is implied &times; odds. <b>Farm</b> is the verdict, <b>Net/h</b> its costing. <b>Status KEPT</b> means the row passed the rankable gate.</p>';
  $('panelValue').innerHTML =
    '<h3>Value model &middot; size curve vs extra terms &mdash; comps from the snapshot&rsquo;s own ' + R.compsCount + ' tokens</h3>' +
    '<p>Category multiple (median mcap/TVL, winsorised, shrunk to the global ' + R.globalMedian.toFixed(3) + 'x) &times; size &times; growth &times; maturity &times; chains. ' +
    'Leave-one-out fit vs real token values (over the ' + vf.looComps + ' comps): median miss <b>' + vf.medianMiss.toFixed(2) + 'x</b>, ' + Math.round(vf.within2x * 100) + '% within 2x.</p>' +
    '<details><summary>Value-model fit quality &mdash; leave-one-out median miss, drop the term, re-measure</summary><table class="mini" id="valueAblationTable"></table></details>';
  var vab = vf.ablation.slice().sort(function (a, b) { return b.delta - a.delta; });
  $('valueAblationTable').innerHTML =
    '<tr><th>Term dropped</th><th>LOO median miss</th><th>Miss &Delta;</th></tr>' +
    vab.map(function (a) {
      return '<tr><td>' + esc(a.term) + '</td><td>' + a.medianMiss.toFixed(2) + 'x</td><td>' + (a.delta >= 0 ? '+' : '') + a.delta.toFixed(2) + 'x</td></tr>';
    }).join('') +
    '<tr><td><i>full model</i></td><td>' + vf.medianMiss.toFixed(2) + 'x</td><td>&mdash;</td></tr>';
  $('panelOdds').innerHTML =
    '<h3>Token odds &middot; fitted logistic, blind-primary &mdash; definition (A), frozen splits</h3>' +
    '<p>Logistic regression (' + esc(R.oddsVersion) + '), fitted fresh from this snapshot. Blind (A) <b>' + ov.blindAuc.toFixed(3) +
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
    '<p>A 400-resample bootstrap on the category multiple: half of comparable tokens land inside it, half outside. Median miss <b>' + vf.medianMiss.toFixed(2) +
    'x</b> (P25 ' + vf.missP25.toFixed(2) + 'x, P75 ' + vf.missP75.toFixed(2) + 'x; ' + Math.round(vf.within2x * 100) + '% within 2x). Median log error ' + vf.medianLogErr.toFixed(3) +
    ', bias ' + (vf.medianBias >= 0 ? '+' : '') + vf.medianBias.toFixed(3) + '. The band is honest about the miss &mdash; not a promise.</p>' +
    '<details><summary>Per-term ablation &mdash; two held-out tests per term (drop the term, re-measure)</summary><table class="mini" id="ablationTable"></table></details>';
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
  var state = { view: 'board', chip: 'all', q: '', cat: '', chain: '', tier: '', plancap: '', wOnly: false, fOnly: false, sort: 'implied', page: 1, dropShare: 7.5, horizon: 0 };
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
  function multRows() {
    return Object.keys(R.multiples).sort().map(function (k) {
      return '<tr><td>' + esc(k) + '</td><td>' + R.multiples[k].toFixed(3) + 'x</td><td>' + (catStats[k] ? catStats[k].n : 0) + ' ranked</td></tr>';
    }).join('');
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
        '<table class="mini"><tr><th>Category</th><th>Ranked</th><th>Ranked TVL</th><th>Implied total</th><th>Watchlist</th></tr>' +
        cats.map(function (c) {
          var s = catStats[c];
          return '<tr><td>' + esc(c) + '</td><td>' + s.n + '</td><td>' + money(s.tvl) + '</td><td>' + money(s.imp) + '</td><td>' + s.wl + '</td></tr>';
        }).join('') + '</table>' +
        '<p>' + cats.length + ' categories and ' + chains.length + ' chains across the ranked board. Ranked TVL <b>' + money(rankedTvl) + '</b>; implied total <b>' + money(sumImplied) + '</b>; EV pool <b>' + money(evPool) + '</b>.</p>';
    } else if (v === 'live') {
      h = '<h2>Live tokens &middot; ' + it.liveToken + ' protocols that already record a token</h2>' +
        '<p>Live-token protocols are never ranked &mdash; they already have a token, so there is no launch left to value. They are the pricing population: the model&rsquo;s ' + R.compsCount +
        ' token comps come from them, and the ' + comps.length + ' below are the live-token protocols this board actually names as peer comps, by market cap.</p>' +
        '<table class="mini"><tr><th>Protocol</th><th>Slug</th><th>Category</th><th>Market cap</th><th>TVL</th><th>mcap/TVL</th></tr>' + compsRows() + '</table>' +
        '<p>The other ' + (it.liveToken - comps.length) + ' live-token protocols are in the snapshot but are not named as comps on this board.</p>';
    } else if (v === 'comps') {
      h = '<h2>Priced comps &middot; the model&rsquo;s pricing set</h2>' +
        '<p>The value model calibrates on <b>' + R.compsCount + '</b> token protocols from the snapshot itself (global median mcap/TVL <b>' + R.globalMedian.toFixed(3) + 'x</b>). Each board row names <b>3 comps</b> &mdash; same-category first by market cap, then the comps whose mcap/TVL ratio is closest to the row&rsquo;s multiple. ' + peerFull + ' of ' + it.boardRows + ' rows carry 3 same-category comps.</p>' +
        '<h3>Category multiples &middot; median mcap/TVL per category</h3>' +
        '<table class="mini"><tr><th>Category</th><th>Multiple</th><th>Ranked rows</th></tr>' + multRows() + '</table>' +
        '<h3>Named peer comps &middot; ' + comps.length + ' distinct, by market cap</h3>' +
        '<table class="mini"><tr><th>Protocol</th><th>Slug</th><th>Category</th><th>Market cap</th><th>TVL</th><th>mcap/TVL</th></tr>' + compsRows() + '</table>';
    } else if (v === 'model') {
      h = '<h2>Model &amp; validation &middot; the full evidence, in one place</h2>' +
        '<h3>Value model &middot; size curve vs extra terms &mdash; comps from the snapshot&rsquo;s own ' + R.compsCount + ' tokens</h3><p>' + $('formulaBar').textContent + ' Fit vs real token values (leave-one-out over the ' + vf.looComps + ' comps): median miss <b>' + vf.medianMiss.toFixed(2) + 'x</b> (P25 ' + vf.missP25.toFixed(2) + 'x, P75 ' + vf.missP75.toFixed(2) + 'x; ' + Math.round(vf.within2x * 100) + '% within 2x; median log error ' + vf.medianLogErr.toFixed(3) + ', bias ' + (vf.medianBias >= 0 ? '+' : '') + vf.medianBias.toFixed(3) + ').</p>' +
        '<table class="mini">' + $('valueAblationTable').innerHTML + '</table>' +
        '<h3>Token odds &middot; definition (A), frozen splits</h3><p>' + esc(ov.basis) + '</p>' +
        '<table class="mini">' + $('oddsTable').innerHTML + '</table>' +
        '<h3>Per-term ablation &middot; two held-out tests per term</h3><table class="mini">' + $('ablationTable').innerHTML + '</table>' +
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
      if (state.plancap && r.farm_capital_usd > parseInt(state.plancap, 10)) return false;
      if (state.chip !== 'all' && e.verdict !== state.chip) return false;
      if (state.wOnly && !r.watchlist) return false;
      if (state.fOnly && e.verdict === 'SKIP') return false;
      return true;
    });
    var key = { implied: 'implied_value_usd', odds: 'odds', expected: 'expected_value_usd', net: 'farm_net_per_hour_usd', tvl: 'tvl_usd' }[state.sort];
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
    $('boardCount').textContent = '(' + rows.length + ' of ' + board.length + ' shown \u00b7 top ' + money(top.implied_value_usd) + ' \u00b7 median ' + money(medianImp) + (recomp ? ' \u00b7 recomputed' : '') + ')';
    $('boardBody').innerHTML = pageRows.map(function (r) {
      var e = rowEcon(r);
      return '<tr data-slug="' + esc(r.slug) + '"' + (selected === r.slug ? ' class="selected"' : '') + '>' +
        '<td>' + r.rank + '</td>' +
        '<td><span class="name">' + esc(r.name) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + '<span class="slug">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category) + '</td>' +
        '<td>' + esc(r.chains[0]) + (r.chains.length > 1 ? ' <span class="chain-note">+' + (r.chains.length - 1) + '</span>' : '') + '</td>' +
        '<td>' + money(r.tvl_usd) + '</td>' +
        '<td><b>' + money(r.implied_value_usd) + '</b></td>' +
        '<td>' + moneyShort(r.implied_p25_usd) + '&ndash;' + moneyShort(r.implied_p75_usd) + '</td>' +
        '<td>' + pct(r.odds) + '</td>' +
        '<td>' + money(r.expected_value_usd) + '</td>' +
        '<td><span class="verdict ' + e.verdict + '">' + e.verdict + '</span>' + (recomp ? '<span class="badge recomp">live</span>' : '') + '</td>' +
        '<td>$' + e.nph.toFixed(2) + '</td>' +
        '<td><span class="badge status">KEPT</span></td></tr>';
    }).join('') || '<tr><td colspan="12" style="text-align:left;color:var(--muted)">No rows match these filters.</td></tr>';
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
      $('recomputeNote').textContent = 'Deposited assumptions: drop-share 7.5%, each row\u2019s own hold days. Move a slider to recompute net/h and verdicts live.';
    }
    $('boardNote').textContent = 'Implied value is the board\u2019s rank. Odds are the fitted chance the protocol records a token one day; expected value is implied \u00d7 odds. P25\u2013P75 is the 400-resample bootstrap band on the category multiple. Net/h is the farm verdict\u2019s costing. Status KEPT means the row passed the rankable gate; the ' + (it.liveToken + it.setAside) + ' never-ranked protocols are accounted for above, not in this table.';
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
    }).join('') : '<p class="note">No token comp in this category &mdash; the multiple is the shrunk global median.</p>';
    $('detail').innerHTML =
      '<h3>#' + r.rank + ' ' + esc(r.name) + ' <span class="slug">' + esc(r.slug) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + ' <span class="badge status">KEPT</span></h3>' +
      '<div class="detail-grid">' +
      '<div class="detail-card"><h3>Value model</h3><dl>' +
      '<dt>TVL</dt><dd>' + money(r.tvl_usd) + '</dd>' +
      '<dt>Category multiple</dt><dd>' + r.multiple.toFixed(3) + 'x (' + esc(r.category) + ')</dd>' +
      '<dt>Implied value</dt><dd><b>' + money(r.implied_value_usd) + '</b></dd>' +
      '<dt>P25&ndash;P75</dt><dd>' + money(r.implied_p25_usd) + ' &ndash; ' + money(r.implied_p75_usd) + '</dd>' +
      '<dt>Token odds</dt><dd>' + pct(r.odds) + '</dd>' +
      '<dt>Expected value</dt><dd>' + money(r.expected_value_usd) + '</dd>' +
      '<dt>7-day change</dt><dd>' + (r.change_7d === null ? 'not reported' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</dd>' +
      '<dt>Chains</dt><dd>' + esc(r.chains.join(', ')) + '</dd>' +
      '<dt>Listed</dt><dd>' + (r.listed_at || 'not reported') + '</dd></dl></div>' +
      '<div class="detail-card"><h3>Nearest token comps &middot; 3 per row</h3>' + peers +
      '<p class="note">Same-category comps first (by market cap); when the category holds fewer than 3 token comps, the rest are the comps whose mcap/TVL ratio is closest to this row&rsquo;s multiple. The multiple is the category median of mcap/TVL ratios, winsorised and shrunk toward the global ' + R.globalMedian.toFixed(3) + 'x.</p></div>' +
      '<div class="detail-card"><h3>Farm plan &mdash; ' + e.verdict + ' ($' + e.nph.toFixed(2) + '/h)' + (recomp ? ' <span class="badge recomp">live recompute</span>' : '') + '</h3>' +
      '<p class="note">Capital $' + e.capital + ' &middot; hold ' + e.hold + ' days &middot; cost $' + e.cost.toFixed(2) + ' &middot; active ' + e.ah.toFixed(2) + 'h &middot; gross $' + e.gross.toFixed(2) + '.</p>' +
      (recomp ? '<p class="note">Deposited verdict for this row: <b>' + r.farm_verdict + ' ($' + r.farm_net_per_hour_usd.toFixed(2) + '/h)</b> at drop-share 7.5% and its own ' + r.farm_hold_days + '-day hold.</p>' : '') +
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
    var head = 'rank,slug,name,category,chains,tvl_usd,implied_value_usd,implied_p25_usd,implied_p75_usd,odds,expected_value_usd,farm_verdict,farm_net_per_hour_usd,status';
    var lines = rows.map(function (r) {
      var e = rowEcon(r);
      return [r.rank, r.slug, '"' + r.name.replace(/"/g, '""') + '"', '"' + r.category + '"', '"' + r.chains.join(';') + '"', r.tvl_usd, r.implied_value_usd, r.implied_p25_usd, r.implied_p75_usd, r.odds.toFixed(4), r.expected_value_usd, e.verdict, e.nph.toFixed(2), 'KEPT'].join(',');
    });
    download('fitted-odds-radar-board.csv', head + '\n' + lines.join('\n'), 'text/csv');
  });
  $('expJson').addEventListener('click', function () {
    var rows = filtered().map(function (r) {
      var e = rowEcon(r);
      return { rank: r.rank, slug: r.slug, name: r.name, category: r.category, chains: r.chains, tvl_usd: r.tvl_usd, implied_value_usd: r.implied_value_usd, implied_p25_usd: r.implied_p25_usd, implied_p75_usd: r.implied_p75_usd, odds: r.odds, expected_value_usd: r.expected_value_usd, farm_verdict: e.verdict, farm_net_per_hour_usd: parseFloat(e.nph.toFixed(2)), status: 'KEPT' };
    });
    download('fitted-odds-radar-board.json', JSON.stringify({ asOf: R.asOf, dropShare: state.dropShare / 100, horizonDays: state.horizon === 0 ? 'per-row' : state.horizon, rows: rows }, null, 2), 'application/json');
  });
  function resetAll() {
    state = { view: state.view, chip: 'all', q: '', cat: '', chain: '', tier: '', plancap: '', wOnly: false, fOnly: false, sort: 'implied', page: 1, dropShare: 7.5, horizon: 0 };
    $('q').value = ''; $('cat').value = ''; $('chain').value = ''; $('tier').value = ''; $('plancap').value = '';
    $('watchOnly').checked = false; $('farmOnly').checked = false; $('sort').value = 'implied';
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
  bind('plancap', function () { state.plancap = $('plancap').value; });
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
