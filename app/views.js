// DealVerdict's pages: the board, one deal, the new-lows board, and the method
// note. Every value from data.js is escaped before it reaches the page.
// Cards carry everything the brief asks a shopper to see at a glance: product,
// store, sale price, usual price, discount, verdict, and when the price was
// checked — plus a link out to the store and a link into the deal's own page.

import { checkedLabel, discountPct, evidenceLine, money, savedUsd, verdictFor, wasMoney } from './verdict.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const pctBadge = (d) => `<span class="off">−${discountPct(d)}%</span>`;

function verdictChip(d) {
  const v = verdictFor(d);
  return `<span class="verdict verdict-${v.key}">${v.label}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <p class="eyebrow"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price-row"><span class="price">${money(d)}</span> <s class="was">${wasMoney(d)}</s> ${pctBadge(d)}</p>
  <p class="verdict-row">${verdictChip(d)} <span class="evidence">${evidenceLine(d)}</span></p>
  <p class="checked">Checked ${checkedLabel(d.checked)}</p>
  <p class="card-links"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a> <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

function statsStrip(stats) {
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${stats.count}</strong><span>deals checked</span></div>
  <div><strong>${stats.stores}</strong><span>stores</span></div>
  <div><strong>${stats.newLows}</strong><span>new lows</span></div>
  <div><strong>${stats.avgPct}%</strong><span>average discount</span></div>
  <div><strong>$${Math.round(stats.totalSaved).toLocaleString('en-US')}</strong><span>total saving</span></div>
</section>`;
}

