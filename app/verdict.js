// DealVerdict's verdict engine: one honest signal per deal, computed from the
// deal's own numbers and the evidence flag in data.js — never from a mood.
//
// The ladder, in order:
//   NEW LOW      the source called it a record or new low, or its first cut ever
//   STRONG DEAL  50% or more off list (or 40%+ with $200+ saved)
//   GOOD DEAL    30% or more off list
//   FAIR DEAL    20% or more off list
//   ROUTINE SALE anything smaller — a real cut, but not a reason to rush
//
// A verdict is only as honest as its "was" price, so the evidence line under
// each chip says where the saving really comes from, and the deal's note in
// data.js says when a list price is a launch price rather than a street price.

export const VERDICTS = {
  newLow: { key: 'new-low', label: 'NEW LOW', rank: 0 },
  strong: { key: 'strong', label: 'STRONG DEAL', rank: 1 },
  good: { key: 'good', label: 'GOOD DEAL', rank: 2 },
  fair: { key: 'fair', label: 'FAIR DEAL', rank: 3 },
  routine: { key: 'routine', label: 'ROUTINE SALE', rank: 4 },
};

export function discountPct(d) {
  if (!d.was || d.was <= 0 || d.price >= d.was) return 0;
  return Math.round((1 - d.price / d.was) * 100);
}

export function savedUsd(d) {
  return Math.max(0, +(d.was - d.price).toFixed(2));
}

export function verdictFor(d) {
  const pct = discountPct(d);
  const saved = savedUsd(d);
  if (d.low) return VERDICTS.newLow;
  if (pct >= 50 || (pct >= 40 && saved >= 200)) return VERDICTS.strong;
  if (pct >= 30) return VERDICTS.good;
  if (pct >= 20) return VERDICTS.fair;
  return VERDICTS.routine;
}

/** One-line evidence for a deal card: discount, dollars saved, verdict. */
export function evidenceLine(d) {
  const pct = discountPct(d);
  const saved = savedUsd(d);
  return `${pct}% off list · saves $${saved.toLocaleString('en-US')}`;
}

export function usd(n) {
  const v = Number(n);
  const text = v % 1 === 0 ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `$${text}`;
}

export function money(d) {
  return usd(d.price) + (d.per ? d.per : '');
}

export function wasMoney(d) {
  return usd(d.was) + (d.per ? d.per : '');
}

/** "27 Nov 2026, 12:05 UTC" — short, readable, and the same for every deal. */
export function checkedLabel(iso) {
  const t = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = String(t.getUTCDate()).padStart(2, '0');
  const hh = String(t.getUTCHours()).padStart(2, '0');
  const mm = String(t.getUTCMinutes()).padStart(2, '0');
  return `${dd} ${months[t.getUTCMonth()]} ${t.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

/** Board totals for the header strip: deals, stores, average discount, new lows, total saved. */
export function boardStats(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const newLows = deals.filter((d) => verdictFor(d) === VERDICTS.newLow).length;
  const avgPct = Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / Math.max(1, deals.length));
  const totalSaved = deals.reduce((s, d) => s + savedUsd(d), 0);
  return { count: deals.length, stores, newLows, avgPct, totalSaved };
}

/** Sort keys the toolbar offers, best-first for a shopper in a hurry. */
export const SORTS = {
  verdict: { label: 'Best verdict first', compare: (a, b) => verdictFor(a).rank - verdictFor(b).rank || discountPct(b) - discountPct(a) },
  discount: { label: 'Biggest % off', compare: (a, b) => discountPct(b) - discountPct(a) },
  saved: { label: 'Biggest $ saving', compare: (a, b) => savedUsd(b) - savedUsd(a) },
  priceAsc: { label: 'Lowest price', compare: (a, b) => a.price - b.price },
  priceDesc: { label: 'Highest price', compare: (a, b) => b.price - a.price },
};
