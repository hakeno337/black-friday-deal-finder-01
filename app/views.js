// DealHunt's pages, built from the deal data in data.js. The verdict is the site's own signal, computed from
// numbers on the board: how deep the cut is against the usual price, and whether another store on the board
// sells the same product for less. Nothing here loads over the network; the only links out are the deals' own
// store links, which a shopper follows to check the live price.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saving = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

// The verdict bands. A Black Friday price is only a real deal when the cut is deep; plenty of "sale" prices
// sit at 10-20% off all year. The board says so instead of dressing them up.
export function verdict(d, deals) {
  const pct = percentOff(d);
  const rivals = deals.filter((x) => x.product === d.product && x.id !== d.id);
  const cheaper = rivals.filter((x) => x.price < d.price).sort((a, b) => a.price - b.price)[0];
  let band;
  let label;
  if (pct >= 50) { band = 'real'; label = 'Real deal'; }
  else if (pct >= 35) { band = 'good'; label = 'Good deal'; }
  else if (pct >= 20) { band = 'fair'; label = 'Fair price'; }
  else { band = 'weak'; label = 'Barely a deal'; }
  return { band, label, pct, cheaper, rivals };
}

// A 0-99 score so the board can sort by "best deal" instead of biggest percentage alone: the cut counts most,
// the cash saved counts too, and being beaten by another store on the board costs points.
export function dealScore(d, deals) {
  const v = verdict(d, deals);
  let score = v.pct * 1.15 + Math.min(25, saving(d) / 16);
  if (v.cheaper) score -= 12;
  if (v.rivals.length && !v.cheaper) score += 4;
  return Math.max(3, Math.min(99, Math.round(score)));
}

const chip = (d, deals) => {
  const v = verdict(d, deals);
  return `<span class="chip chip-${v.band}">${v.label}</span>`;
};

