import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine,
  Area,
  ComposedChart
} from 'recharts';
import { AlignedDataPoint } from '../types';
import { Layers, Activity, Sliders, Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react';

interface RatioAndSpreadChartProps {
  data: AlignedDataPoint[];
  symbolA: string;
  symbolB: string;
  spreadType: 'RATIO' | 'RESIDUAL';
  hedgeRatio: number;
  olsAlpha: number;
  lookbackPeriod?: number;
  currentZ?: number;
}

export const RatioAndSpreadChart: React.FC<RatioAndSpreadChartProps> = ({
  data,
  symbolA,
  symbolB,
  spreadType,
  hedgeRatio,
  olsAlpha,
  lookbackPeriod = 30,
  currentZ
}) => {
  // Toggle state for the integrated Z-score sub-chart (enabled by default so user immediately sees it)
  const [showZScoreSubchart, setShowZScoreSubchart] = useState<boolean>(true);
  const [displayMode, setDisplayMode] = useState<'SPLIT' | 'OVERLAY'>('SPLIT');

  if (!data || data.length === 0) return null;

  const dataKey = spreadType === 'RATIO' ? 'priceRatio' : 'residualSpread';
  const title = spreadType === 'RATIO' 
    ? `Price Ratio (${symbolA} / ${symbolB})`
    : `OLS Residual Spread (${symbolA} - [${olsAlpha.toFixed(2)} + ${hedgeRatio.toFixed(2)} × ${symbolB}])`;

  const latestPoint = data[data.length - 1];
  const activeZ = currentZ ?? latestPoint?.zScore ?? 0;

  // Custom Ratio Tooltip
  const CustomRatioTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const pt = payload[0].payload as AlignedDataPoint;
      const val = spreadType === 'RATIO' ? pt.priceRatio : pt.residualSpread;
      const mean = pt.meanRatio;
      const u2 = pt.upperBand2;
      const l2 = pt.lowerBand2;
      const z = pt.zScore;

      return (
        <div className="bg-slate-950/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur text-xs z-50 min-w-[210px]">
          <div className="font-mono text-slate-400 border-b border-slate-800 pb-1 mb-1.5 flex justify-between items-center">
            <span>{pt.date}</span>
            <span className="font-bold text-white font-mono">{symbolA}/{symbolB}</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-slate-300 font-semibold">{spreadType === 'RATIO' ? 'Current Ratio:' : 'Current Spread:'}</span>
              <span className="font-mono font-bold text-cyan-400">{val.toFixed(4)}</span>
            </div>
            {mean !== null && (
              <div className="flex justify-between items-center text-slate-400">
                <span>Mean:</span>
                <span className="font-mono text-amber-300">{mean.toFixed(4)}</span>
              </div>
            )}
            {u2 !== null && l2 !== null && (
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                <span>±2σ Bands:</span>
                <span className="font-mono text-slate-300">{l2.toFixed(3)} - {u2.toFixed(3)}</span>
              </div>
            )}
            {z !== null && (
              <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-800 font-semibold">
                <span className="text-purple-300">Z-Score on this date:</span>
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

  // Custom Z-Score Tooltip for the synchronized bottom chart
  const CustomZSubchartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const pt = payload[0].payload as AlignedDataPoint;
      const z = pt.zScore;
      if (z === null || z === undefined) return null;

      let signalText = 'Neutral';
      let signalColor = 'text-slate-300';
      if (z >= 2.0) {
        signalText = `Overvalued (+${z.toFixed(2)}σ) → Short ${symbolA} / Long ${symbolB}`;
        signalColor = 'text-rose-400';
      } else if (z <= -2.0) {
        signalText = `Undervalued (${z.toFixed(2)}σ) → Long ${symbolA} / Short ${symbolB}`;
        signalColor = 'text-emerald-400';
      } else if (Math.abs(z) <= 0.5) {
        signalText = `Mean Reversion reached (${z.toFixed(2)}σ)`;
        signalColor = 'text-cyan-300';
      }

      return (
        <div className="bg-slate-950/95 border border-purple-500/40 p-3 rounded-xl shadow-2xl backdrop-blur text-xs z-50 min-w-[210px]">
          <div className="font-mono text-slate-400 border-b border-slate-800 pb-1 mb-1.5 flex justify-between items-center">
            <span>{pt.date}</span>
            <span className="font-bold text-purple-300 font-mono">Z-Score ({lookbackPeriod} bars)</span>
          </div>
          <div className="flex justify-between items-center my-1">
            <span className="text-slate-300 font-semibold">Z-Score Deviation:</span>
            <span className={`font-mono font-extrabold text-sm ${z >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)} σ
            </span>
          </div>
          <div className={`mt-1 pt-1 border-t border-slate-800 font-medium text-[11px] ${signalColor}`}>
            {signalText}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="ratio-spread-chart-panel" className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header with Title and Toggle Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              {title}
            </h3>
            {showZScoreSubchart && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                <Activity className="w-3 h-3 text-purple-400" />
                Synchronous Z-Score Active
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {spreadType === 'RATIO'
              ? `Direct price quotient between ${symbolA} and ${symbolB} with ±2σ Bollinger bands`
              : `Spread residuals after OLS linear regression with beta (${hedgeRatio.toFixed(3)})`}
          </p>
        </div>

        {/* Action Controls: Toggle Z-Score Subgrafiek */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Main Toggle Button */}
          <button
            id="btn-toggle-zscore-subchart"
            type="button"
            onClick={() => setShowZScoreSubchart(!showZScoreSubchart)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
              showZScoreSubchart
                ? 'bg-purple-500 text-slate-950 hover:bg-purple-400 ring-2 ring-purple-400/30'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700'
            }`}
            title="Toggle the integrated synchronized Z-score subchart"
          >
            {showZScoreSubchart ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showZScoreSubchart ? '✓ Z-Score Visible Below' : '+ Show Z-Score Below'}</span>
          </button>

          {/* Mode Switcher when Z-Score is on */}
          {showZScoreSubchart && (
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setDisplayMode('SPLIT')}
                className={`px-2.5 py-1 rounded font-semibold transition ${
                  displayMode === 'SPLIT'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Two synchronous charts vertically stacked with identical X-axis dates"
              >
                Split (2 Panels)
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('OVERLAY')}
                className={`px-2.5 py-1 rounded font-semibold transition ${
                  displayMode === 'OVERLAY'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Dual Y-axis in single composite chart"
              >
                Dual Y-Axis
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Legend Information Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-950/60 px-3.5 py-2 rounded-xl border border-slate-800/80">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
            <span className="w-3 h-0.5 bg-cyan-400 rounded-full" /> {spreadType === 'RATIO' ? 'Price Ratio (A/B)' : 'Residual Spread'}
          </span>
          <span className="flex items-center gap-1.5 text-amber-400 font-medium">
            <span className="w-3 h-0.5 bg-amber-400 rounded-full" /> Rolling Mean
          </span>
          <span className="flex items-center gap-1.5 text-rose-400 font-medium">
            <span className="w-3 h-0.5 border-t border-dashed border-rose-400" /> +2σ Band
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="w-3 h-0.5 border-t border-dashed border-emerald-400" /> -2σ Band
          </span>
        </div>

        {showZScoreSubchart && (
          <div className="flex items-center gap-3 text-purple-300">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Z-Score Curve ({lookbackPeriod} bars)
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Current: <strong className={activeZ >= 0 ? 'text-rose-400' : 'text-emerald-400'}>{activeZ >= 0 ? `+${activeZ.toFixed(2)}` : activeZ.toFixed(2)}σ</strong>
            </span>
          </div>
        )}
      </div>

      {/* CHART SECTION: Depending on Mode */}
      {showZScoreSubchart && displayMode === 'SPLIT' ? (
        /* ------------------------------------------------------------- */
        /* OPTION A: SYNCHRONIZED SPLIT CHARTS (SAME X-AXIS / DATES)    */
        /* ------------------------------------------------------------- */
        <div className="space-y-2">
          {/* Top Chart: Koersverhouding / Ratio */}
          <div className="h-[240px] w-full">
            <div className="text-[11px] font-semibold text-slate-400 mb-1 flex justify-between items-center px-1">
              <span>Top: {spreadType === 'RATIO' ? 'Price Ratio' : 'OLS Residual Spread'}</span>
              <span className="text-slate-500 font-mono">Hover to inspect synced data points</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart 
                syncId="ratio-zscore-synchronized"
                data={data} 
                margin={{ top: 5, right: 15, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                
                <XAxis 
                  dataKey="date" 
                  hide={true} // Hide X-axis on top chart to cleanly stack above bottom chart
                />

                <YAxis 
                  domain={['auto', 'auto']}
                  stroke="#64748b" 
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(val) => val.toFixed(2)}
                />

                <Tooltip content={<CustomRatioTooltip />} />

                {/* Upper 2σ Band */}
                <Line
                  type="monotone"
                  dataKey="upperBand2"
                  name="+2σ Band"
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  dot={false}
                />

                {/* Mean */}
                <Line
                  type="monotone"
                  dataKey="meanRatio"
                  name="Rolling Mean"
                  stroke="#fbbf24"
                  strokeWidth={1.5}
                  dot={false}
                />

                {/* Lower 2σ Band */}
                <Line
                  type="monotone"
                  dataKey="lowerBand2"
                  name="-2σ Band"
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  dot={false}
                />

                {/* Main Price Ratio Line */}
                <Line
                  type="monotone"
                  dataKey={dataKey}
                  name={spreadType === 'RATIO' ? 'Price Ratio' : 'Residual Spread'}
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5, fill: '#22d3ee' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Chart: Z-Score Subchart with IDENTICAL X-Axis */}
          <div className="h-[170px] w-full pt-1 border-t border-slate-800">
            <div className="text-[11px] font-semibold text-purple-300 mb-1 flex justify-between items-center px-1">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-purple-400" />
                Bottom: Z-Score ({lookbackPeriod} Bars Lookback) Synchronized
              </span>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="text-rose-400 font-bold">+2σ Short</span>
                <span className="text-slate-500">|</span>
                <span className="text-emerald-400 font-bold">-2σ Long</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart 
                syncId="ratio-zscore-synchronized"
                data={data} 
                margin={{ top: 5, right: 15, left: -10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} vertical={false} />
                
                {/* Identical X-Axis dates */}
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b" 
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(val) => {
                    const parts = val.split('-');
                    return `${parts[1]}/${parts[2]}`;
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

                <Tooltip content={<CustomZSubchartTooltip />} />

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
                  activeDot={{ r: 5, fill: '#e879f9' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : showZScoreSubchart && displayMode === 'OVERLAY' ? (
        /* ------------------------------------------------------------- */
        /* OPTION B: DUAL-AXIS OVERLAY IN A SINGLE COMPOSITE CHART       */
        /* ------------------------------------------------------------- */
        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
              
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  return `${parts[1]}/${parts[2]}`;
                }}
                minTickGap={30}
              />

              {/* Left Y-Axis: Ratio / Spread */}
              <YAxis 
                yAxisId="left"
                domain={['auto', 'auto']}
                stroke="#06b6d4" 
                tick={{ fill: '#22d3ee', fontSize: 11 }}
                tickFormatter={(val) => val.toFixed(2)}
              />

              {/* Right Y-Axis: Z-Score */}
              <YAxis 
                yAxisId="right"
                orientation="right"
                domain={[-3.5, 3.5]}
                ticks={[-3, -2, -1, 0, 1, 2, 3]}
                stroke="#c084fc" 
                tick={{ fill: '#c084fc', fontSize: 11 }}
                tickFormatter={(val) => `${val >= 0 ? '+' : ''}${val}σ`}
              />

              <Tooltip content={<CustomRatioTooltip />} />

              {/* Thresholds on Right Axis */}
              <ReferenceLine yAxisId="right" y={2} stroke="#ef4444" strokeDasharray="3 3" strokeOpacity={0.7} />
              <ReferenceLine yAxisId="right" y={0} stroke="#94a3b8" strokeOpacity={0.5} />
              <ReferenceLine yAxisId="right" y={-2} stroke="#10b981" strokeDasharray="3 3" strokeOpacity={0.7} />

              {/* Ratio / Spread Line on Left Axis */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey={dataKey}
                name={spreadType === 'RATIO' ? 'Price Ratio' : 'Residual Spread'}
                stroke="#06b6d4"
                strokeWidth={2}
                dot={false}
              />

              {/* Mean Line on Left Axis */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="meanRatio"
                name="Rolling Mean"
                stroke="#fbbf24"
                strokeWidth={1.5}
                strokeDasharray="2 2"
                dot={false}
              />

              {/* Z-Score Line on Right Axis */}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="zScore"
                name="Z-Score"
                stroke="#c084fc"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 6, fill: '#e879f9' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        /* ------------------------------------------------------------- */
        /* OPTION C: SINGLE RATIO CHART (SUBCHART TOGGLED OFF)           */
        /* ------------------------------------------------------------- */
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
              
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  return `${parts[1]}/${parts[2]}`;
                }}
                minTickGap={30}
              />

              <YAxis 
                domain={['auto', 'auto']}
                stroke="#64748b" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(val) => val.toFixed(2)}
              />

              <Tooltip content={<CustomRatioTooltip />} />

              {/* Upper 2σ Band */}
              <Line
                type="monotone"
                dataKey="upperBand2"
                name="+2σ Band"
                stroke="#ef4444"
                strokeDasharray="4 4"
                strokeWidth={1}
                dot={false}
              />

              {/* Mean */}
              <Line
                type="monotone"
                dataKey="meanRatio"
                name="Rolling Mean"
                stroke="#fbbf24"
                strokeWidth={1.5}
                dot={false}
              />

              {/* Lower 2σ Band */}
              <Line
                type="monotone"
                dataKey="lowerBand2"
                name="-2σ Band"
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1}
                dot={false}
              />

              {/* Main Value Line */}
              <Line
                type="monotone"
                dataKey={dataKey}
                name={spreadType === 'RATIO' ? 'Price Ratio' : 'Residual Spread'}
                stroke="#06b6d4"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#22d3ee' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