export function boardToolbar(state, categories, stores) {
  const catOptions = ['All categories', ...categories]
    .map((c) => `<option${state.category === c ? ' selected' : ''}>${escape(c)}</option>`)
    .join('');
  const storeOptions = ['All stores', ...stores]
    .map((s) => `<option${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  const discOptions = [
    ['0', 'Any discount'],
    ['20', '20% off or more'],
    ['30', '30% off or more'],
    ['40', '40% off or more'],
    ['50', '50% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.minDiscount === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `<section class="toolbar" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" placeholder="Product, store or category…" value="${escape(state.query)}"></label>
  <label>Category <select id="f-category">${catOptions}</select></label>
  <label>Store <select id="f-store">${storeOptions}</select></label>
  <label>Discount <select id="f-discount">${discOptions}</select></label>
  <label>Sort <select id="f-sort">
    <option value="verdict"${state.sort === 'verdict' ? ' selected' : ''}>Best verdict first</option>
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest % off</option>
    <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Biggest $ saving</option>
    <option value="priceAsc"${state.sort === 'priceAsc' ? ' selected' : ''}>Lowest price</option>
    <option value="priceDesc"${state.sort === 'priceDesc' ? ' selected' : ''}>Highest price</option>
  </select></label>
  <label class="check"><input id="f-lows" type="checkbox"${state.lowsOnly ? ' checked' : ''}> New lows only</label>
</section>`;
}

export function listPage({ shown, total, stats, toolbar }) {
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read at the store or in a deals source that names the store, on Friday 27 November 2026. The verdict chip on each deal says whether it is really a deal — a new low, a strong cut, or a routine sale — and the note on its page says why.</p>
${statsStrip(stats)}
${toolbar}
<p class="count" id="count">Showing <strong>${shown}</strong> of ${total} deals</p>
<section class="grid" id="grid">${shown === 0 ? '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>' : ''}</section>
<section class="method">
<h2>How the verdicts work</h2>
<p><strong>NEW LOW</strong> — a source called it a record low, or it is the first cut ever. <strong>STRONG DEAL</strong> — 50% or more off list (or 40%+ with $200 saved). <strong>GOOD DEAL</strong> — 30% or more off. <strong>FAIR DEAL</strong> — 20% or more off. <strong>ROUTINE SALE</strong> — a real cut, but a small one. A verdict is only as honest as its “was” price: where a list price is a launch price rather than a street price, the deal’s note says so. Prices change fast on Black Friday — the check time on each deal is when its price was last read.</p>
<p class="fineprint">DealVerdict is an independent board built 27 November 2026. Prices are in US dollars and were correct when checked; confirm the price at the store before you buy. Store names and product names belong to their owners.</p>
</section>`;
}

export function rowsHtml(shown) {
  if (shown.length === 0) return '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>';
  return shown.map(dealCard).join('');
}

/** The new-lows board: only record-low deals, biggest discount first. */
export function lowsPage(shown, total) {
  return `<p class="crumb"><a href="#/">&larr; All deals</a></p>
<h1>New lows only</h1>
<p class="lede">The ${shown.length} deals on the board that a source called a record low, or the first cut ever — the ones worth buying first, before they sell out.</p>
<p class="count">Showing <strong>${shown.length}</strong> of ${total} deals</p>
<section class="grid">${rowsHtml(shown)}</section>`;
}

function priceBar(d) {
  const pct = discountPct(d);
  return `<div class="pricebar" role="img" aria-label="Sale price is ${pct}% below the usual price">
  <div class="pricebar-now" style="width:${Math.max(4, 100 - pct)}%"></div>
  <div class="pricebar-was" style="width:${pct}%"></div>
</div>
<p class="pricebar-key"><span><i class="swatch now"></i>Sale ${money(d)}</span><span><i class="swatch was"></i>Usual ${wasMoney(d)}</span><span class="saving">You save ${money({ price: savedUsd(d), per: d.per })} (${pct}%)</span></p>`;
}

export function dealPage(d) {
  const alsoRows =
    d.also && d.also.length > 0
      ? `<h2>Same product elsewhere</h2>
<table class="compare">
<thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead>
<tbody>
<tr class="here"><td>${escape(d.store)} (this deal)</td><td>${money(d)}</td><td>—</td></tr>
${d.also
  .map((a) => {
    const diff = +(a.price - d.price).toFixed(2);
    const vs = diff === 0 ? 'Same price' : diff < 0 ? `$${Math.abs(diff).toFixed(2)} cheaper` : `$${diff.toFixed(2)} dearer`;
    return `<tr><td>${escape(a.store)}</td><td>$${a.price.toLocaleString('en-US')}</td><td>${vs}</td></tr>`;
  })
  .join('')}
</tbody></table>
<p class="fineprint">Other-store prices come from the same roundup as this deal and were checked the same day.</p>`
      : `<h2>Same product elsewhere</h2><p>No other store in this roundup lists this product at a Black Friday price — this is the only price we found.</p>`;
  return `<p class="crumb"><a href="#/">&larr; All deals</a> · <a href="#/lows">New lows</a></p>
<p class="eyebrow"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
<h1>${escape(d.title)}</h1>
<p class="verdict-row big">${verdictChip(d)} <span class="evidence">${evidenceLine(d)}</span></p>
<p class="price-row big"><span class="price">${money(d)}</span> <s class="was">${wasMoney(d)}</s> ${pctBadge(d)}</p>
${priceBar(d)}
<p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
<h2>Why this verdict</h2>
<p>${escape(d.note)}</p>
${d.code ? `<p><strong>Code:</strong> ${escape(d.code)}</p>` : ''}
<h2>Checked</h2>
<dl class="facts">
<dt>Store</dt><dd>${escape(d.store)}</dd>
<dt>Sale price</dt><dd>${money(d)}</dd>
<dt>Usual price</dt><dd>${wasMoney(d)}</dd>
<dt>Checked</dt><dd>${checkedLabel(d.checked)}</dd>
<dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
${alsoRows}`;
}

export function missingPage(id) {
  return `<h1>Deal not found</h1>
<p>There is no deal at “${escape(id)}”. <a href="#/">See all deals</a> or <a href="#/lows">see the new lows</a>.</p>`;
}
