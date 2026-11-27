// DealHunt: a Black Friday deal finder. Every deal and a page for each, plus a compare page for the products
// several stores sell, on hash routes. The deals are in data.js, so the site needs no network to show them;
// each deal links out to its store.
//
//   #/            the board, with search, filters and sorting
//   #/deal/<id>   one deal, its verdict and its cross-store table
//   #/compare     the same product at several stores, side by side
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows
// when to capture.

import { deals } from './data.js';
import { applyFilters, cards, comparePage, dealPage, home, missing } from './views.js';

const app = document.getElementById('app');
const state = { q: '', cat: '', store: '', min: '0', sort: 'score' };

function wireFilters() {
  const form = document.getElementById('filters');
  if (!form) return;
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const update = () => {
    const shown = applyFilters(deals, state);
    results.innerHTML = cards(deals, shown);
    count.textContent = `${shown.length} of ${deals.length} deals shown`;
  };
  const bind = (id, key) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => { state[key] = el.value; update(); });
    el.addEventListener('change', () => { state[key] = el.value; update(); });
  };
  bind('f-q', 'q');
  bind('f-cat', 'cat');
  bind('f-store', 'store');
  bind('f-min', 'min');
  bind('f-sort', 'sort');
  update();
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHunt`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else if (location.hash.startsWith('#/compare')) {
    document.title = 'Compare stores | DealHunt';
    app.innerHTML = comparePage(deals);
  } else {
    document.title = 'DealHunt — Black Friday deals, checked';
    app.innerHTML = home(deals, state, applyFilters(deals, state));
    wireFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
window.addEventListener('keydown', (event) => {
  if (event.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
    const search = document.getElementById('f-q');
    if (search) { event.preventDefault(); search.focus(); }
  }
});
render();
