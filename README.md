# Pulse — Live Crypto Price Tracker

Real-time crypto price tracker built with React + Vite, powered by
Binance's **public** WebSocket and REST market-data endpoints.

### Why there's no API key
Binance's market data (ticker prices, klines/candles) is public — no
authentication needed. An API key would only be required for private
actions like placing trades or reading account balances, which this
app doesn't do. That means: nothing to keep secret, so it's safe to
deploy as a static frontend with no backend/serverless function.

## Features
- **Live prices** for a watchlist of coins via a single combined
  Binance WebSocket connection (`useBinanceTicker.js`)
- **Sparkline charts** per coin, seeded from REST kline history and
  kept live via a `@kline_1m` WebSocket stream (`useBinanceKlines.js`)
- **Currency conversion** from any tracked coin into USD/EUR/GBP/BDT/JPY
  using live coin price × fetched FX rate (`useFxRates.js`, via the
  free Frankfurter API — also keyless)
- Auto-reconnect if a WebSocket drops
- Visual flash + color cues on price movement (trading-terminal feel)

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

## Project structure

```
src/
  hooks/
    useBinanceTicker.js   # live price + 24h change per symbol
    useBinanceKlines.js   # sparkline history (REST seed + WS updates)
    useFxRates.js         # USD -> fiat conversion rates
  components/
    CoinRow.jsx           # one watchlist row (price, change, sparkline)
    Sparkline.jsx         # recharts line chart, no axes
    CurrencyConverter.jsx # coin -> fiat converter widget
  App.jsx                 # layout, watchlist symbols, ties hooks together
```

To change which coins are tracked, edit the `SYMBOLS` array at the
top of `src/App.jsx` — any valid Binance `XXXUSDT` pair works.

## Deploying

Since this is a static Vite build with no server-side secrets, both
Vercel and Netlify need almost no configuration.

### Vercel
1. Push this project to a GitHub repo.
2. In Vercel: **New Project** → import the repo.
3. Framework preset: **Vite** (auto-detected).
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy — no environment variables needed.

### Netlify
1. Push this project to a GitHub repo.
2. In Netlify: **Add new site → Import an existing project**.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy — no environment variables needed.

## Notes / things to try next
- Add more fiat currencies by extending `CURRENCIES` in
  `CurrencyConverter.jsx` and `useFxRates`'s `targets` default.
- Swap the 1-minute kline interval for `5m`/`15m` in
  `useBinanceKlines(symbol, interval)` calls for a wider trend view.
- If you outgrow the public WebSocket (e.g. need order-book depth or
  private account data), that's when a real Binance API key + a small
  backend proxy would come in — never call authenticated endpoints
  directly from the browser, since that would expose the secret key.
