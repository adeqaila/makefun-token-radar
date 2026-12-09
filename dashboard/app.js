// Fitted Odds Radar — dashboard logic. Reads window.RADAR (written by main.ts
// from the same board) and renders the board, the detail view and the model panel.
(function () {
  var R = window.RADAR;
  if (!R) { document.getElementById('detail').textContent = 'No radar data loaded.'; return; }
  var board = R.board;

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

  // ---- header stats
  var top = board[0];
  $('topStats').innerHTML =
    '<div class="stat"><b>' + board.length + '</b><span>board rows</span></div>' +
    '<div class="stat"><b>' + money(top.implied_value_usd) + '</b><span>top implied · ' + esc(top.name) + '</span></div>' +
    '<div class="stat"><b>' + pct(R.oddsValidation.blindAuc) + '</b><span>odds blind AUC</span></div>' +
    '<div class="stat"><b>' + R.verdictCounts.FARM + ' FARM</b><span>' + R.verdictCounts.THIN + ' THIN · ' + R.verdictCounts.SKIP + ' SKIP</span></div>';

  // ---- model panel
  $('valueModelText').innerHTML =
    'Comps from the snapshot&rsquo;s own 128 token protocols: global median mcap/TVL <b>' + R.globalMedian.toFixed(3) + 'x</b>, ' +
    'anchor TVL <b>' + money(R.anchorTvl) + '</b>, median age <b>' + R.medAgeDays + ' days</b>. ' +
    'Category multiple (median mcap/TVL, winsorised, shrunk toward global) × size × growth × maturity × chains. ' +
    'Size exponent −0.48 (the log-log slope), floor 0.15 so the largest protocols are not all pinned at one factor.';
  var ov = R.oddsValidation;
  $('oddsText').innerHTML =
    'Logistic regression (' + esc(R.oddsVersion) + ') on the rankable universe, fitted fresh from this snapshot. ' +
    'Label: the protocol records a token. Features: log TVL, growth, log age, chains, category token rate, ' +
    'TVL vs category, above-floor, versioned name, name keywords, age and age².';
  $('oddsTable').innerHTML =
    '<tr><th>Basis</th><th>AUC</th><th>Brier</th><th>Note</th></tr>' +
    '<tr><td>Blind (5-fold CV)</td><td><b>' + ov.blindAuc.toFixed(3) + '</b></td><td>' + ov.blindBrier.toFixed(3) + '</td><td>primary</td></tr>' +
    '<tr><td>Walk-forward (2024–2026)</td><td><b>' + ov.wfAuc.toFixed(3) + '</b></td><td>' + ov.wfBrier.toFixed(3) + '</td><td>supporting</td></tr>' +
    ov.wfBlocks.map(function (b) {
      return '<tr><td>&nbsp;&nbsp;' + b.year + ' (n=' + b.n + ', base ' + pct(b.baseRate) + ')</td><td>' + b.auc.toFixed(3) + '</td><td>' + b.brier.toFixed(3) + '</td><td></td></tr>';
    }).join('');
  var it = R.integrity;
  $('integrityText').innerHTML =
    'Ledger: <b>' + it.boardRows + ' ranked + ' + it.liveToken + ' live-token + ' + it.setAside + ' set aside = ' + it.total + '</b> (the snapshot&rsquo;s 758). ' +
    'Watchlist <b>' + it.watchlistPresent + '/' + it.watchlistTotal + '</b>. ' +
    'Excluded-category pre-token in board <b>' + it.excludedInBoard + '/' + it.excludedTotal + '</b> (implies 0 of the Lead&rsquo;s 41). ' +
    'The five Hana-only slugs present <b>' + it.hanaOnlyPresent + '/' + it.hanaOnlyTotal + '</b>. ' +
    'Implied strictly decreasing: <b>' + (it.impliedStrictlyDecreasing ? 'yes' : 'NO') + '</b>. Nulls: <b>' + it.nulls + '</b>. ' +
    'Placebo (a shuffled ranking) fails the gate: <b>' + (it.placeboFailsGate ? 'yes' : 'no') + '</b>. Size-curve slope <b>' + it.sizeCurveSlope.toFixed(2) + '</b>.';
  $('verdictText').innerHTML =
    '<b>' + R.verdictCounts.FARM + ' FARM · ' + R.verdictCounts.THIN + ' THIN · ' + R.verdictCounts.SKIP + ' SKIP</b> of ' + board.length + '. ' +
    'Expected gross = implied × odds × 7.5% airdrop share × (capital / 5% of TVL); cost = gas + 1%/month on capital; ' +
    'net per active hour: FARM ≥ $10, THIN ≥ $1, else SKIP. A FARM is a small, high-odds protocol on a cheap chain — never a giant.';
  var ab = ov.ablation.slice().sort(function (a, b) { return b.blindDelta - a.blindDelta; });
  $('ablationTable').innerHTML =
    '<tr><th>Term dropped</th><th>Blind AUC</th><th>Blind Δ</th><th>WF 2025 AUC</th><th>WF Δ</th></tr>' +
    ab.map(function (a) {
      return '<tr><td>' + esc(a.term) + '</td><td>' + a.blindAuc.toFixed(3) + '</td><td>' + (a.blindDelta >= 0 ? '+' : '') + a.blindDelta.toFixed(3) + '</td><td>' + a.wfAuc.toFixed(3) + '</td><td>' + (a.wfDelta >= 0 ? '+' : '') + a.wfDelta.toFixed(3) + '</td></tr>';
    }).join('') +
    '<tr><td><i>full model</i></td><td>' + ov.blindFolds[0].auc.toFixed(3) + ' (fold 0)</td><td>—</td><td>' + (ov.wfBlocks[1] ? ov.wfBlocks[1].auc.toFixed(3) : '—') + '</td><td>—</td></tr>';
  $('asOf').textContent = R.asOf;

  // ---- category filter
  var cats = [];
  board.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); });
  cats.sort();
  $('cat').innerHTML = '<option value="">All categories</option>' + cats.map(function (c) {
    return '<option>' + esc(c) + '</option>';
  }).join('');

  // ---- board
  var selected = null;
  function filtered() {
    var q = $('q').value.trim().toLowerCase();
    var cat = $('cat').value;
    var ver = $('verdict').value;
    var wOnly = $('watchOnly').checked;
    var fOnly = $('farmOnly').checked;
    var rows = board.filter(function (r) {
      if (q && r.name.toLowerCase().indexOf(q) < 0 && r.slug.indexOf(q) < 0) return false;
      if (cat && r.category !== cat) return false;
      if (ver && r.farm_verdict !== ver) return false;
      if (wOnly && !r.watchlist) return false;
      if (fOnly && r.farm_verdict === 'SKIP') return false;
      return true;
    });
    var sort = $('sort').value;
    var key = { implied: 'implied_value_usd', odds: 'odds', expected: 'expected_value_usd', net: 'farm_net_per_hour_usd', tvl: 'tvl_usd' }[sort];
    rows.sort(function (a, b) { return b[key] - a[key]; });
    return rows;
  }
  function renderBoard() {
    var rows = filtered();
    $('boardCount').textContent = '(' + rows.length + ' of ' + board.length + ' shown)';
    $('boardBody').innerHTML = rows.map(function (r) {
      return '<tr data-slug="' + esc(r.slug) + '"' + (selected === r.slug ? ' class="selected"' : '') + '>' +
        '<td>' + r.rank + '</td>' +
        '<td><span class="name">' + esc(r.name) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + '<span class="slug">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category) + '</td>' +
        '<td>' + money(r.tvl_usd) + '</td>' +
        '<td><b>' + money(r.implied_value_usd) + '</b></td>' +
        '<td>' + moneyShort(r.implied_p25_usd) + '–' + moneyShort(r.implied_p75_usd) + '</td>' +
        '<td>' + pct(r.odds) + '</td>' +
        '<td>' + money(r.expected_value_usd) + '</td>' +
        '<td><span class="verdict ' + r.farm_verdict + '">' + r.farm_verdict + '</span></td>' +
        '<td>$' + r.farm_net_per_hour_usd.toFixed(2) + '</td></tr>';
    }).join('');
    $('boardNote').textContent = 'Implied value is the board&rsquo;s rank. Odds are the fitted chance the protocol records a token one day; expected value is implied × odds. P25–P75 is the 400-resample bootstrap band on the category multiple. Net/h is the farm verdict&rsquo;s costing.';
  }
  function showDetail(slug) {
    var r = board.filter(function (x) { return x.slug === slug; })[0];
    if (!r) return;
    selected = slug;
    renderBoard();
    var peers = r.peers.length ? r.peers.map(function (p) {
      return '<div class="peer"><span>' + esc(p.name) + ' <span class="slug">' + esc(p.slug) + '</span></span><span>mcap ' + money(p.mcap_usd) + ' · TVL ' + money(p.tvl_usd) + ' · ' + p.ratio.toFixed(2) + 'x</span></div>';
    }).join('') : '<p class="note">No token comp in this category — the multiple is the shrunk global median.</p>';
    $('detail').innerHTML =
      '<h3>#' + r.rank + ' ' + esc(r.name) + ' <span class="slug">' + esc(r.slug) + '</span>' + (r.watchlist ? '<span class="badge watch">watchlist</span>' : '') + '</h3>' +
      '<div class="detail-grid">' +
      '<div class="detail-card"><h3>Value model</h3><dl>' +
      '<dt>TVL</dt><dd>' + money(r.tvl_usd) + '</dd>' +
      '<dt>Category multiple</dt><dd>' + r.multiple.toFixed(3) + 'x (' + esc(r.category) + ')</dd>' +
      '<dt>Implied value</dt><dd><b>' + money(r.implied_value_usd) + '</b></dd>' +
      '<dt>P25–P75</dt><dd>' + money(r.implied_p25_usd) + ' – ' + money(r.implied_p75_usd) + '</dd>' +
      '<dt>Token odds</dt><dd>' + pct(r.odds) + '</dd>' +
      '<dt>Expected value</dt><dd>' + money(r.expected_value_usd) + '</dd>' +
      '<dt>7-day change</dt><dd>' + (r.change_7d === null ? 'not reported' : (r.change_7d > 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + '</dd>' +
      '<dt>Chains</dt><dd>' + esc(r.chains.join(', ')) + '</dd>' +
      '<dt>Listed</dt><dd>' + (r.listed_at || 'not reported') + '</dd></dl></div>' +
      '<div class="detail-card"><h3>Nearest token comps (same category)</h3>' + peers +
      '<p class="note">The multiple is the median of these comps&rsquo; mcap/TVL ratios, winsorised and shrunk toward the global ' + R.globalMedian.toFixed(3) + 'x.</p></div>' +
      '<div class="detail-card"><h3>Farm plan — ' + r.farm_verdict + ' ($' + r.farm_net_per_hour_usd.toFixed(2) + '/h)</h3>' +
      '<p class="note">Capital $' + r.farm_capital_usd + ' · hold ' + r.farm_hold_days + ' days · cost $' + r.farm_cost_usd.toFixed(2) + ' · active ' + r.farm_active_hours.toFixed(2) + 'h.</p>' +
      '<ol>' + r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
      '</div>';
    $('detailPanel').scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  $('boardBody').addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-slug]');
    if (tr) showDetail(tr.getAttribute('data-slug'));
  });
  ['q', 'cat', 'verdict', 'watchOnly', 'farmOnly', 'sort'].forEach(function (id) {
    $(id).addEventListener('input', renderBoard);
    $(id).addEventListener('change', renderBoard);
  });
  renderBoard();

  // Deep links (used by the screenshot run): #p=<slug> opens a detail view,
  // #wl=1 shows the watchlist only, #farm=1 shows FARM / THIN only.
  var hash = (location.hash || '').replace(/^#/, '');
  var params = {};
  hash.split('&').forEach(function (kv) {
    var parts = kv.split('=');
    if (parts[0]) params[parts[0]] = decodeURIComponent(parts[1] || '');
  });
  if (params.wl === '1') { $('watchOnly').checked = true; renderBoard(); }
  if (params.farm === '1') { $('farmOnly').checked = true; renderBoard(); }
  if (params.p) showDetail(params.p);
})();
