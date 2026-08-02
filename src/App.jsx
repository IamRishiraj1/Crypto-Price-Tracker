import { useState } from 'react';
import useBinanceTicker from './hooks/useBinanceTicker';
import useFxRates from './hooks/useFxRates';
import CoinRow from './components/CoinRow';
import CurrencyConverter from './components/CurrencyConverter';
import './App.css';

// The tracked watchlist. Any valid Binance USDT pair works here —
// add/remove symbols freely.
const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT', 'DOGEUSDT'];

export default function App() {
  const { prices, connected } = useBinanceTicker(SYMBOLS);
  const fxRates = useFxRates();
  const [selected, setSelected] = useState(SYMBOLS[0]);

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">
          <span className="app__pulse-dot" data-live={connected} />
          <h1>Pulse</h1>
        </div>
        <span className="app__status">
          {connected ? 'Live — Binance WebSocket' : 'Connecting…'}
        </span>
      </header>

      <main className="app__main">
        <section className="watchlist">
          <div className="watchlist__head">
            <span>Asset</span>
            <span>Price</span>
            <span>24h</span>
            <span>Trend</span>
          </div>
          {SYMBOLS.map((symbol) => (
            <CoinRow
              key={symbol}
              symbol={symbol}
              ticker={prices[symbol.toLowerCase()]}
              selected={selected === symbol}
              onSelect={setSelected}
            />
          ))}
        </section>

        <aside className="sidebar">
          <CurrencyConverter
            coins={SYMBOLS.map((s) => ({ symbol: s }))}
            prices={prices}
            fxRates={fxRates}
          />
        </aside>
      </main>

      <footer className="app__footer">
        Market data via Binance public WebSocket API. Not financial advice.
      </footer>
    </div>
  );
}
