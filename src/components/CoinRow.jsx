import { useEffect, useRef, useState } from 'react';
import Sparkline from './Sparkline';
import useBinanceKlines from '../hooks/useBinanceKlines';

/**
 * CoinRow
 * One row in the tracker: label, live price (flashes briefly on
 * change), 24h % change badge, and a live sparkline.
 */
export default function CoinRow({ symbol, ticker, selected, onSelect }) {
  const label = symbol.replace('USDT', '');
  const history = useBinanceKlines(symbol);
  const [flash, setFlash] = useState(null); // 'up' | 'down' | null
  const prevPrice = useRef(null);

  // Briefly flash green/red when a new price tick arrives — a classic
  // trading-terminal cue that something just moved, not just a static number.
  useEffect(() => {
    if (ticker?.price == null) return;
    if (prevPrice.current != null && ticker.price !== prevPrice.current) {
      setFlash(ticker.price > prevPrice.current ? 'up' : 'down');
      const t = setTimeout(() => setFlash(null), 400);
      prevPrice.current = ticker.price;
      return () => clearTimeout(t);
    }
    prevPrice.current = ticker.price;
  }, [ticker?.price]);

  const positive = (ticker?.changePercent ?? 0) >= 0;

  return (
    <button
      className={`coin-row ${selected ? 'coin-row--selected' : ''}`}
      onClick={() => onSelect(symbol)}
    >
      <div className="coin-row__label">
        <span className="coin-row__symbol">{label}</span>
        <span className="coin-row__pair">/USDT</span>
      </div>

      <div className={`coin-row__price flash-${flash ?? 'none'}`}>
        {ticker ? `$${ticker.price.toLocaleString(undefined, { maximumFractionDigits: 4 })}` : '…'}
      </div>

      <div className={`coin-row__change ${positive ? 'is-positive' : 'is-negative'}`}>
        {ticker ? `${positive ? '+' : ''}${ticker.changePercent.toFixed(2)}%` : '—'}
      </div>

      <div className="coin-row__spark">
        <Sparkline data={history} positive={positive} />
      </div>
    </button>
  );
}
