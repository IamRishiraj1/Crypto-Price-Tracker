import { useEffect, useRef, useState } from 'react';

const REST_BASE = 'https://api.binance.com/api/v3/klines';
const MAX_POINTS = 60; // keep the sparkline to a rolling window

/**
 * useBinanceKlines
 * ------------------------------------------------------------------
 * Builds the price history behind a sparkline chart for ONE symbol.
 *
 * Two-step approach, which is the standard pattern for "live chart"
 * UIs on top of Binance:
 *   1. REST call to fetch the last MAX_POINTS closed 1-minute candles
 *      so the chart isn't empty on first render.
 *   2. WebSocket kline stream (@kline_1m) to keep appending the live,
 *      in-progress candle's close price as it updates in real time.
 *
 * interval defaults to 1 minute — fine-grained enough to feel "live"
 * without hammering the API.
 */
export default function useBinanceKlines(symbol, interval = '1m') {
  const [data, setData] = useState([]); // [{ time, price }]
  const wsRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setData([]); // reset when switching symbols

    // --- Step 1: seed with historical candles via REST ---
    async function loadHistory() {
      try {
        const url = `${REST_BASE}?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=${MAX_POINTS}`;
        const res = await fetch(url);
        const raw = await res.json();
        if (cancelled) return;
        // Each kline: [openTime, open, high, low, close, volume, closeTime, ...]
        const points = raw.map((k) => ({
          time: k[0],
          price: parseFloat(k[4]), // close price
        }));
        setData(points);
      } catch (err) {
        console.error('Failed to load kline history:', err);
      }
    }
    loadHistory();

    // --- Step 2: live updates via WebSocket ---
    const ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@kline_${interval}`
    );
    wsRef.current = ws;

    ws.onmessage = (event) => {
      if (cancelled) return;
      const msg = JSON.parse(event.data);
      const k = msg.k; // kline payload
      if (!k) return;

      const point = { time: k.t, price: parseFloat(k.c) };

      setData((prev) => {
        const last = prev[prev.length - 1];
        // If this update belongs to the same (still-open) candle,
        // replace the last point; otherwise append a new one.
        const next =
          last && last.time === point.time
            ? [...prev.slice(0, -1), point]
            : [...prev, point];
        return next.slice(-MAX_POINTS);
      });
    };

    return () => {
      cancelled = true;
      ws.close();
    };
  }, [symbol, interval]);

  return data;
}
