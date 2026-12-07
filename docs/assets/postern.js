async function loadMock() {
  const r = await fetch('assets/mock.json');
  return r.json();
}

async function renderMarkets() {
  const tbody = document.querySelector('#markets-table tbody');
  if (!tbody) return;
  const data = await loadMock();
  tbody.innerHTML = data.markets.map(m => `
    <tr>
      <td>${m.symbol}</td>
      <td class="mono">${m.price}</td>
      <td class="mono ${m.change24h >= 0 ? 'up' : 'down'}">${m.change24h >= 0 ? '+' : ''}${m.change24h.toFixed(2)}%</td>
      <td class="mono">${m.volume24h}</td>
      <td>${m.pq ? `<span class="badge badge--pq">PQ · ${m.chain}</span>` : `<span class="badge badge--ok">USDC</span>`}</td>
      <td><a href="trade.html?sym=${m.symbol}" class="btn btn--primary" style="padding:6px 12px;font-size:12px">Trade</a></td>
    </tr>`).join('');
}

async function renderOrderBook() {
  const asksEl = document.querySelector('#ob-asks');
  const bidsEl = document.querySelector('#ob-bids');
  const spreadEl = document.querySelector('#ob-spread');
  const priceEl = document.querySelector('#top-price');
  if (!asksEl) return;
  const data = await loadMock();
  const book = data.orderbook;
  const row = (o, side) => `<div class="orderbook__row orderbook__row--${side}"><span>${o.price}</span><span>${o.qty}</span><span>${o.total}</span></div>`;
  asksEl.innerHTML = book.asks.slice(0, 8).reverse().map(o => row(o, 'ask')).join('');
  bidsEl.innerHTML = book.bids.slice(0, 8).map(o => row(o, 'bid')).join('');
  const bestAsk = parseFloat(book.asks[0].price);
  const bestBid = parseFloat(book.bids[0].price);
  spreadEl.textContent = `Spread ${(bestAsk - bestBid).toFixed(4)}`;
  if (priceEl) priceEl.textContent = book.bids[0].price;
}

async function renderTrades() {
  const el = document.querySelector('#ob-trades');
  if (!el) return;
  const data = await loadMock();
  el.innerHTML = data.trades.map(t => `
    <div class="orderbook__row">
      <span class="${t.side === 'buy' ? 'up' : 'down'}">${t.price}</span>
      <span>${t.qty}</span>
      <span class="dim">${t.time}</span>
    </div>`).join('');
}

async function renderReserves() {
  const rootEl = document.getElementById('reserves-root');
  if (!rootEl) return;
  const data = await loadMock();
  rootEl.textContent = data.reserves.merkleRoot;
  document.getElementById('reserves-total').textContent = data.reserves.totalUsdc;
  document.getElementById('reserves-users').textContent = data.reserves.users.toLocaleString();
  document.getElementById('reserves-updated').textContent = new Date(data.reserves.lastUpdated).toLocaleString();
}

function wireBuySell() {
  const buy = document.getElementById('btn-buy');
  const sell = document.getElementById('btn-sell');
  if (!buy || !sell) return;
  buy.addEventListener('click', () => { buy.classList.add('active'); sell.classList.remove('active'); });
  sell.addEventListener('click', () => { sell.classList.add('active'); buy.classList.remove('active'); });
}

document.addEventListener('DOMContentLoaded', () => {
  renderMarkets();
  renderOrderBook();
  renderTrades();
  renderReserves();
  wireBuySell();
});