export function card(d, deals) {
  const v = verdict(d, deals);
  const beaten = v.cheaper
    ? `<p class="beaten">Cheaper at ${escape(v.cheaper.store)}: ${usd(v.cheaper.price)}</p>`
    : v.rivals.length
      ? '<p class="lowest">Lowest price on the board for this product</p>'
      : '';
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="score" title="Deal score">${dealScore(d, deals)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${v.pct}% off</span></p>
  <p class="save">You save ${usd(saving(d))}</p>
  ${chip(d, deals)}
  ${beaten}
  <p class="checked">Checked ${day(d.checked)}</p>
</article>`;
}

export function cards(deals, shown) {
  if (shown.length === 0) return '<p class="none">No deal matches those filters. Loosen one and try again.</p>';
  return `<div class="grid">${shown.map((d) => card(d, deals)).join('')}</div>`;
}

export function stats(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const best = Math.max(...deals.map(percentOff));
  const total = deals.reduce((sum, d) => sum + saving(d), 0);
  const real = deals.filter((d) => verdict(d, deals).band === 'real').length;
  return `<section class="stats">
  <div><strong>${deals.length}</strong><span>deals checked</span></div>
  <div><strong>${stores}</strong><span>stores compared</span></div>
  <div><strong>${best}%</strong><span>deepest cut</span></div>
  <div><strong>${real}</strong><span>rated Real deal</span></div>
  <div><strong>${usd(Math.round(total))}</strong><span>saved across the board</span></div>
</section>`;
}

export function toolbar(deals, state) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const opt = (value, current) => (value === current ? ' selected' : '');
  return `<form class="toolbar" id="filters">
  <label class="search">Search <input type="search" id="f-q" placeholder="headphones, TV, LEGO..." value="${escape(state.q)}"></label>
  <label>Category <select id="f-cat"><option value="">All categories</option>${cats.map((c) => `<option${opt(c, state.cat)}>${escape(c)}</option>`).join('')}</select></label>
  <label>Store <select id="f-store"><option value="">All stores</option>${stores.map((s) => `<option${opt(s, state.store)}>${escape(s)}</option>`).join('')}</select></label>
  <label>Discount <select id="f-min">
    <option value="0"${opt('0', state.min)}>Any discount</option>
    <option value="30"${opt('30', state.min)}>30% off or more</option>
    <option value="40"${opt('40', state.min)}>40% off or more</option>
    <option value="50"${opt('50', state.min)}>50% off or more</option>
  </select></label>
  <label>Sort <select id="f-sort">
    <option value="score"${opt('score', state.sort)}>Best deal first</option>
    <option value="pct"${opt('pct', state.sort)}>Biggest % off</option>
    <option value="save"${opt('save', state.sort)}>Biggest $ saving</option>
    <option value="low"${opt('low', state.sort)}>Lowest price</option>
    <option value="high"${opt('high', state.sort)}>Highest price</option>
  </select></label>
</form>`;
}

export function home(deals, state, shown) {
  return `<section class="hero">
  <p class="kicker">Black Friday · Friday 27 November 2026</p>
  <h1>Every deal on this board was found and price-checked today.</h1>
  <p class="lede">Real Black Friday and Cyber Monday offers from Amazon, Walmart, Best Buy and Target, each with
  its store link, the sale price, the usual price and the time the price was checked — plus a verdict that
  says whether the deal is really a deal, and a flag when another store sells the same product for less.</p>
</section>
${stats(deals)}
${toolbar(deals, state)}
<p class="count" id="count"></p>
<div id="results">${cards(deals, shown)}</div>
<section class="how">
  <h2>How the verdict works</h2>
  <p><span class="chip chip-real">Real deal</span> a cut of 50% or more against the usual price.
  <span class="chip chip-good">Good deal</span> 35–49% off. <span class="chip chip-fair">Fair price</span>
  20–34% off — a normal sale price, not a doorbuster. <span class="chip chip-weak">Barely a deal</span>
  under 20% off. When the same product sits on the board at two stores, the dearer one is flagged with the
  cheaper store and price, and its deal score drops. Prices were read at the check time on each card; follow
  the store link to confirm before you buy, because Black Friday prices move.</p>
</section>`;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) =>
    (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
    (state.cat === '' || d.category === state.cat) &&
    (state.store === '' || d.store === state.store) &&
    percentOff(d) >= Number(state.min));
  const by = {
    score: (a, b) => dealScore(b, deals) - dealScore(a, deals),
    pct: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => saving(b) - saving(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  return shown.sort(by[state.sort] || by.score);
}

export function dealPage(d, deals) {
  const v = verdict(d, deals);
  const score = dealScore(d, deals);
  const others = v.rivals
    .slice()
    .sort((a, b) => a.price - b.price)
    .map((x) => `<tr${x.price < d.price ? ' class="cheaper"' : ''}><td>${escape(x.store)}</td><td>${usd(x.price)}</td><td><s>${usd(x.was)}</s></td><td>${percentOff(x)}% off</td><td><a href="#/deal/${encodeURIComponent(x.id)}">See it</a></td></tr>`)
    .join('');
  const compare = v.rivals.length
    ? `<h2>The same product at other stores</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr></thead>
<tbody><tr class="here"><td>${escape(d.store)} (this page)</td><td>${usd(d.price)}</td><td><s>${usd(d.was)}</s></td><td>${v.pct}% off</td><td></td></tr>${others}</tbody></table>`
    : '';
  const why = v.cheaper
    ? `The cut is ${v.pct}% against the usual price, but ${escape(v.cheaper.store)} sells the same product for ${usd(v.cheaper.price)} — ${usd(Math.round((d.price - v.cheaper.price) * 100) / 100)} less. Buy it there instead.`
    : v.band === 'real'
      ? `A cut of ${v.pct}% — ${usd(saving(d))} off the usual price — is deeper than most of this sale's offers, and no store on this board beats the price.`
      : v.band === 'good'
        ? `At ${v.pct}% off (${usd(saving(d))} saved) this is a genuine sale price, well below what the product usually sells for.`
        : v.band === 'fair'
          ? `At ${v.pct}% off this is a normal sale price: fine if you need it now, but this size of cut shows up outside Black Friday too.`
          : `Only ${v.pct}% off. Black Friday framing, ordinary price: worth waiting for a deeper cut or a different model.`;
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="kicker">${escape(d.store)} · ${escape(d.category)}</p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${v.pct}% off</span></p>
  <p class="save">You save ${usd(saving(d))} · Deal score <strong>${score}/99</strong></p>
  <p>${chip(d, deals)}</p>
  <section class="why"><h2>Is it really a deal?</h2><p>${why}</p><p class="note">${escape(d.note)}</p></section>
  ${compare}
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener">Check the live price at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">The price above is the one read at the check time. Store prices change through the weekend;
  the store page is the final word.</p>
</article>`;
}

export function comparePage(deals) {
  const groups = new Map();
  for (const d of deals) {
    if (!groups.has(d.product)) groups.set(d.product, []);
    groups.get(d.product).push(d);
  }
  const multi = [...groups.values()].filter((g) => g.length > 1);
  const blocks = multi.map((g) => {
    const sorted = g.slice().sort((a, b) => a.price - b.price);
    const best = sorted[0];
    const rows = sorted.map((d, i) => `<tr${i === 0 ? ' class="cheaper"' : ''}><td>${escape(d.store)}${i === 0 ? ' — cheapest' : ''}</td><td>${usd(d.price)}</td><td><s>${usd(d.was)}</s></td><td>${percentOff(d)}% off</td><td>${chip(d, deals)}</td><td><a href="#/deal/${encodeURIComponent(d.id)}">See it</a></td></tr>`).join('');
    return `<section class="cmp"><h2>${escape(best.title)}</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Verdict</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }).join('');
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>Same product, several stores</h1>
<p class="lede">Five products on this board are sold by more than one store this weekend. Lined up side by side,
the cheapest is rarely the one with the loudest banner: Walmart's Beats Studio Pro undercuts Amazon by $50,
and Best Buy's MacBook Air beats Amazon by $50 too.</p>
${blocks}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
