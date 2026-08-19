import { AlignedDataPoint, BacktestSummary, CointegrationResult, StatisticalMetrics, StockCandle, StockData, Trade } from '../types';

/**
 * Format any date or intraday datetime string nicely for chart X-Axis ticks
 */
export function formatDateTick(dateStr: string, timeframe?: string): string {
  if (!dateStr) return '';

  // Check if dateStr contains time (e.g. "2026-08-18 14:35")
  if (dateStr.includes(' ')) {
    const [datePart, timePart] = dateStr.split(' ');
    const [year, month, day] = datePart.split('-');
    
    // For intraday short horizons (5m, 10m, 20m, 30m, 1h, 7h, 24h), show time HH:mm
    if (!timeframe || ['5m', '10m', '20m', '30m', '1h', '7h', '24h'].includes(timeframe)) {
      return timePart; // e.g. "14:35"
    }

    // For 12 days, show day + hour
    if (timeframe === '12d') {
      return `${day}/${month} ${timePart.split(':')[0]}u`;
    }

    return `${day}/${month} ${timePart}`;
  }

  // Pure date (e.g. "2026-08-18")
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }

  return dateStr;
}

/**
 * Helper to compute human-readable duration description for any lookback period & timeframe
 */
export function formatLookbackUnit(lookback: number, timeframe: string): string {
  switch (timeframe) {
    case '5m': {
      const totalMinutes = lookback * 5;
      if (totalMinutes < 60) return `${lookback} bars (${totalMinutes} min)`;
      const hours = (totalMinutes / 60).toFixed(1).replace('.0', '');
      return `${lookback} bars (${hours} uur)`;
    }
    case '10m': {
      const totalMinutes = lookback * 10;
      if (totalMinutes < 60) return `${lookback} bars (${totalMinutes} min)`;
      const hours = (totalMinutes / 60).toFixed(1).replace('.0', '');
      return `${lookback} bars (${hours} uur)`;
    }
    case '20m': {
      const totalMinutes = lookback * 20;
      const hours = (totalMinutes / 60).toFixed(1).replace('.0', '');
      return `${lookback} bars (${hours} uur)`;
    }
    case '30m': {
      const totalMinutes = lookback * 30;
      const hours = (totalMinutes / 60).toFixed(1).replace('.0', '');
      return `${lookback} bars (${hours} uur)`;
    }
    case '1h': {
      if (lookback < 24) return `${lookback} bars (${lookback} uur)`;
      const days = (lookback / 24).toFixed(1).replace('.0', '');
      return `${lookback} bars (${days} dagen)`;
    }
    case '7h': {
      const totalHours = lookback * 7;
      if (totalHours < 24) return `${lookback} bars (${totalHours} uur)`;
      const days = (totalHours / 24).toFixed(1).replace('.0', '');
      return `${lookback} bars (${days} dagen)`;
    }
    case '24h': {
      const totalMinutes = lookback * 15;
      if (totalMinutes < 60) return `${lookback} bars (${totalMinutes} min)`;
      const hours = (totalMinutes / 60).toFixed(1).replace('.0', '');
      return `${lookback} bars (${hours} uur)`;
    }
    case '12d': {
      return `${lookback} bars (~${lookback} dagen)`;
    }
    case '1mo': {
      return `${lookback} bars (1 maand data)`;
    }
    case '3mo': {
      return `${lookback} bars (3 mnd data)`;
    }
    case '6mo': {
      return `${lookback} bars (6 mnd data)`;
    }
    case '1y': {
      return `${lookback} bars (1 jaar data)`;
    }
    case '2y': {
      return `${lookback} bars (2 jaar data)`;
    }
    case '5y': {
      return `${lookback} bars (5 jaar data)`;
    }
    default:
      return `${lookback} bars`;
  }
}

/**
 * Maximum lookback bars supported for each timeframe dataset
 */
export function getMaxLookbackForTimeframe(timeframe: string): number {
  switch (timeframe) {
    case '5m': return 120;
    case '10m': return 100;
    case '20m': return 80;
    case '30m': return 80;
    case '1h': return 120;
    case '7h': return 50;
    case '24h': return 100;
    case '12d': return 100;
    case '1mo': return 30;
    case '3mo': return 65;
    case '6mo': return 130;
    case '1y': return 252;
    case '2y': return 500;
    case '5y': return 1250;
    default: return 252;
  }
}

