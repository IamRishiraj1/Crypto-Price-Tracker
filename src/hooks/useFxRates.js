import { useEffect, useState } from 'react';

/**
 * useFxRates
 * ------------------------------------------------------------------
 * Binance prices coins in USDT (~ USD). To let the user convert into
 * other fiat currencies we fetch USD -> {EUR, GBP, ...} rates from
 * Frankfurter (a free, keyless ECB-rate API) once, then reuse them.
 *
 * Rates don't need to be real-time — refreshing every 5 minutes is
 * plenty for a fiat conversion display.
 */
export default function useFxRates(targets = ['EUR', 'GBP', 'BDT', 'JPY']) {
  const [rates, setRates] = useState({ USD: 1 });

  useEffect(() => {
    let cancelled = false;

    async function fetchRates() {
      try {
        const url = `https://api.frankfurter.app/latest?from=USD&to=${targets.join(',')}`;
        const res = await fetch(url);
        const json = await res.json();
        if (cancelled) return;
        setRates({ USD: 1, ...json.rates });
      } catch (err) {
        console.error('Failed to load FX rates:', err);
      }
    }

    fetchRates();
    const id = setInterval(fetchRates, 5 * 60 * 1000); // refresh every 5 min
    return () => {
      cancelled = true;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets.join(',')]);

  return rates;
}
