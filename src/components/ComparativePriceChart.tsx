import React, { useState, useEffect, useRef } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine,
  ComposedChart
} from 'recharts';
import { AlignedDataPoint, StockData } from '../types';
import { TrendingUp, Activity, Eye, EyeOff, Sliders, ShieldCheck, Zap, Radio, ArrowUpRight, ArrowDownRight, Coins, Building2 } from 'lucide-react';

interface ComparativePriceChartProps {
  data: AlignedDataPoint[];
  stockA: StockData;
  stockB: StockData;
  symbolA: string;
  symbolB: string;
  lookbackPeriod?: number;
  currentZ?: number;
  timeframe?: string;
  isLiveFeedActive?: boolean;
  lastTickTimestamp?: number;
}

function formatPrice(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return '$0.00';
  if (val < 0.0001) return `$${val.toFixed(7)}`;
  if (val < 1) return `$${val.toFixed(4)}`;
  if (val >= 1000) return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${val.toFixed(2)}`;
}

export const ComparativePriceChart: React.FC<ComparativePriceChartProps> = ({
  data,
  stockA,
  stockB,
  symbolA,
  symbolB,
  lookbackPeriod = 30,
  currentZ,
  timeframe = '1y',
  isLiveFeedActive = true,
  lastTickTimestamp = 0
}) => {
  const [chartMode, setChartMode] = useState<'NORMALIZED' | 'DUAL_AXIS'>('NORMALIZED');
  const [showZScoreSubchart, setShowZScoreSubchart] = useState<boolean>(true);

  // Flash state for live tick detection
  const [flashA, setFlashA] = useState<'UP' | 'DOWN' | null>(null);
  const [flashB, setFlashB] = useState<'UP' | 'DOWN' | null>(null);
  const prevPriceARef = useRef<number>(stockA?.regularMarketPrice || 0);
  const prevPriceBRef = useRef<number>(stockB?.regularMarketPrice || 0);

  const isIntraday = ['5m', '10m', '20m', '30m', '1h', '7h', '24h'].includes(timeframe);

  // Detect 1-second price ticks and trigger micro visual flash
  useEffect(() => {
    const curA = stockA?.regularMarketPrice || (data.length > 0 ? data[data.length - 1].priceA : 0);
    const curB = stockB?.regularMarketPrice || (data.length > 0 ? data[data.length - 1].priceB : 0);

    if (prevPriceARef.current && curA !== prevPriceARef.current) {
      setFlashA(curA > prevPriceARef.current ? 'UP' : 'DOWN');
      const t = setTimeout(() => setFlashA(null), 600);
      prevPriceARef.current = curA;
      return () => clearTimeout(t);
    }
    prevPriceARef.current = curA;

    if (prevPriceBRef.current && curB !== prevPriceBRef.current) {
      setFlashB(curB > prevPriceBRef.current ? 'UP' : 'DOWN');
      const t = setTimeout(() => setFlashB(null), 600);
      prevPriceBRef.current = curB;
      return () => clearTimeout(t);
    }
    prevPriceBRef.current = curB;
  }, [stockA?.regularMarketPrice, stockB?.regularMarketPrice, lastTickTimestamp, data]);

  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        No data available to chart.
      </div>
    );
  }

  const firstPoint = data[0];
  const lastPoint = data[data.length - 1];

  const priceA = stockA?.regularMarketPrice || lastPoint.priceA;
  const priceB = stockB?.regularMarketPrice || lastPoint.priceB;

  const prevCloseA = stockA?.previousClose || firstPoint.priceA;
  const prevCloseB = stockB?.previousClose || firstPoint.priceB;

  const changeDollarA = priceA - prevCloseA;
  const changePctA = prevCloseA > 0 ? ((priceA - prevCloseA) / prevCloseA) * 100 : 0;

  const changeDollarB = priceB - prevCloseB;
  const changePctB = prevCloseB > 0 ? ((priceB - prevCloseB) / prevCloseB) * 100 : 0;

  const returnA = firstPoint ? ((lastPoint.priceA - firstPoint.priceA) / firstPoint.priceA) * 100 : 0;
  const returnB = firstPoint ? ((lastPoint.priceB - firstPoint.priceB) / firstPoint.priceB) * 100 : 0;
  const spreadDelta = returnA - returnB;
  const activeZ = currentZ ?? lastPoint?.zScore ?? 0;

  const isCryptoA = symbolA.toUpperCase().endsWith('USDT') || symbolA.toUpperCase().endsWith('BTC') || (stockA?.isCrypto ?? false);
  const isCryptoB = symbolB.toUpperCase().endsWith('USDT') || symbolB.toUpperCase().endsWith('BTC') || (stockB?.isCrypto ?? false);

  // Custom tooltip for Top Price Chart
  const CustomPriceTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const currentPoint = payload[0].payload as AlignedDataPoint;
      const pctA = ((currentPoint.priceA - firstPoint.priceA) / firstPoint.priceA) * 100;
      const pctB = ((currentPoint.priceB - firstPoint.priceB) / firstPoint.priceB) * 100;
      const ratio = currentPoint.priceA / (currentPoint.priceB || 1);
      const z = currentPoint.zScore;

      return (
        <div className="bg-slate-950/95 border border-slate-700 p-3.5 rounded-xl shadow-2xl backdrop-blur text-xs z-50 min-w-[220px]">
          <div className="font-mono font-semibold text-slate-300 mb-2 border-b border-slate-800 pb-1 flex justify-between items-center">
            <span>{currentPoint.date}</span>
            <span className="text-[10px] text-slate-400 font-sans">Ratio: {ratio.toFixed(4)}</span>
          </div>

          <div className="space-y-1.5">
            {/* Stock A */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span className="font-bold text-white font-mono">{symbolA}:</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-slate-100">{formatPrice(currentPoint.priceA)}</span>
                <span className={`ml-1.5 text-[11px] font-mono ${pctA >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ({pctA >= 0 ? '+' : ''}{pctA.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* Stock B */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="font-bold text-white font-mono">{symbolB}:</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-slate-100">{formatPrice(currentPoint.priceB)}</span>
                <span className={`ml-1.5 text-[11px] font-mono ${pctB >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ({pctB >= 0 ? '+' : ''}{pctB.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* Relative spread divergence */}
            <div className="mt-2 pt-1.5 border-t border-slate-800 flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Normalized Spread:</span>
              <span className={`font-mono font-bold ${(pctA - pctB) >= 0 ? 'text-cyan-400' : 'text-emerald-400'}`}>
                {(pctA - pctB) >= 0 ? `+${(pctA - pctB).toFixed(2)}% (${symbolA} leads)` : `${(pctA - pctB).toFixed(2)}% (${symbolB} leads)`}
              </span>
            </div>

            {/* Instant Z-Score on this date */}
            {z !== null && z !== undefined && (
              <div className="mt-1 pt-1 border-t border-slate-800 flex justify-between items-center text-[11px]">
                <span className="text-purple-300 font-semibold">Z-Score Deviation:</span>
                <span className={`font-mono font-bold ${z >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)}σ
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for Bottom Z-Score Subchart
  const CustomZScoreTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const pt = payload[0].payload as AlignedDataPoint;
      const z = pt.zScore;
      if (z === null || z === undefined) return null;

      let signalText = 'Neutral Range';
      let signalColor = 'text-slate-300';
      if (z >= 2.0) {
        signalText = `Extreme Overvaluation (+${z.toFixed(2)}σ) → Short ${symbolA} / Long ${symbolB}`;
        signalColor = 'text-rose-400 font-bold';
      } else if (z <= -2.0) {
        signalText = `Extreme Undervaluation (${z.toFixed(2)}σ) → Long ${symbolA} / Short ${symbolB}`;
        signalColor = 'text-emerald-400 font-bold';
      } else if (Math.abs(z) <= 0.5) {
        signalText = `Mean Reversion reached (${z >= 0 ? '+' : ''}${z.toFixed(2)}σ)`;
        signalColor = 'text-cyan-300';
      }

      return (
        <div className="bg-slate-950/95 border border-purple-500/40 p-3 rounded-xl shadow-2xl backdrop-blur text-xs z-50 min-w-[210px]">
          <div className="font-mono text-slate-400 border-b border-slate-800 pb-1 mb-1 flex justify-between items-center">
            <span>{pt.date}</span>
            <span className="font-bold text-purple-300 font-mono">Z-Score ({lookbackPeriod} bars)</span>
          </div>
          <div className="flex justify-between items-center my-1">
            <span className="text-slate-300 font-semibold">Z-Score Statistical Deviation:</span>
            <span className={`font-mono font-extrabold text-sm ${z >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)} σ
            </span>
          </div>
          <div className={`mt-1 pt-1 border-t border-slate-800 text-[11px] ${signalColor}`}>
            {signalText}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="comparative-price-chart-container" className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header of the chart with Absolute Live Prices on the Top Right */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-3.5 border-b border-slate-800/80">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Normalized Price Performance ({symbolA} vs {symbolB})
            </h2>
            <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
              Base = 100
            </span>
            {isLiveFeedActive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live 1s Feed ({timeframe.toUpperCase()})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                Paused ({timeframe.toUpperCase()})
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized price series revealing divergence, convergence, and relative strength
          </p>
        </div>

        {/* TOP-RIGHT LIVE ABSOLUTE PRICES + CONTROLS BAR */}
        <div className="flex flex-wrap items-center gap-2.5 self-stretch lg:self-auto justify-between lg:justify-end">
          
          {/* LIVE ABSOLUTE PRICE ASSET A */}
          <div 
            id="live-price-card-a"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 ${
              flashA === 'UP'
                ? 'bg-emerald-950/80 border-emerald-500 shadow-md shadow-emerald-500/20'
                : flashA === 'DOWN'
                ? 'bg-rose-950/80 border-rose-500 shadow-md shadow-rose-500/20'
                : 'bg-slate-800/90 border-slate-700/80 hover:border-cyan-500/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="font-mono font-extrabold text-xs text-cyan-300">{symbolA}:</span>
            </div>
            <div className="text-right">
              <div className="font-mono font-extrabold text-xs sm:text-sm text-white tracking-tight">
                {formatPrice(priceA)}
              </div>
              <div className="flex items-center justify-end gap-1 text-[10px] font-mono leading-none">
                <span className={changePctA >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {changePctA >= 0 ? '+' : ''}{changePctA.toFixed(2)}%
                </span>
                <span className="text-slate-500">|</span>
                <span className={changeDollarA >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {changeDollarA >= 0 ? '+' : ''}{formatPrice(Math.abs(changeDollarA))}
                </span>
              </div>
            </div>
          </div>

          {/* LIVE ABSOLUTE PRICE ASSET B */}
          <div 
            id="live-price-card-b"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 ${
              flashB === 'UP'
                ? 'bg-emerald-950/80 border-emerald-500 shadow-md shadow-emerald-500/20'
                : flashB === 'DOWN'
                ? 'bg-rose-950/80 border-rose-500 shadow-md shadow-rose-500/20'
                : 'bg-slate-800/90 border-slate-700/80 hover:border-emerald-500/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono font-extrabold text-xs text-emerald-300">{symbolB}:</span>
            </div>
            <div className="text-right">
              <div className="font-mono font-extrabold text-xs sm:text-sm text-white tracking-tight">
                {formatPrice(priceB)}
              </div>
              <div className="flex items-center justify-end gap-1 text-[10px] font-mono leading-none">
                <span className={changePctB >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {changePctB >= 0 ? '+' : ''}{changePctB.toFixed(2)}%
                </span>
                <span className="text-slate-500">|</span>
                <span className={changeDollarB >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {changeDollarB >= 0 ? '+' : ''}{formatPrice(Math.abs(changeDollarB))}
                </span>
              </div>
            </div>
          </div>

          {/* Subchart Toggle Button */}
          <button
            id="btn-toggle-comparative-zscore"
            type="button"
            onClick={() => setShowZScoreSubchart(!showZScoreSubchart)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
              showZScoreSubchart
                ? 'bg-purple-500 text-slate-950 hover:bg-purple-400 ring-1 ring-purple-400/50 font-extrabold'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700'
            }`}
            title="Toggle the synchronized Z-score subchart"
          >
            {showZScoreSubchart ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{showZScoreSubchart ? 'Z-Score Subchart' : '+ Z-Score'}</span>
          </button>

          {/* Mode Switcher: Normalized 100 vs Dual Currency Axis */}
          <div className="flex items-center gap-0.5 bg-slate-800 p-0.5 rounded-xl border border-slate-700">
            <button
              id="btn-mode-normalized"
              type="button"
              onClick={() => setChartMode('NORMALIZED')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                chartMode === 'NORMALIZED'
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Norm (100)
            </button>
            <button
              id="btn-mode-dual"
              type="button"
              onClick={() => setChartMode('DUAL_AXIS')}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                chartMode === 'DUAL_AXIS'
                  ? 'bg-slate-700 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Price ($)
            </button>
          </div>
        </div>
      </div>

      {/* TOP CHART: Comparative Stock Price Lines */}
      <div className={showZScoreSubchart ? "h-[250px] w-full" : "h-[360px] w-full"}>
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'NORMALIZED' ? (
            <LineChart 
              syncId="comparative-price-zscore-sync"
              data={data} 
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
              
              {/* If subchart is active, hide X-axis on top chart for clean vertical alignment */}
              <XAxis 
                dataKey="date" 
                hide={showZScoreSubchart}
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  if (parts.length >= 3) return `${parts[1]}/${parts[2]}`;
                  return val;
                }}
                minTickGap={30}
              />
              
              <YAxis 
                domain={['auto', 'auto']}
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => `${val.toFixed(0)}`}
              />

              <Tooltip content={<CustomPriceTooltip />} />
              
              <ReferenceLine y={100} stroke="#64748b" strokeDasharray="4 4" label={{ value: 'Start Base (100)', fill: '#64748b', fontSize: 10, position: 'insideTopLeft' }} />

              <Line
                type="monotone"
                dataKey="normPriceA"
                name={`${symbolA} (Base 100)`}
                stroke="#22d3ee"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: '#22d3ee', stroke: '#083344', strokeWidth: 2 }}
              />

              <Line
                type="monotone"
                dataKey="normPriceB"
                name={`${symbolB} (Base 100)`}
                stroke="#10b981"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: '#10b981', stroke: '#064e3b', strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <LineChart 
              syncId="comparative-price-zscore-sync"
              data={data} 
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
              
              <XAxis 
                dataKey="date" 
                hide={showZScoreSubchart}
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  if (parts.length >= 3) return `${parts[1]}/${parts[2]}`;
                  return val;
                }}
                minTickGap={30}
              />
              
              {/* Left Y Axis for Stock A */}
              <YAxis 
                yAxisId="left"
                domain={['auto', 'auto']}
                stroke="#22d3ee" 
                tick={{ fill: '#22d3ee', fontSize: 11 }}
                tickFormatter={(val) => `$${val.toFixed(0)}`}
              />

              {/* Right Y Axis for Stock B */}
              <YAxis 
                yAxisId="right"
                orientation="right"
                domain={['auto', 'auto']}
                stroke="#10b981" 
                tick={{ fill: '#10b981', fontSize: 11 }}
                tickFormatter={(val) => `$${val.toFixed(0)}`}
              />

              <Tooltip content={<CustomPriceTooltip />} />

              <Line
                yAxisId="left"
                type="monotone"
                dataKey="priceA"
                name={`${symbolA} ($)`}
                stroke="#22d3ee"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: '#22d3ee' }}
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="priceB"
                name={`${symbolB} ($)`}
                stroke="#10b981"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: '#10b981' }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* BOTTOM SUBCHART: SYNCHRONIZED Z-SCORE CHART (SAME X-AXIS / DATES) */}
      {showZScoreSubchart && (
        <div className="h-[175px] w-full pt-2 border-t border-slate-800/80">
          <div className="text-[11px] font-semibold text-purple-300 mb-1 flex justify-between items-center px-1">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              Z-Score Statistical Deviation ({lookbackPeriod} Bars Lookback) • Direct Synchronized Window
            </span>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-rose-400 font-bold">+2σ Short {symbolA} / Long {symbolB}</span>
              <span className="text-slate-500">|</span>
              <span className="text-emerald-400 font-bold">-2σ Long {symbolA} / Short {symbolB}</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart 
              syncId="comparative-price-zscore-sync"
              data={data} 
              margin={{ top: 5, right: 10, left: -10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} vertical={false} />
              
              {/* Synchronized X-Axis dates */}
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  if (parts.length >= 3) return `${parts[1]}/${parts[2]}`;
                  return val;
                }}
                minTickGap={25}
              />

              <YAxis 
                domain={[-3.5, 3.5]}
                ticks={[-3, -2, -1, 0, 1, 2, 3]}
                stroke="#64748b" 
                tick={{ fill: '#c084fc', fontSize: 10 }}
                tickFormatter={(val) => `${val >= 0 ? '+' : ''}${val}σ`}
              />

              <Tooltip content={<CustomZScoreTooltip />} />

              {/* Overbought threshold +2σ (Short Signal) */}
              <ReferenceLine 
                y={2} 
                stroke="#ef4444" 
                strokeDasharray="4 4" 
                strokeWidth={1.5}
              />

              {/* +1σ Line */}
              <ReferenceLine 
                y={1} 
                stroke="#ef4444" 
                strokeDasharray="2 2" 
                strokeOpacity={0.4}
              />

              {/* Mean / 0 Equilibrium Line */}
              <ReferenceLine 
                y={0} 
                stroke="#94a3b8" 
                strokeWidth={1.2} 
              />

              {/* -1σ Line */}
              <ReferenceLine 
                y={-1} 
                stroke="#10b981" 
                strokeDasharray="2 2" 
                strokeOpacity={0.4}
              />

              {/* Oversold threshold -2σ (Long Signal) */}
              <ReferenceLine 
                y={-2} 
                stroke="#10b981" 
                strokeDasharray="4 4" 
                strokeWidth={1.5}
              />

              {/* Z-Score Line */}
              <Line
                type="monotone"
                dataKey="zScore"
                name="Z-Score"
                stroke="#c084fc"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: '#e879f9' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend & Summary Info below chart */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-800 text-xs">
        {/* Stock A summary */}
        <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
            <div>
              <span className="font-bold text-white font-mono">{symbolA}</span>
              <span className="text-[10px] text-slate-400 block">{formatPrice(priceA)}</span>
            </div>
          </div>
          <div className={`font-mono font-bold ${returnA >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {returnA >= 0 ? `+${returnA.toFixed(2)}%` : `${returnA.toFixed(2)}%`}
          </div>
        </div>

        {/* Stock B summary */}
        <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <div>
              <span className="font-bold text-white font-mono">{symbolB}</span>
              <span className="text-[10px] text-slate-400 block">{formatPrice(priceB)}</span>
            </div>
          </div>
          <div className={`font-mono font-bold ${returnB >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {returnB >= 0 ? `+${returnB.toFixed(2)}%` : `${returnB.toFixed(2)}%`}
          </div>
        </div>

        {/* Spread Delta */}
        <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div>
            <span className="text-slate-400 font-medium">Relative Divergence:</span>
            <span className="text-[10px] text-slate-500 block">Performance differential</span>
          </div>
          <div className={`font-mono font-bold text-sm ${spreadDelta >= 0 ? 'text-cyan-400' : 'text-emerald-400'}`}>
            {spreadDelta >= 0 ? `+${spreadDelta.toFixed(2)}%` : `${spreadDelta.toFixed(2)}%`}
          </div>
        </div>

        {/* Actuele Z-Score Indicator */}
        <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div>
            <span className="text-purple-300 font-medium flex items-center gap-1">
              <Activity className="w-3 h-3 text-purple-400" />
              Current Z-Score:
            </span>
            <span className="text-[10px] text-slate-400 block">{lookbackPeriod} bars window</span>
          </div>
          <div className={`font-mono font-bold text-sm ${activeZ >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {activeZ >= 0 ? `+${activeZ.toFixed(2)}` : activeZ.toFixed(2)}σ
          </div>
        </div>
      </div>
    </div>
  );
};
