// DealVerdict's app: hash routing, live search and filters, sorting.
// Routes:
//   #/            the board, with search + filters by category, store, discount
//   #/lows        new lows only, biggest discount first
//   #/deal/<id>   one deal, with its verdict, evidence and cross-store prices
// Everything runs from the files in app/ — no network request after first load.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { dealPage, listPage, lowsPage, missingPage, rowsHtml, boardToolbar } from './views.js';
import { SORTS, boardStats, discountPct, verdictFor } from './verdict.js';

const app = document.getElementById('app');

const state = {
  query: '',
  category: 'All categories',
  store: 'All stores',
  minDiscount: '0',
  sort: 'verdict',
  lowsOnly: false,
};

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();
const stats = boardStats(deals);

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.lowsOnly && verdictFor(d).key !== 'new-low') return false;
    if (state.category !== 'All categories' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (discountPct(d) < Number(state.minDiscount)) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  shown = [...shown].sort(SORTS[state.sort].compare);
  return shown;
}

function renderBoard() {
  const shown = applyFilters();
  app.innerHTML = listPage({
    shown: shown.length,
    total: deals.length,
    stats,
    toolbar: boardToolbar(state, categories, stores),
  });
  const grid = app.querySelector('#grid');
  grid.innerHTML = rowsHtml(shown);
  const count = app.querySelector('#count');
  const refresh = () => {
    const next = applyFilters();
    grid.innerHTML = rowsHtml(next);
    count.innerHTML = `Showing <strong>${next.length}</strong> of ${deals.length} deals`;
  };
  app.querySelector('#q').addEventListener('input', (e) => {
    state.query = e.target.value;
    refresh();
  });
  app.querySelector('#f-category').addEventListener('change', (e) => {
    state.category = e.target.value;
    refresh();
  });
  app.querySelector('#f-store').addEventListener('change', (e) => {
    state.store = e.target.value;
    refresh();
  });
  app.querySelector('#f-discount').addEventListener('change', (e) => {
    state.minDiscount = e.target.value;
    refresh();
  });
  app.querySelector('#f-sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    refresh();
  });
  app.querySelector('#f-lows').addEventListener('change', (e) => {
    state.lowsOnly = e.target.checked;
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Deal not found'} | DealVerdict`;
    app.innerHTML = found ? dealPage(found) : missingPage(decodeURIComponent(dealMatch[1]));
  } else if (hash === '#/lows' || hash.startsWith('#/lows?')) {
    const lows = deals.filter((d) => verdictFor(d).key === 'new-low').sort(SORTS.discount.compare);
    document.title = 'New lows only | DealVerdict';
    app.innerHTML = lowsPage(lows, deals.length);
  } else {
    document.title = 'DealVerdict — Black Friday deals, checked today';
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