/**
 * Get tailored lookback period preset options in bars for each timeframe
 */
export function getLookbackPresetsForTimeframe(timeframe: string): Array<{ label: string; value: number }> {
  switch (timeframe) {
    case '5m':
      return [
        { label: '6 bars (30 min)', value: 6 },
        { label: '12 bars (1 uur)', value: 12 },
        { label: '24 bars (2 uur)', value: 24 },
        { label: '30 bars (2.5u)', value: 30 },
        { label: '48 bars (4 uur)', value: 48 },
        { label: '72 bars (6 uur)', value: 72 },
        { label: '120 bars (10 uur)', value: 120 }
      ];
    case '10m':
      return [
        { label: '6 bars (1 uur)', value: 6 },
        { label: '12 bars (2 uur)', value: 12 },
        { label: '24 bars (4 uur)', value: 24 },
        { label: '30 bars (5 uur)', value: 30 },
        { label: '48 bars (8 uur)', value: 48 },
        { label: '72 bars (12 uur)', value: 72 }
      ];
    case '20m':
      return [
        { label: '6 bars (2 uur)', value: 6 },
        { label: '12 bars (4 uur)', value: 12 },
        { label: '24 bars (8 uur)', value: 24 },
        { label: '30 bars (10 uur)', value: 30 },
        { label: '48 bars (16 uur)', value: 48 }
      ];
    case '30m':
      return [
        { label: '6 bars (3 uur)', value: 6 },
        { label: '12 bars (6 uur)', value: 12 },
        { label: '24 bars (12 uur)', value: 24 },
        { label: '30 bars (15 uur)', value: 30 },
        { label: '48 bars (24 uur)', value: 48 },
        { label: '72 bars (36 uur)', value: 72 }
      ];
    case '1h':
      return [
        { label: '6 bars (6 uur)', value: 6 },
        { label: '12 bars (12 uur)', value: 12 },
        { label: '24 bars (1 dag)', value: 24 },
        { label: '30 bars (30 uur)', value: 30 },
        { label: '48 bars (2 dagen)', value: 48 },
        { label: '72 bars (3 dagen)', value: 72 },
        { label: '120 bars (5 dagen)', value: 120 }
      ];
    case '7h':
      return [
        { label: '4 bars (28 uur)', value: 4 },
        { label: '7 bars (2 dagen)', value: 7 },
        { label: '14 bars (4 dagen)', value: 14 },
        { label: '21 bars (1 week)', value: 21 },
        { label: '30 bars (Standaard)', value: 30 }
      ];
    case '24h':
      return [
        { label: '8 bars (2 uur)', value: 8 },
        { label: '16 bars (4 uur)', value: 16 },
        { label: '30 bars (7.5 uur)', value: 30 },
        { label: '48 bars (12 uur)', value: 48 },
        { label: '64 bars (16 uur)', value: 64 },
        { label: '96 bars (24 uur)', value: 96 }
      ];
    case '12d':
      return [
        { label: '5 bars', value: 5 },
        { label: '10 bars', value: 10 },
        { label: '20 bars', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '48 bars', value: 48 },
        { label: '72 bars', value: 72 }
      ];
    case '1mo':
      return [
        { label: '5 bars (1 week)', value: 5 },
        { label: '10 bars (2 weken)', value: 10 },
        { label: '15 bars (3 weken)', value: 15 },
        { label: '20 bars (1 maand)', value: 20 },
        { label: '30 bars (Max data)', value: 30 }
      ];
    case '3mo':
      return [
        { label: '10 bars', value: 10 },
        { label: '20 bars (1 maand)', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '45 bars (2 maanden)', value: 45 },
        { label: '60 bars (1 kwartaal)', value: 60 }
      ];
    case '6mo':
      return [
        { label: '10 bars', value: 10 },
        { label: '20 bars (1 maand)', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '60 bars (1 kwartaal)', value: 60 },
        { label: '90 bars', value: 90 },
        { label: '120 bars (Halfjaar)', value: 120 }
      ];
    case '1y':
      return [
        { label: '10 bars', value: 10 },
        { label: '20 bars (1 maand)', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '60 bars (1 kwartaal)', value: 60 },
        { label: '90 bars', value: 90 },
        { label: '120 bars (Halfjaar)', value: 120 },
        { label: '180 bars', value: 180 },
        { label: '250 bars (1 jaar)', value: 250 }
      ];
    case '2y':
      return [
        { label: '20 bars', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '60 bars', value: 60 },
        { label: '120 bars', value: 120 },
        { label: '250 bars (1 jaar)', value: 250 },
        { label: '500 bars (2 jaar)', value: 500 }
      ];
    case '5y':
      return [
        { label: '30 bars (Standaard)', value: 30 },
        { label: '60 bars', value: 60 },
        { label: '120 bars', value: 120 },
        { label: '250 bars (1 jaar)', value: 250 },
        { label: '500 bars (2 jaar)', value: 500 },
        { label: '1000 bars (4 jaar)', value: 1000 }
      ];
    default:
      return [
        { label: '5 bars', value: 5 },
        { label: '10 bars', value: 10 },
        { label: '20 bars', value: 20 },
        { label: '30 bars (Standaard)', value: 30 },
        { label: '60 bars', value: 60 },
        { label: '90 bars', value: 90 },
        { label: '120 bars', value: 120 },
        { label: '250 bars', value: 250 }
      ];
  }
}

