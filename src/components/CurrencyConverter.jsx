import { useMemo, useState } from 'react';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'BDT', 'JPY'];

/**
 * CurrencyConverter
 * Converts an amount of the selected coin into a chosen fiat currency,
 * using the coin's live USDT price (treated as USD) and the fetched
 * USD -> fiat exchange rate.
 */
export default function CurrencyConverter({ coins, prices, fxRates }) {
  const [amount, setAmount] = useState(1);
  const [coin, setCoin] = useState(coins[0].symbol);
  const [currency, setCurrency] = useState('USD');

  const result = useMemo(() => {
    const priceUsd = prices[coin.toLowerCase()]?.price;
    if (!priceUsd) return null;
    const rate = fxRates[currency] ?? 1;
    return amount * priceUsd * rate;
  }, [amount, coin, currency, prices, fxRates]);

  return (
    <div className="converter">
      <h2>Convert</h2>
      <div className="converter-row">
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
          aria-label="Amount"
        />
        <select value={coin} onChange={(e) => setCoin(e.target.value)}>
          {coins.map((c) => (
            <option key={c.symbol} value={c.symbol}>
              {c.symbol.replace('USDT', '')}
            </option>
          ))}
        </select>
        <span className="converter-eq">=</span>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="converter-result">
        {result === null
          ? '—'
          : result.toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}{' '}
        {currency}
      </div>
    </div>
  );
}
