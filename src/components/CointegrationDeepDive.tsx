import React from 'react';
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid
} from 'recharts';
import { CointegrationResult, AlignedDataPoint } from '../types';
import { ShieldCheck, AlertTriangle, CheckCircle2, TrendingUp, BookOpen } from 'lucide-react';

interface CointegrationDeepDiveProps {
  cointegration: CointegrationResult;
  symbolA: string;
  symbolB: string;
  data: AlignedDataPoint[];
}

export const CointegrationDeepDive: React.FC<CointegrationDeepDiveProps> = ({
  cointegration,
  symbolA,
  symbolB,
  data
}) => {
  const { isCointegrated, pValue, tStat, criticalValues, alpha, beta, rSquared, correlation, halfLifeDays, stationarityConfidence } = cointegration;

  // Prepare scatter data for regression plot
  const scatterPoints = data.map(d => ({
    x: d.priceB,
    y: d.priceA,
    date: d.date
  }));

  // Min and max for linear regression line
  const minX = Math.min(...scatterPoints.map(p => p.x));
  const maxX = Math.max(...scatterPoints.map(p => p.x));

  return (
    <div id="cointegration-analysis-section" className="space-y-6">
      {/* Top Banner Status */}
      <div className={`p-5 rounded-2xl border ${
        isCointegrated 
          ? 'bg-emerald-950/40 border-emerald-500/40' 
          : 'bg-amber-950/30 border-amber-500/40'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`p-3 rounded-xl shrink-0 ${
              isCointegrated ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
            }`}>
              {isCointegrated ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">
                  {isCointegrated
                    ? `Statistically Cointegrated Pair (p = ${pValue})`
                    : `No Statistical Cointegration (p = ${pValue})`}
                </h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  isCointegrated ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {isCointegrated ? 'Suitable for Pair Trading' : 'Elevated Risk'}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {isCointegrated
                  ? `The null hypothesis of a unit root is rejected with ${pValue < 0.01 ? '>99%' : '>95%'} statistical confidence. The price spread exhibits stationary mean-reverting behavior.`
                  : `The p-value (${pValue}) exceeds the standard 0.05 critical significance threshold. The spread may drift without bound.`}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Confidence</span>
            <span className={`font-mono font-black text-xl ${isCointegrated ? 'text-emerald-400' : 'text-amber-400'}`}>
              {stationarityConfidence}
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Statistical Test Diagnostic Table & OLS Scatter Plot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: ADF Diagnostic Table & Parameters */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Engle-Granger ADF Diagnostic
            </h4>
            <span className="text-[11px] font-mono text-slate-400">N = {data.length} observations</span>
          </div>

          {/* Test Table */}
          <div className="overflow-hidden rounded-xl border border-slate-800 text-xs">
            <table className="w-full text-left divide-y divide-slate-800">
              <thead className="bg-slate-800/80 text-slate-300 font-semibold">
                <tr>
                  <th className="px-3.5 py-2.5">Statistical Parameter</th>
                  <th className="px-3.5 py-2.5 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                <tr className="bg-slate-900/50">
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">Computed P-Value</td>
                  <td className={`px-3.5 py-2 text-right font-bold ${pValue < 0.05 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {pValue}
                  </td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">ADF Test Statistic (t-stat)</td>
                  <td className="px-3.5 py-2 text-right font-bold text-white">{tStat}</td>
                </tr>
                <tr className="bg-slate-900/50">
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">1% Critical Value (MacKinnon)</td>
                  <td className="px-3.5 py-2 text-right text-slate-400">{criticalValues.p1}</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">5% Critical Value (Benchmark)</td>
                  <td className="px-3.5 py-2 text-right text-cyan-400 font-bold">{criticalValues.p5}</td>
                </tr>
                <tr className="bg-slate-900/50">
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">10% Critical Value</td>
                  <td className="px-3.5 py-2 text-right text-slate-400">{criticalValues.p10}</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">Hedge Ratio (OLS Beta β)</td>
                  <td className="px-3.5 py-2 text-right font-bold text-purple-400">{beta}</td>
                </tr>
                <tr className="bg-slate-900/50">
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">OLS Intercept (Alpha α)</td>
                  <td className="px-3.5 py-2 text-right text-slate-300">{alpha}</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">Correlation Coefficient (r)</td>
                  <td className="px-3.5 py-2 text-right text-slate-300 font-bold">{correlation}</td>
                </tr>
                <tr className="bg-slate-900/50">
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">Coefficient of Determination (R²)</td>
                  <td className="px-3.5 py-2 text-right text-slate-300">{(rSquared * 100).toFixed(1)}%</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2 text-slate-400 font-sans font-medium">Mean Reversion Half-Life (t½)</td>
                  <td className="px-3.5 py-2 text-right text-amber-400 font-bold">{halfLifeDays > 0 ? `${halfLifeDays} bars` : 'Non-stationary'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800 text-xs text-slate-400">
            <span className="font-semibold text-slate-200 block mb-0.5">Decision Criterion:</span>
            When <strong className="text-white">t-stat &lt; 5% Critical Value ({criticalValues.p5})</strong>, the p-value is &lt; 0.05 and the asset pair is statistically cointegrated.
          </div>
        </div>

        {/* Right column: OLS Scatter Regression Plot */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                OLS Linear Regression ({symbolA} vs {symbolB})
              </h4>
              <p className="text-xs text-slate-400">
                Regression Equation: <span className="font-mono text-purple-300">{symbolA} = {alpha} + ({beta} × {symbolB})</span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">R² Fit</span>
              <span className="font-mono font-bold text-sm text-cyan-400">{(rSquared * 100).toFixed(1)}%</span>
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name={symbolB} 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v) => `$${v.toFixed(0)}`}
                  label={{ value: `${symbolB} Price ($)`, position: 'insideBottom', offset: -5, fill: '#10b981', fontSize: 11 }}
                />

                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name={symbolA} 
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(v) => `$${v.toFixed(0)}`}
                  label={{ value: `${symbolA} Price ($)`, angle: -90, position: 'insideLeft', fill: '#22d3ee', fontSize: 11 }}
                />

                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const dataPt = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-700 p-2.5 rounded-lg text-xs font-mono">
                          <div className="text-slate-400">{dataPt.date}</div>
                          <div className="text-emerald-400">{symbolB}: ${dataPt.x?.toFixed(2)}</div>
                          <div className="text-cyan-400">{symbolA}: ${dataPt.y?.toFixed(2)}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />

                {/* Scatter Datapoints */}
                <Scatter 
                  name="Historical Prices" 
                  data={scatterPoints} 
                  fill="#06b6d4" 
                  opacity={0.6}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Points clustered closely along the regression line indicate high structural linearity.</span>
            <span className="font-mono text-purple-400 font-semibold">β = {beta}</span>
          </div>
        </div>
      </div>

      {/* Educational Quant Guide: Cointegration vs Correlation */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <h4 className="font-bold text-white text-base flex items-center gap-2 mb-3">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          Why Cointegration is Vital for Statistical Arbitrage (vs. Correlation)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60">
            <h5 className="font-bold text-cyan-400 text-sm mb-1.5 flex items-center gap-1.5">
              1. Correlation (Short-Term Direction)
            </h5>
            <p className="text-slate-300 leading-relaxed">
              Correlation measures whether two assets move in the same direction on a day-to-day basis. However, two assets can have 90%+ correlation while permanently drifting apart over time.
            </p>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60">
            <h5 className="font-bold text-emerald-400 text-sm mb-1.5 flex items-center gap-1.5">
              2. Cointegration (Long-Term Equilibrium)
            </h5>
            <p className="text-slate-300 leading-relaxed">
              Cointegration proves that the linear combination of two price series (the spread residual) is <strong>stationary</strong>. This provides an invisible tether: when prices diverge, they are statistically expected to revert to the historical mean.
            </p>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60">
            <h5 className="font-bold text-purple-400 text-sm mb-1.5 flex items-center gap-1.5">
              3. Z-Score &amp; Entry Signals
            </h5>
            <p className="text-slate-300 leading-relaxed">
              The <strong>P-score (p &lt; 0.05)</strong> validates that the pair is statistically mean-reverting. The <strong>Z-score</strong> then identifies extreme statistical mispricings (|Z| &ge; 2.0&sigma;) to trigger actionable market-neutral trades.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
