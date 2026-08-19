import React from 'react';
import { 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Scale, 
  Clock, 
  Percent, 
  HelpCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';
import { StatisticalMetrics } from '../types';

interface MetricsCardsProps {
  symbolA: string;
  symbolB: string;
  metrics: StatisticalMetrics;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({
  symbolA,
  symbolB,
  metrics
}) => {
  const { currentZScore, cointegration, hedgeRatio, correlation, rSquared, currentRecommendation } = metrics;
  const { isCointegrated, pValue, tStat, criticalValues, halfLifeDays, stationarityConfidence } = cointegration;

  // Z-Score styling & position
  const isOverbought = currentZScore >= 2.0;
  const isOversold = currentZScore <= -2.0;
  const isNeutral = !isOverbought && !isOversold;

  let zScoreBadgeColor = 'bg-slate-800 text-slate-300 border-slate-700';
  let zScoreLabel = 'Normal Range (±1.5σ)';
  let zScoreGlow = '';

  if (isOverbought) {
    zScoreBadgeColor = 'bg-rose-500/15 text-rose-400 border-rose-500/40';
    zScoreLabel = 'Overvalued (Short A / Long B)';
    zScoreGlow = 'ring-1 ring-rose-500/30';
  } else if (isOversold) {
    zScoreBadgeColor = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';
    zScoreLabel = 'Undervalued (Long A / Short B)';
    zScoreGlow = 'ring-1 ring-emerald-500/30';
  }

  // Cointegration p-value styling
  // p < 0.01: Very Strong, p < 0.05: Strong (cointegrated), p >= 0.05: Not cointegrated
  let pScoreColor = 'text-amber-400';
  let pScoreBg = 'bg-amber-500/10 border-amber-500/30';
  let pScoreIcon = <AlertTriangle className="w-5 h-5 text-amber-400" />;

  if (pValue < 0.01) {
    pScoreColor = 'text-emerald-400';
    pScoreBg = 'bg-emerald-500/10 border-emerald-500/30';
    pScoreIcon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
  } else if (pValue < 0.05) {
    pScoreColor = 'text-emerald-400';
    pScoreBg = 'bg-emerald-500/10 border-emerald-500/30';
    pScoreIcon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
  }

  return (
    <div id="metrics-summary-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Actuele Z-Score Card */}
      <div 
        id="card-z-score" 
        className={`bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden transition-all ${zScoreGlow}`}
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400" />
              Current Z-Score
            </span>
            <span className="text-[11px] text-slate-400">
              Statistical deviation from mean
            </span>
          </div>
          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-mono font-bold ${zScoreBadgeColor}`}>
            {currentZScore > 0 ? `+${currentZScore}` : currentZScore} σ
          </span>
        </div>

        {/* Large Z-Score Value */}
        <div className="flex items-baseline gap-2 my-2">
          <span className="text-3xl font-black font-mono tracking-tight text-white">
            {currentZScore > 0 ? `+${currentZScore.toFixed(2)}` : currentZScore.toFixed(2)}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {currentZScore > 0 ? 'above mean' : 'below mean'}
          </span>
        </div>

        {/* Visual Z-Score Gauge Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden relative my-2">
          {/* Center marker */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-500 z-10" />
          {/* Threshold markers */}
          <div className="absolute left-[20%] top-0 bottom-0 w-0.5 bg-emerald-500/50" title="-2σ" />
          <div className="absolute left-[80%] top-0 bottom-0 w-0.5 bg-rose-500/50" title="+2σ" />
          
          {/* Fill indicator */}
          {currentZScore >= 0 ? (
            <div 
              className={`h-full absolute left-1/2 transition-all duration-500 ${
                currentZScore >= 2.0 ? 'bg-rose-500' : 'bg-cyan-500'
              }`}
              style={{ width: `${Math.min(50, (currentZScore / 4) * 50)}%` }}
            />
          ) : (
            <div 
              className={`h-full absolute right-1/2 transition-all duration-500 ${
                currentZScore <= -2.0 ? 'bg-emerald-500' : 'bg-cyan-500'
              }`}
              style={{ width: `${Math.min(50, (Math.abs(currentZScore) / 4) * 50)}%` }}
            />
          )}
        </div>

        <div className="text-[11px] font-medium text-slate-400 truncate mt-1">
          {zScoreLabel}
        </div>
      </div>

      {/* 2. Cointegratie & P-Score Card */}
      <div 
        id="card-p-score" 
        className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden"
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Cointegration P-Score
            </span>
            <span className="text-[11px] text-slate-400">
              Engle-Granger ADF Stationarity
            </span>
          </div>
          <div className="p-1 rounded-lg bg-slate-800">
            {pScoreIcon}
          </div>
        </div>

        {/* Large P-Value */}
        <div className="flex items-baseline gap-2 my-2">
          <span className={`text-3xl font-black font-mono tracking-tight ${pScoreColor}`}>
            p = {pValue < 0.001 ? '< 0.001' : pValue.toFixed(3)}
          </span>
          <span className="text-xs font-semibold text-slate-400">
            {isCointegrated ? '(p < 0.05 ✓)' : '(p ≥ 0.05 ✗)'}
          </span>
        </div>

        {/* Status Badge */}
        <div className={`text-xs px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5 ${pScoreBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isCointegrated ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span className="truncate">
            {isCointegrated ? 'Cointegrated (Statistically Robust)' : 'No Cointegration (Divergence Risk)'}
          </span>
        </div>

        <div className="text-[10px] text-slate-400 mt-2 flex justify-between">
          <span>ADF t-stat: <strong className="text-slate-300">{tStat}</strong></span>
          <span>5% Crit: <strong className="text-slate-300">{criticalValues.p5}</strong></span>
        </div>
      </div>

      {/* 3. Hedge Ratio (Beta) & Alpha Card */}
      <div 
        id="card-hedge-ratio" 
        className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden"
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-purple-400" />
              Hedge Ratio (β)
            </span>
            <span className="text-[11px] text-slate-400">
              OLS Regression Coefficient
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30 font-mono font-bold">
            β = {hedgeRatio.toFixed(3)}
          </span>
        </div>

        <div className="flex items-baseline gap-2 my-2">
          <span className="text-3xl font-black font-mono tracking-tight text-white">
            {hedgeRatio.toFixed(3)}
          </span>
          <span className="text-xs text-slate-400">
            {symbolB} per 1 {symbolA}
          </span>
        </div>

        <div className="bg-slate-800/80 rounded-xl p-2 text-[11px] text-slate-300 border border-slate-700/60 font-mono">
          Spread = {symbolA} - ({hedgeRatio.toFixed(2)} × {symbolB})
        </div>

        <div className="text-[10px] text-slate-400 mt-2 flex justify-between">
          <span>Correlation: <strong className="text-slate-300">{correlation.toFixed(2)}</strong></span>
          <span>R² Fit: <strong className="text-slate-300">{(rSquared * 100).toFixed(1)}%</strong></span>
        </div>
      </div>

      {/* 4. Halfwaardetijd & Trading Advies */}
      <div 
        id="card-half-life" 
        className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden"
      >
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              Half-Life (t½)
            </span>
            <span className="text-[11px] text-slate-400">
              Mean reversion velocity
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 font-mono font-bold">
            {halfLifeDays > 0 ? `${halfLifeDays} bars` : 'N/A'}
          </span>
        </div>

        <div className="flex items-baseline gap-2 my-2">
          <span className="text-3xl font-black font-mono tracking-tight text-white">
            {halfLifeDays > 0 ? `${halfLifeDays}` : '∞'}
          </span>
          <span className="text-xs text-slate-400">
            {halfLifeDays > 0 ? 'bars on average' : 'no reversion'}
          </span>
        </div>

        {/* Current Recommendation Signal */}
        <div className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
          currentRecommendation.action === 'LONG_A_SHORT_B'
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            : currentRecommendation.action === 'SHORT_A_LONG_B'
            ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            : 'bg-slate-800/80 border-slate-700 text-slate-300'
        }`}>
          {currentRecommendation.action === 'LONG_A_SHORT_B' && <ArrowUpRight className="w-4 h-4 shrink-0 text-emerald-400" />}
          {currentRecommendation.action === 'SHORT_A_LONG_B' && <ArrowDownRight className="w-4 h-4 shrink-0 text-rose-400" />}
          {currentRecommendation.action === 'NEUTRAL' && <Minus className="w-4 h-4 shrink-0 text-slate-400" />}
          <span className="truncate">{currentRecommendation.text}</span>
        </div>
      </div>
    </div>
  );
};
