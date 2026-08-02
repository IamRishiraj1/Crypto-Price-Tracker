import { useEffect, useRef, useState } from 'react';

/**
 * useBinanceTicker
 * ------------------------------------------------------------------
 * Subscribes to Binance's public "24hr mini ticker" combined stream
 * for a list of symbols and keeps their live price/stats in state.
 *
 * No API key is required — Binance's market-data WebSocket streams
 * are public. Docs: https://binance-docs.github.io/apidocs/spot/en/#websocket-market-streams
 *
 * We use the COMBINED stream endpoint (/stream?streams=a/b/c) so a
 * single socket carries updates for every symbol we care about,
 * instead of opening one connection per coin.
 */
export default function useBinanceTicker(symbols) {
  // prices shape: { btcusdt: { price, changePercent, high, low, volume }, ... }
  const [prices, setPrices] = useState({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;

    function connect() {
      // e.g. streams=btcusdt@miniTicker/ethusdt@miniTicker
      const streamNames = symbols
        .map((s) => `${s.toLowerCase()}@miniTicker`)
        .join('/');
      const url = `wss://stream.binance.com:9443/stream?streams=${streamNames}`;

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        setConnected(true);
      };

      ws.onmessage = (event) => {
        if (cancelled) return;
        const msg = JSON.parse(event.data);
        // Combined-stream payloads are wrapped: { stream, data }
        const d = msg.data;
        if (!d || !d.s) return;

        const symbol = d.s.toLowerCase(); // e.g. "btcusdt"
        const price = parseFloat(d.c); // current/close price
        const open = parseFloat(d.o);
        const changePercent = ((price - open) / open) * 100;

        setPrices((prev) => ({
          ...prev,
          [symbol]: {
            price,
            changePercent,
            high: parseFloat(d.h),
            low: parseFloat(d.l),
            volume: parseFloat(d.v),
          },
        }));
      };

      ws.onerror = () => {
        // onerror is followed by onclose, which handles reconnection
      };

      ws.onclose = () => {
        if (cancelled) return;
        setConnected(false);
        // Simple auto-reconnect with a fixed backoff.
        // For production, consider exponential backoff + jitter.
        reconnectTimer.current = setTimeout(connect, 3000);
      };
    }

    connect();

    return () => {
      cancelled = true;
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
    // Re-subscribe only if the symbol list actually changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(',')]);

  return { prices, connected };
}
