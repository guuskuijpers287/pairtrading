import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import { AlignedDataPoint } from '../types';
import { Activity, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';

interface ZScoreChartProps {
  data: AlignedDataPoint[];
  symbolA: string;
  symbolB: string;
  lookbackPeriod: number;
  currentZ: number;
}

export const ZScoreChart: React.FC<ZScoreChartProps> = ({
  data,
  symbolA,
  symbolB,
  lookbackPeriod,
  currentZ
}) => {
  const chartData = data.filter(d => d.zScore !== null);

  if (chartData.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        Insufficient data points for {lookbackPeriod} bars lookback.
      </div>
    );
  }

  const CustomZTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const pt = payload[0].payload as AlignedDataPoint;
      const z = pt.zScore ?? 0;

      let status = 'Neutral';
      let statusColor = 'text-slate-300';
      if (z >= 2.0) {
        status = `Overvalued (+${z.toFixed(2)}σ) → Short ${symbolA} / Long ${symbolB}`;
        statusColor = 'text-rose-400';
      } else if (z <= -2.0) {
        status = `Undervalued (${z.toFixed(2)}σ) → Long ${symbolA} / Short ${symbolB}`;
        statusColor = 'text-emerald-400';
      } else if (Math.abs(z) <= 0.5) {
        status = `Equilibrium / Exit Level (${z.toFixed(2)}σ)`;
        statusColor = 'text-cyan-300';
      }

      return (
        <div className="bg-slate-950/95 border border-slate-700 p-3 rounded-xl shadow-2xl backdrop-blur text-xs z-50 min-w-[220px]">
          <div className="font-mono text-slate-400 border-b border-slate-800 pb-1 mb-1.5 flex justify-between">
            <span>{pt.date}</span>
            <span className="font-bold text-white font-mono">{symbolA}/{symbolB}</span>
          </div>
          <div className="flex items-center justify-between my-1">
            <span className="text-slate-300">Z-Score:</span>
            <span className={`font-mono font-black text-sm ${z >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)} σ
            </span>
          </div>
          <div className={`mt-1 pt-1 border-t border-slate-800 font-medium ${statusColor}`}>
            {status}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="z-score-chart-panel" className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-400" />
              Z-Score History &amp; Trading Bands ({lookbackPeriod} Bars Lookback)
            </h2>
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-mono font-bold ${
              currentZ >= 2.0 
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' 
                : currentZ <= -2.0 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}>
              Now: {currentZ >= 0 ? `+${currentZ.toFixed(2)}` : currentZ.toFixed(2)}σ
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Statistical trading signals trigger when the Z-score breaches ±2.0σ thresholds
          </p>
        </div>

        {/* Legend pills */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1 text-rose-400 font-medium bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
            <ArrowDownRight className="w-3.5 h-3.5" /> +2.0σ Short Threshold
          </span>
          <span className="flex items-center gap-1 text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            <ArrowUpRight className="w-3.5 h-3.5" /> -2.0σ Long Threshold
          </span>
        </div>
      </div>

      {/* Z-Score Canvas */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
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
              domain={[-3.5, 3.5]}
              stroke="#64748b" 
              ticks={[-3, -2, -1, 0, 1, 2, 3]}
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={(val) => `${val > 0 ? '+' : ''}${val}σ`}
            />

            <Tooltip content={<CustomZTooltip />} />

            {/* Center mean 0 */}
            <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={1.5} label={{ value: 'Mean (0.0σ)', fill: '#94a3b8', fontSize: 10, position: 'insideRight' }} />
            
            {/* Upper +2σ band */}
            <ReferenceLine y={2} stroke="#f43f5e" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: '+2.0σ (Short Spread)', fill: '#f43f5e', fontSize: 10, position: 'insideRight' }} />
            
            {/* Lower -2σ band */}
            <ReferenceLine y={-2} stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: '-2.0σ (Long Spread)', fill: '#10b981', fontSize: 10, position: 'insideRight' }} />

            {/* Extreme ±3σ bands */}
            <ReferenceLine y={3} stroke="#f43f5e" strokeDasharray="2 2" strokeWidth={1} opacity={0.5} label={{ value: '+3.0σ Extreme', fill: '#f43f5e', fontSize: 9, position: 'insideRight' }} />
            <ReferenceLine y={-3} stroke="#10b981" strokeDasharray="2 2" strokeWidth={1} opacity={0.5} label={{ value: '-3.0σ Extreme', fill: '#10b981', fontSize: 9, position: 'insideRight' }} />

            {/* Z-Score Line */}
            <Line
              type="monotone"
              dataKey="zScore"
              name="Z-Score"
              stroke="#a855f7"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#c084fc', stroke: '#581c87', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Guide explanation */}
      <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-400">
        <div className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-rose-400 mt-1 shrink-0" />
          <div>
            <strong className="text-slate-200 block">Z &gt; +2.0σ (Overbought)</strong>
            <span>{symbolA} is relatively expensive vs {symbolB}. Sell (short) {symbolA} and buy (long) {symbolB}.</span>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-cyan-400 mt-1 shrink-0" />
          <div>
            <strong className="text-slate-200 block">-0.5σ &lt; Z &lt; +0.5σ (Reversion)</strong>
            <span>Prices reverted to the historical mean. Close open positions for profit.</span>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
          <div>
            <strong className="text-slate-200 block">Z &lt; -2.0σ (Oversold)</strong>
            <span>{symbolA} is relatively cheap vs {symbolB}. Buy (long) {symbolA} and sell (short) {symbolB}.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