/**
 * Align two stock series by date/timestamp to ensure proper price pairing
 */
export function alignStockData(
  stockA: StockData,
  stockB: StockData
): {
  alignedA: StockCandle[];
  alignedB: StockCandle[];
  dates: string[];
} {
  if (!stockA?.candles?.length || !stockB?.candles?.length) {
    return { alignedA: [], alignedB: [], dates: [] };
  }

  const mapB = new Map<string, StockCandle>();
  for (const c of stockB.candles) {
    mapB.set(c.date, c);
  }

  const alignedA: StockCandle[] = [];
  const alignedB: StockCandle[] = [];
  const dates: string[] = [];

  for (const cA of stockA.candles) {
    const cB = mapB.get(cA.date);
    if (cB && cA.close > 0 && cB.close > 0) {
      alignedA.push(cA);
      alignedB.push(cB);
      dates.push(cA.date);
    }
  }

  // Fallback: If exact string matching produced few matches (e.g. slight time drift), match by closest timestamp or index
  if (alignedA.length < 5 && stockA.candles.length > 0 && stockB.candles.length > 0) {
    alignedA.length = 0;
    alignedB.length = 0;
    dates.length = 0;

    // Use minimum length and pair chronologically
    const minLen = Math.min(stockA.candles.length, stockB.candles.length);
    const sliceA = stockA.candles.slice(-minLen);
    const sliceB = stockB.candles.slice(-minLen);

    for (let i = 0; i < minLen; i++) {
      const cA = sliceA[i];
      const cB = sliceB[i];
      if (cA.close > 0 && cB.close > 0) {
        alignedA.push(cA);
        alignedB.push(cB);
        dates.push(cA.date || `Bar ${i + 1}`);
      }
    }
  }

  return { alignedA, alignedB, dates };
}

/**
 * Ordinary Least Squares (OLS) Linear Regression: Y = alpha + beta * X
 */
export function calculateOLS(y: number[], x: number[]): { alpha: number; beta: number; rSquared: number; correlation: number } {
  const n = y.length;
  if (n < 2) return { alpha: 0, beta: 1, rSquared: 0, correlation: 0 };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;

  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
    sumXY += x[i] * y[i];
    sumX2 += x[i] * x[i];
    sumY2 += y[i] * y[i];
  }

  const meanX = sumX / n;
  const meanY = sumY / n;

  const denomX = sumX2 - n * meanX * meanX;
  const denomY = sumY2 - n * meanY * meanY;

  if (denomX === 0 || denomY === 0) {
    return { alpha: meanY, beta: 0, rSquared: 0, correlation: 0 };
  }

  const covXY = sumXY - n * meanX * meanY;
  const beta = covXY / denomX;
  const alpha = meanY - beta * meanX;

  const correlation = covXY / Math.sqrt(denomX * denomY);
  const rSquared = Math.max(0, Math.min(1, correlation * correlation));

  return { alpha, beta, rSquared, correlation };
}

/**
 * Engle-Granger Cointegration Test & MacKinnon P-Score Calculation
 */
export function calculateCointegration(pricesA: number[], pricesB: number[]): CointegrationResult {
  const n = pricesA.length;
  if (n < 20) {
    return {
      isCointegrated: false,
      pValue: 0.5,
      tStat: 0,
      criticalValues: { p1: -3.9, p5: -3.34, p10: -3.04 },
      alpha: 0,
      beta: 1,
      rSquared: 0,
      correlation: 0,
      halfLifeDays: 0,
      stationarityConfidence: 'Onvoldoende data'
    };
  }

  // 1. OLS Regression: A = alpha + beta * B
  const { alpha, beta, rSquared, correlation } = calculateOLS(pricesA, pricesB);

  // 2. Compute residuals: e_t = A_t - (alpha + beta * B_t)
  const residuals: number[] = [];
  for (let i = 0; i < n; i++) {
    residuals.push(pricesA[i] - (alpha + beta * pricesB[i]));
  }

  // 3. Augmented Dickey-Fuller (ADF) regression on residuals:
  // Delta e_t = gamma * e_{t-1} + u_t
  const deltaE: number[] = [];
  const lagE: number[] = [];

  for (let i = 1; i < n; i++) {
    deltaE.push(residuals[i] - residuals[i - 1]);
    lagE.push(residuals[i - 1]);
  }

  const m = deltaE.length;
  let sumLagE2 = 0;
  let sumLagEDelta = 0;

  for (let i = 0; i < m; i++) {
    sumLagE2 += lagE[i] * lagE[i];
    sumLagEDelta += lagE[i] * deltaE[i];
  }

  const gamma = sumLagE2 !== 0 ? sumLagEDelta / sumLagE2 : 0;

  // Residual variance of ADF regression
  let sumSqErr = 0;
  for (let i = 0; i < m; i++) {
    const fitted = gamma * lagE[i];
    const err = deltaE[i] - fitted;
    sumSqErr += err * err;
  }

  const df = Math.max(1, m - 1);
  const s2 = sumSqErr / df;
  const seGamma = Math.sqrt(s2 / Math.max(0.000001, sumLagE2));
  const tStat = seGamma > 0 ? gamma / seGamma : 0;

  // 4. MacKinnon response surface approximation for 2-variable Engle-Granger test with constant
  // Critical values adjusted for sample size N:
  // 1% critical: -3.90 - 10.4/N
  // 5% critical: -3.34 - 6.0/N
  // 10% critical: -3.04 - 4.4/N
  const p1Crit = -3.90 - 10.4 / n;
  const p5Crit = -3.34 - 6.0 / n;
  const p10Crit = -3.04 - 4.4 / n;

  // Compute smooth empirical p-value for ADF t-statistic on residuals
  let pValue: number;
  if (tStat <= p1Crit) {
    // Highly significant (p < 0.01)
    const factor = Math.min(3, Math.abs(tStat - p1Crit));
    pValue = Math.max(0.0001, 0.01 * Math.exp(-factor * 1.5));
  } else if (tStat <= p5Crit) {
    // p between 0.01 and 0.05
    const ratio = (tStat - p1Crit) / (p5Crit - p1Crit);
    pValue = 0.01 + ratio * 0.04;
  } else if (tStat <= p10Crit) {
    // p between 0.05 and 0.10
    const ratio = (tStat - p5Crit) / (p10Crit - p5Crit);
    pValue = 0.05 + ratio * 0.05;
  } else {
    // p > 0.10
    const diff = tStat - p10Crit;
    pValue = Math.min(0.999, 0.10 + 0.90 * (1 - Math.exp(-diff * 0.75)));
  }

  pValue = Number(Math.max(0.001, Math.min(0.999, pValue)).toFixed(4));
  const isCointegrated = pValue < 0.05;

  // 5. Half-life of Mean Reversion (Ornstein-Uhlenbeck process)
  // lambda = -ln(1 + gamma)
  let halfLifeDays = 0;
  if (gamma < 0) {
    const lambda = -Math.log(Math.max(0.0001, 1 + gamma));
    if (lambda > 0) {
      halfLifeDays = Math.log(2) / lambda;
      halfLifeDays = Math.max(1, Math.min(500, Math.round(halfLifeDays)));
    }
  }

  let stationarityConfidence = 'Geen cointegratie (p ≥ 0.10)';
  if (pValue < 0.01) {
    stationarityConfidence = 'Zeer sterk gecointegreerd (>99% betrouwbaar)';
  } else if (pValue < 0.05) {
    stationarityConfidence = 'Statistisch gecointegreerd (>95% betrouwbaar)';
  } else if (pValue < 0.10) {
    stationarityConfidence = 'Zwakke cointegratie (90% betrouwbaar)';
  }

  return {
    isCointegrated,
    pValue,
    tStat: Number(tStat.toFixed(3)),
    criticalValues: {
      p1: Number(p1Crit.toFixed(2)),
      p5: Number(p5Crit.toFixed(2)),
      p10: Number(p10Crit.toFixed(2))
    },
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(4)),
    rSquared: Number(rSquared.toFixed(4)),
    correlation: Number(correlation.toFixed(4)),
    halfLifeDays,
    stationarityConfidence
  };
}

/**
 * Calculate full rolling metrics, normalized prices, and Z-Scores
 */
export function calculatePairMetrics(
  stockA: StockData,
  stockB: StockData,
  lookbackPeriod: number = 30,
  spreadType: 'RATIO' | 'RESIDUAL' = 'RATIO'
): {
  alignedData: AlignedDataPoint[];
  metrics: StatisticalMetrics;
} {
  const { alignedA, alignedB, dates } = alignStockData(stockA, stockB);
  const n = alignedA.length;

  if (n === 0) {
    return {
      alignedData: [],
      metrics: {
        currentZScore: 0,
        currentRatio: 1,
        currentSpread: 0,
        meanRatio: 1,
        stdRatio: 0.1,
        hedgeRatio: 1,
        olsAlpha: 0,
        correlation: 0,
        rSquared: 0,
        cointegration: calculateCointegration([], []),
        currentRecommendation: {
          action: 'NEUTRAL',
          text: 'Geen data beschikbaar',
          description: 'Kan geen data vinden voor deze combinatie.',
          strength: 'NEUTRAL'
        }
      }
    };
  }

  const pricesA = alignedA.map(c => c.close);
  const pricesB = alignedB.map(c => c.close);

  const basePriceA = pricesA[0] || 1;
  const basePriceB = pricesB[0] || 1;

  // Cointegration & OLS
  const cointegration = calculateCointegration(pricesA, pricesB);
  const beta = cointegration.beta;
  const alpha = cointegration.alpha;

  // Calculate raw spreads/ratios
  const spreadsOrRatios: number[] = [];
  for (let i = 0; i < n; i++) {
    if (spreadType === 'RATIO') {
      spreadsOrRatios.push(pricesA[i] / (pricesB[i] || 1));
    } else {
      // Residual spread
      spreadsOrRatios.push(pricesA[i] - (alpha + beta * pricesB[i]));
    }
  }

  const alignedData: AlignedDataPoint[] = [];

  // Compute 1-day step volatility across the series for 1-day lookback mode
  let dailyDeltaStd = 0.01;
  if (n > 1) {
    const dailyDeltas: number[] = [];
    for (let k = 1; k < n; k++) {
      dailyDeltas.push(spreadsOrRatios[k] - spreadsOrRatios[k - 1]);
    }
    const deltaMean = dailyDeltas.reduce((a, b) => a + b, 0) / dailyDeltas.length;
    const deltaVar = dailyDeltas.reduce((a, b) => a + Math.pow(b - deltaMean, 2), 0) / Math.max(1, dailyDeltas.length - 1);
    dailyDeltaStd = Math.sqrt(Math.max(0.000001, deltaVar));
  }

  for (let i = 0; i < n; i++) {
    const pA = pricesA[i];
    const pB = pricesB[i];
    const normA = Number(((pA / basePriceA) * 100).toFixed(2));
    const normB = Number(((pB / basePriceB) * 100).toFixed(2));
    const ratio = Number((pA / (pB || 1)).toFixed(4));
    const residual = Number((pA - (alpha + beta * pB)).toFixed(4));

    let zScore: number | null = null;
    let mean: number | null = null;
    let uBand2: number | null = null;
    let lBand2: number | null = null;
    let uBand1: number | null = null;
    let lBand1: number | null = null;
    let signal: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B' | 'EXIT' | 'HOLD' = 'HOLD';

    if (lookbackPeriod === 1) {
      // 1-Day Lookback: measures the 1-day shock vs previous day's ratio normalized by daily volatility
      const prevVal = i > 0 ? spreadsOrRatios[i - 1] : spreadsOrRatios[0];
      const curVal = spreadsOrRatios[i];
      const delta = curVal - prevVal;
      const z = dailyDeltaStd > 0 ? delta / dailyDeltaStd : 0;

      zScore = Number(z.toFixed(3));
      mean = Number(prevVal.toFixed(4));
      uBand2 = Number((prevVal + 2 * dailyDeltaStd).toFixed(4));
      lBand2 = Number((prevVal - 2 * dailyDeltaStd).toFixed(4));
      uBand1 = Number((prevVal + 1 * dailyDeltaStd).toFixed(4));
      lBand1 = Number((prevVal - 1 * dailyDeltaStd).toFixed(4));

      if (z >= 2.0) {
        signal = 'SHORT_A_LONG_B';
      } else if (z <= -2.0) {
        signal = 'LONG_A_SHORT_B';
      } else if (Math.abs(z) <= 0.5) {
        signal = 'EXIT';
      }
    } else {
      // Rolling Lookback with dynamic expanding warm-up (ensures continuous wavy curve across all bars)
      const effectiveWindowSize = Math.min(lookbackPeriod, i + 1);
      const window = spreadsOrRatios.slice(Math.max(0, i - effectiveWindowSize + 1), i + 1);
      const winMean = window.reduce((acc, v) => acc + v, 0) / Math.max(1, window.length);
      const winVar = window.length > 1
        ? window.reduce((acc, v) => acc + Math.pow(v - winMean, 2), 0) / (window.length - 1)
        : Math.pow(dailyDeltaStd, 2);
      const winStd = Math.sqrt(Math.max(0.0000001, winVar));

      const curVal = spreadsOrRatios[i];
      const z = winStd > 0 ? (curVal - winMean) / winStd : 0;

      zScore = Number(z.toFixed(3));
      mean = Number(winMean.toFixed(4));
      uBand2 = Number((winMean + 2 * winStd).toFixed(4));
      lBand2 = Number((winMean - 2 * winStd).toFixed(4));
      uBand1 = Number((winMean + 1 * winStd).toFixed(4));
      lBand1 = Number((winMean - 1 * winStd).toFixed(4));

      if (z >= 2.0) {
        signal = 'SHORT_A_LONG_B';
      } else if (z <= -2.0) {
        signal = 'LONG_A_SHORT_B';
      } else if (Math.abs(z) <= 0.5) {
        signal = 'EXIT';
      }
    }

    alignedData.push({
      date: dates[i],
      timestamp: alignedA[i].timestamp,
      priceA: pA,
      priceB: pB,
      normPriceA: normA,
      normPriceB: normB,
      priceRatio: ratio,
      residualSpread: residual,
      zScore,
      meanRatio: mean,
      upperBand2: uBand2,
      lowerBand2: lBand2,
      upperBand1: uBand1,
      lowerBand1: lBand1,
      signal
    });
  }

  // Current values (latest point)
  const lastPoint = alignedData[alignedData.length - 1];
  const curZ = lastPoint?.zScore ?? 0;
  const curRatio = lastPoint?.priceRatio ?? (pricesA[n - 1] / pricesB[n - 1]);
  const curSpread = lastPoint?.residualSpread ?? 0;

  // Latest window stats
  let recentMean = curRatio;
  let recentStd = 0.01;
  if (lookbackPeriod === 1) {
    recentMean = n > 1 ? spreadsOrRatios[n - 2] : spreadsOrRatios[n - 1];
    recentStd = dailyDeltaStd;
  } else {
    const recentWindow = spreadsOrRatios.slice(Math.max(0, n - lookbackPeriod));
    recentMean = recentWindow.reduce((a, b) => a + b, 0) / Math.max(1, recentWindow.length);
    const recentVar = recentWindow.reduce((a, b) => a + Math.pow(b - recentMean, 2), 0) / Math.max(1, recentWindow.length - 1);
    recentStd = Math.sqrt(recentVar);
  }

  // Recommendation logic
  let action: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B' | 'NEUTRAL' = 'NEUTRAL';
  let text = 'Neutraal / Wachtgebied';
  let description = `De actuele Z-score (${curZ >= 0 ? '+' : ''}${curZ}) bevindt zich binnen het normale spreidingsbereik (±1.5σ). Geen directe trading opportuniteit.`;
  let strength: 'STRONG' | 'MODERATE' | 'NEUTRAL' = 'NEUTRAL';

  if (curZ >= 2.0) {
    action = 'SHORT_A_LONG_B';
    strength = curZ >= 2.5 ? 'STRONG' : 'MODERATE';
    text = `Short ${stockA.symbol} / Long ${stockB.symbol}`;
    description = `${stockA.symbol} staat statistisch overgewaardeerd ten opzichte van ${stockB.symbol} (Z-score = +${curZ}). Verwachting is mean reversion naar het gemiddelde.`;
  } else if (curZ <= -2.0) {
    action = 'LONG_A_SHORT_B';
    strength = curZ <= -2.5 ? 'STRONG' : 'MODERATE';
    text = `Long ${stockA.symbol} / Short ${stockB.symbol}`;
    description = `${stockA.symbol} staat statistisch ondergewaardeerd ten opzichte van ${stockB.symbol} (Z-score = ${curZ}). Verwachting is mean reversion naar het gemiddelde.`;
  } else if (Math.abs(curZ) < 0.5) {
    text = 'Evenwichtsbereik (Fair Value)';
    description = `Het paar noteert dicht bij de historische evenwichtswaarde (Z-score = ${curZ >= 0 ? '+' : ''}${curZ}). Dit is een ideaal winstnemings- of exitniveau voor openstaande pair trades.`;
  }

  const metrics: StatisticalMetrics = {
    currentZScore: curZ,
    currentRatio: Number(curRatio.toFixed(4)),
    currentSpread: Number(curSpread.toFixed(4)),
    meanRatio: Number(recentMean.toFixed(4)),
    stdRatio: Number(recentStd.toFixed(4)),
    hedgeRatio: beta,
    olsAlpha: alpha,
    correlation: cointegration.correlation,
    rSquared: cointegration.rSquared,
    cointegration,
    currentRecommendation: {
      action,
      text,
      description,
      strength
    }
  };

  return { alignedData, metrics };
}

/**
 * Historical Backtest Simulation of the Pair Trading Strategy
 */
export function runBacktest(
  alignedData: AlignedDataPoint[],
  entryThreshold: number = 2.0,
  exitThreshold: number = 0.5,
  stopLossThreshold: number = 3.5,
  hedgeRatio: number = 1.0,
  capitalPerTrade: number = 10000
): BacktestSummary {
  const trades: Trade[] = [];
  let currentPosition: {
    type: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B';
    entryIndex: number;
    entryDate: string;
    entryTimestamp: number;
    entryZScore: number;
    entryPriceA: number;
    entryPriceB: number;
  } | null = null;

  for (let i = 0; i < alignedData.length; i++) {
    const point = alignedData[i];
    if (point.zScore === null) continue;

    const z = point.zScore;

    // Check exit conditions if in position
    if (currentPosition) {
      let shouldExit = false;

      if (currentPosition.type === 'SHORT_A_LONG_B') {
        // Short A, Long B exited when Z drops below exitThreshold or hits stopLoss (> stopLossThreshold)
        if (z <= exitThreshold || z >= stopLossThreshold) {
          shouldExit = true;
        }
      } else if (currentPosition.type === 'LONG_A_SHORT_B') {
        // Long A, Short B exited when Z rises above -exitThreshold or hits stopLoss (< -stopLossThreshold)
        if (z >= -exitThreshold || z <= -stopLossThreshold) {
          shouldExit = true;
        }
      }

      if (shouldExit || i === alignedData.length - 1) {
        const entryA = currentPosition.entryPriceA;
        const entryB = currentPosition.entryPriceB;
        const exitA = point.priceA;
        const exitB = point.priceB;

        // Long leg return & Short leg return
        let retA = 0;
        let retB = 0;

        if (currentPosition.type === 'SHORT_A_LONG_B') {
          retA = (entryA - exitA) / entryA; // Short A
          retB = (exitB - entryB) / entryB; // Long B
        } else {
          retA = (exitA - entryA) / entryA; // Long A
          retB = (entryB - exitB) / entryB; // Short B
        }

        // Weighted by 50/50 capital allocation on legs
        const totalReturnPct = Number(((retA * 0.5 + retB * 0.5) * 100).toFixed(2));
        const pnlDollar = Number(((totalReturnPct / 100) * capitalPerTrade).toFixed(2));
        const durationDays = Math.max(1, Math.round((point.timestamp - currentPosition.entryTimestamp) / (24 * 3600 * 1000)));

        trades.push({
          id: `trade_${trades.length + 1}`,
          entryDate: currentPosition.entryDate,
          entryTimestamp: currentPosition.entryTimestamp,
          exitDate: point.date,
          exitTimestamp: point.timestamp,
          type: currentPosition.type,
          entryZScore: currentPosition.entryZScore,
          exitZScore: z,
          entryPriceA: entryA,
          entryPriceB: entryB,
          exitPriceA: exitA,
          exitPriceB: exitB,
          hedgeRatio,
          returnPct: totalReturnPct,
          pnlDollar,
          durationDays,
          status: 'CLOSED'
        });

        currentPosition = null;
      }
    } else {
      // Check entry conditions
      if (z >= entryThreshold) {
        currentPosition = {
          type: 'SHORT_A_LONG_B',
          entryIndex: i,
          entryDate: point.date,
          entryTimestamp: point.timestamp,
          entryZScore: z,
          entryPriceA: point.priceA,
          entryPriceB: point.priceB
        };
      } else if (z <= -entryThreshold) {
        currentPosition = {
          type: 'LONG_A_SHORT_B',
          entryIndex: i,
          entryDate: point.date,
          entryTimestamp: point.timestamp,
          entryZScore: z,
          entryPriceA: point.priceA,
          entryPriceB: point.priceB
        };
      }
    }
  }

  const totalTrades = trades.length;
  const winningTrades = trades.filter(t => t.returnPct > 0).length;
  const losingTrades = trades.filter(t => t.returnPct < 0).length;
  const winRate = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;

  const totalReturnPct = Number(trades.reduce((sum, t) => sum + t.returnPct, 0).toFixed(2));
  const avgDurationDays = totalTrades > 0 ? Number((trades.reduce((sum, t) => sum + t.durationDays, 0) / totalTrades).toFixed(1)) : 0;

  const grossProfit = trades.filter(t => t.pnlDollar > 0).reduce((sum, t) => sum + t.pnlDollar, 0);
  const grossLoss = Math.abs(trades.filter(t => t.pnlDollar < 0).reduce((sum, t) => sum + t.pnlDollar, 0));
  const profitFactor = grossLoss > 0 ? Number((grossProfit / grossLoss).toFixed(2)) : grossProfit > 0 ? 99.9 : 0;

  // Max drawdown calculation on cumulative curve
  let peak = 0;
  let maxDD = 0;
  let cum = 0;
  const returns = trades.map(t => t.returnPct);

  for (const r of returns) {
    cum += r;
    if (cum > peak) peak = cum;
    const dd = peak - cum;
    if (dd > maxDD) maxDD = dd;
  }

  // Simplified annualized Sharpe estimate
  const avgRet = totalTrades > 0 ? totalReturnPct / totalTrades : 0;
  const stdRet = totalTrades > 1 ? Math.sqrt(trades.reduce((sum, t) => sum + Math.pow(t.returnPct - avgRet, 2), 0) / (totalTrades - 1)) : 1;
  const sharpeRatio = stdRet > 0 ? Number(((avgRet / stdRet) * Math.sqrt(totalTrades)).toFixed(2)) : 0;

  return {
    totalTrades,
    winningTrades,
    losingTrades,
    winRate,
    totalReturnPct,
    maxDrawdownPct: Number(maxDD.toFixed(2)),
    sharpeRatio,
    profitFactor,
    avgDurationDays,
    trades
  };
}
