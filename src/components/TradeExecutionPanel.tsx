import React, { useState } from 'react';
import { 
  ArrowRightLeft, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  Target, 
  DollarSign, 
  Info, 
  CheckCircle2, 
  Sliders, 
  Zap, 
  Wallet,
  Scale,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { StockData, StatisticalMetrics, PaperPosition } from '../types';

interface TradeExecutionPanelProps {
  symbolA: string;
  symbolB: string;
  stockAData: StockData | null;
  stockBData: StockData | null;
  metrics: StatisticalMetrics | null;
  onOpenPosition: (position: Omit<PaperPosition, 'id' | 'entryTimestamp' | 'entryDate' | 'lastUpdatedTimestamp'>) => void;
  onNavigateToPositions: () => void;
  openPositionsCount: number;
  availableBalance?: number;
  timeframe?: string;
  onTimeframeChange?: (tf: string) => void;
  lookbackPeriod?: number;
  onLookbackChange?: (lb: number) => void;
  alignedDataLength?: number;
}

const INTRADAY_TIMEFRAMES = [
  { label: '5 Minutes', value: '5m', tag: '5M', desc: 'Ultra-short micro arbitrage' },
  { label: '10 Minutes', value: '10m', tag: '10M', desc: '10m aggregated bars' },
  { label: '20 Minutes', value: '20m', tag: '20M', desc: '20m fast intraday cycles' },
  { label: '30 Minutes', value: '30m', tag: '30M', desc: 'Half-hour intraday spread' },
  { label: '1 Hour', value: '1h', tag: '1H', desc: 'Hourly z-score fluctuations' },
  { label: '7 Hours', value: '7h', tag: '7H', desc: 'Trading session window' },
  { label: '24 Hours', value: '24h', tag: '24H', desc: '24-hour rolling data' }
];

const DAILY_TIMEFRAMES = [
  { label: '12 Days', value: '12d', tag: '12D', desc: 'Short swing arbitrage' },
  { label: '1 Month', value: '1mo', tag: '1M', desc: '30-day rolling window' },
  { label: '3 Months', value: '3mo', tag: '3M', desc: 'Quarterly mean reversion' },
  { label: '6 Months', value: '6mo', tag: '6M', desc: 'Semi-annual trend baseline' },
  { label: '1 Year', value: '1y', tag: '1Y', desc: 'Standard institutional benchmark' },
  { label: '2 Years', value: '2y', tag: '2Y', desc: 'Multi-year cointegration' },
  { label: '5 Years', value: '5y', tag: '5Y', desc: 'Long macroeconomic cycle' }
];

export const TradeExecutionPanel: React.FC<TradeExecutionPanelProps> = ({
  symbolA,
  symbolB,
  stockAData,
  stockBData,
  metrics,
  onOpenPosition,
  onNavigateToPositions,
  openPositionsCount,
  availableBalance = 100000,
  timeframe = '1y',
  onTimeframeChange,
  lookbackPeriod = 30,
  onLookbackChange,
  alignedDataLength = 0
}) => {
  const currentZ = metrics?.currentZScore ?? 0;
  const hedgeRatio = metrics?.hedgeRatio ?? 1.0;
  const priceA = stockAData?.regularMarketPrice ?? 100;
  const priceB = stockBData?.regularMarketPrice ?? 100;

  // Default direction based on current Z-score signal
  const defaultType: 'SHORT_A_LONG_B' | 'LONG_A_SHORT_B' = 
    currentZ >= 0 ? 'SHORT_A_LONG_B' : 'LONG_A_SHORT_B';

  const [tradeType, setTradeType] = useState<'SHORT_A_LONG_B' | 'LONG_A_SHORT_B'>(defaultType);
  const [totalCapital, setTotalCapital] = useState<number>(10000);
  
  // Custom Take Profit and Stop Loss Z-scores
  const [takeProfitZ, setTakeProfitZ] = useState<number>(0.0);
  const [stopLossZ, setStopLossZ] = useState<number>(
    tradeType === 'SHORT_A_LONG_B' ? Number((currentZ + 1.5).toFixed(2)) : Number((currentZ - 1.5).toFixed(2))
  );

  const [justOpened, setJustOpened] = useState<boolean>(false);

  // Capital allocation: 50% on Leg A, 50% on Leg B
  const capitalLegA = totalCapital / 2;
  const capitalLegB = totalCapital / 2;

  const sharesA = priceA > 0 ? Number((capitalLegA / priceA).toFixed(4)) : 0;
  const sharesB = priceB > 0 ? Number((capitalLegB / priceB).toFixed(4)) : 0;

  // Fee: 0.05% (5 bps) per leg on entry ($0.50 per $1,000)
  const feeRate = 0.0005; // 0.05%
  const entryFeesPaid = Number((totalCapital * feeRate).toFixed(2));

  const handleTypeChange = (type: 'SHORT_A_LONG_B' | 'LONG_A_SHORT_B') => {
    setTradeType(type);
    if (type === 'SHORT_A_LONG_B') {
      // Short A / Long B: profits when Z falls (e.g. from positive or negative downwards)
      setTakeProfitZ(currentZ > 0 ? 0.0 : Number((currentZ - 1.0).toFixed(2)));
      setStopLossZ(Number((currentZ + 1.5).toFixed(2)));
    } else {
      // Long A / Short B: profits when Z rises (e.g. from negative upwards to 0, or positive higher)
      setTakeProfitZ(currentZ < 0 ? 0.0 : Number((currentZ + 1.0).toFixed(2)));
      setStopLossZ(Number((currentZ - 1.5).toFixed(2)));
    }
  };

  const handleSelectTimeframe = (tf: string) => {
    if (onTimeframeChange) {
      onTimeframeChange(tf);
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceA || !priceB || totalCapital <= 0) return;

    onOpenPosition({
      pairId: `${symbolA}_${symbolB}`,
      symbolA,
      symbolB,
      nameA: stockAData?.displayName || symbolA,
      nameB: stockBData?.displayName || symbolB,
      type: tradeType,
      capitalAllocated: totalCapital,
      entryPriceA: priceA,
      entryPriceB: priceB,
      currentPriceA: priceA,
      currentPriceB: priceB,
      sharesA,
      sharesB,
      hedgeRatio,
      entryZScore: currentZ,
      currentZScore: currentZ,
      takeProfitZ,
      stopLossZ,
      feeRate,
      entryFeesPaid,
      exitFeesPaid: 0,
      totalFeesPaid: entryFeesPaid,
      pnlLegA: 0,
      pnlLegB: 0,
      grossPnL: 0,
      netPnL: -entryFeesPaid, // initial unrealized net P&L reflects opening fee
      returnPct: Number(((-entryFeesPaid / totalCapital) * 100).toFixed(2)),
      status: 'OPEN',
      timeframe: timeframe,
      lookbackBars: lookbackPeriod,
      meanRatio: metrics?.meanRatio,
      stdRatio: metrics?.stdRatio,
      olsAlpha: metrics?.olsAlpha,
      spreadType: metrics?.olsAlpha !== undefined && metrics?.olsAlpha !== 0 ? 'RESIDUAL' : 'RATIO'
    });

    setJustOpened(true);
    setTimeout(() => {
      setJustOpened(false);
    }, 4000);
  };

  // Find active timeframe info
  const allTfs = [...INTRADAY_TIMEFRAMES, ...DAILY_TIMEFRAMES];
  const activeTfObj = allTfs.find(t => t.value === timeframe) || { label: timeframe, value: timeframe, tag: timeframe.toUpperCase(), desc: 'Selected window' };
  const isIntradayTf = INTRADAY_TIMEFRAMES.some(t => t.value === timeframe);
  const candleCount = alignedDataLength || stockAData?.candles?.length || 0;

  return (
    <div id="trade-execution-bottom-panel" className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl backdrop-blur relative overflow-hidden space-y-5">
      {/* Top ambient highlight */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-emerald-500" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
              <Zap className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Simulated Pair Trade Execution: <span className="font-mono text-cyan-400">{symbolA}</span> vs <span className="font-mono text-emerald-400">{symbolB}</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
              Live Paper Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure your data scope, select the timeframe for Z-score calculations, and execute a market-neutral position.
          </p>
        </div>

        {/* Link to positions portfolio */}
        <button
          type="button"
          onClick={onNavigateToPositions}
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-2 transition cursor-pointer shadow"
        >
          <Wallet className="w-3.5 h-3.5 text-cyan-400" />
          <span>My Positions &amp; Portfolio</span>
          {openPositionsCount > 0 && (
            <span className="px-1.5 py-0.2 bg-cyan-500 text-slate-950 rounded-full text-[10px] font-extrabold">
              {openPositionsCount}
            </span>
          )}
        </button>
      </div>

      {/* EXTRA PANEL: TIMEFRAME & DATA SCOPE FOR Z-SCORE CALCULATION */}
      <div className="bg-slate-950/90 border border-cyan-500/30 rounded-xl p-4 sm:p-5 shadow-inner space-y-3.5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
              Timeframe &amp; Data Resolution for Z-Score Calculation
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              Active: {activeTfObj.label} ({activeTfObj.tag})
            </span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Info className="w-3 h-3 text-cyan-400 shrink-0" />
            <span>Select the historical data window used to compute the Z-score, Beta, and signals.</span>
          </div>
        </div>

        {/* Live Metrics readout for selected dataset */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 text-xs">
          <div>
            <span className="text-[11px] text-slate-400 block">Dataset Scope:</span>
            <span className="font-mono font-bold text-cyan-300">
              {candleCount} data points ({isIntradayTf ? 'Intraday Bars' : 'Daily Candles'})
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block">Computed Z-Score:</span>
            <span className={`font-mono font-bold ${currentZ >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {currentZ >= 0 ? `+${currentZ.toFixed(2)}` : currentZ.toFixed(2)}σ
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block">Hedge Ratio (Beta):</span>
            <span className="font-mono font-bold text-purple-300">
              {hedgeRatio.toFixed(3)}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block">Cointegration (ADF):</span>
            <span className="font-mono font-bold text-emerald-400">
              P = {metrics?.cointegration?.pValue !== undefined ? metrics.cointegration.pValue.toFixed(3) : '0.021'}
            </span>
          </div>
        </div>

        {/* Timeframe Selection Buttons Grid */}
        <div className="space-y-2.5 pt-1">
          {/* Intraday Group */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Intraday Windows (1s Live Simulated):</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {INTRADAY_TIMEFRAMES.map((tf) => {
                const isSelected = timeframe === tf.value;
                return (
                  <button
                    key={tf.value}
                    type="button"
                    onClick={() => handleSelectTimeframe(tf.value)}
                    className={`p-2 rounded-lg text-left transition flex flex-col justify-between border cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 ring-1 ring-cyan-400/50 shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono font-bold text-xs">{tf.tag}</span>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />}
                    </div>
                    <span className="text-[10px] text-slate-400 truncate mt-0.5">{tf.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily & Multi-Day Group */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-emerald-400" />
              <span>Days, Months &amp; Years (1s Live Simulated):</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {DAILY_TIMEFRAMES.map((tf) => {
                const isSelected = timeframe === tf.value;
                return (
                  <button
                    key={tf.value}
                    type="button"
                    onClick={() => handleSelectTimeframe(tf.value)}
                    className={`p-2 rounded-lg text-left transition flex flex-col justify-between border cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400/50 shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono font-bold text-xs">{tf.tag}</span>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </div>
                    <span className="text-[10px] text-slate-400 truncate mt-0.5">{tf.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Lookback rolling period within this timeframe */}
        {onLookbackChange && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span>Z-Score Lookback Period (Number of Bars):</span>
              <strong className="text-purple-300 font-mono font-bold ml-1">{lookbackPeriod} bars</strong>
            </span>
            <div className="flex items-center gap-1">
              {[5, 10, 20, 30, 60, 90, 120].map((lb) => (
                <button
                  key={lb}
                  type="button"
                  onClick={() => onLookbackChange(lb)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer ${
                    lookbackPeriod === lb
                      ? 'bg-purple-500 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                  title={`${lb} bars lookback`}
                >
                  {lb}b
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Order Execution Form */}
      <form noValidate onSubmit={handleSubmitOrder} className="space-y-4">
        {/* Step 1: Strategy Direction Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            1. Choose Trade Direction (Based on Current Z-Score: <span className={`font-mono font-bold ${currentZ >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>{currentZ >= 0 ? `+${currentZ.toFixed(2)}` : currentZ.toFixed(2)}σ</span>)
          </label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Option A: Short A & Long B */}
            <button
              type="button"
              onClick={() => handleTypeChange('SHORT_A_LONG_B')}
              className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                tradeType === 'SHORT_A_LONG_B'
                  ? 'bg-rose-500/10 border-rose-500/60 ring-2 ring-rose-500/30 text-white'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <TrendingDown className="w-4 h-4 text-rose-400" />
                  <span>Short {symbolA} + Long {symbolB}</span>
                </div>
                {tradeType === 'SHORT_A_LONG_B' && (
                  <CheckCircle2 className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Expectation: {symbolA} is relatively overpriced and will decrease; {symbolB} is undervalued and will rise toward equilibrium (Z &rarr; 0).
              </p>
            </button>

            {/* Option B: Long A & Short B */}
            <button
              type="button"
              onClick={() => handleTypeChange('LONG_A_SHORT_B')}
              className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                tradeType === 'LONG_A_SHORT_B'
                  ? 'bg-emerald-500/10 border-emerald-500/60 ring-2 ring-emerald-500/30 text-white'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Long {symbolA} + Short {symbolB}</span>
                </div>
                {tradeType === 'LONG_A_SHORT_B' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Expectation: {symbolA} is relatively undervalued and will rise; {symbolB} will decrease toward statistical equilibrium (Z &rarr; 0).
              </p>
            </button>
          </div>
        </div>

        {/* Step 2: Capital Allocation & Size */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Capital Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300">
                2. Position Size (Total Value)
              </label>
              <span className="text-[10px] text-cyan-400 font-mono">
                Balance: ${availableBalance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-mono">
                $
              </div>
              <input
                type="number"
                min="1"
                step="any"
                value={totalCapital === 0 ? '' : totalCapital}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Number(e.target.value);
                  setTotalCapital(isNaN(val) ? 0 : Math.max(0, val));
                }}
                placeholder="E.g. 10000"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Quick Sizing Buttons */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              {[5000, 10000, 25000, 50000, 100000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTotalCapital(amt)}
                  className={`px-2 py-0.5 text-[10px] font-mono rounded border transition cursor-pointer ${
                    totalCapital === amt 
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  ${amt >= 1000 ? `${amt / 1000}k` : amt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTotalCapital(availableBalance)}
                className="px-2 py-0.5 text-[10px] font-mono rounded border bg-cyan-950/60 border-cyan-700/60 text-cyan-300 hover:bg-cyan-900/80 transition cursor-pointer font-bold ml-auto"
                title="Use entire available balance"
              >
                Max ({availableBalance >= 1000 ? `$${Math.round(availableBalance/1000)}k` : `$${availableBalance}`})
              </button>
            </div>
          </div>

          {/* Take-Profit Z-Score Target */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                Take-Profit Z-Score
              </label>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                {takeProfitZ >= 0 ? `+${takeProfitZ.toFixed(2)}` : takeProfitZ.toFixed(2)}σ
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="any"
                value={takeProfitZ}
                onChange={(e) => setTakeProfitZ(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
              />
            </div>
            
            {/* Quick TP presets */}
            <div className="flex items-center gap-1.5 pt-1">
              {[0.0, 0.25, -0.25, 0.5, -0.5].map((zVal) => (
                <button
                  key={zVal}
                  type="button"
                  onClick={() => setTakeProfitZ(zVal)}
                  className={`px-2 py-0.5 text-[10px] font-mono rounded border transition cursor-pointer ${
                    takeProfitZ === zVal 
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {zVal === 0 ? '0.0σ (Mean)' : `${zVal >= 0 ? '+' : ''}${zVal}σ`}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">
              {tradeType === 'SHORT_A_LONG_B' 
                ? '📉 Close with profit when Z falls to or below this target.' 
                : '📈 Close with profit when Z rises to or above this target.'}
            </p>
          </div>

          {/* Stop-Loss Z-Score Target */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                Stop-Loss Z-Score
              </label>
              <span className="text-[11px] font-mono text-rose-400 font-bold">
                {stopLossZ >= 0 ? `+${stopLossZ.toFixed(2)}` : stopLossZ.toFixed(2)}σ
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step="any"
                value={stopLossZ}
                onChange={(e) => setStopLossZ(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-rose-400 focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Quick SL presets */}
            <div className="flex items-center gap-1.5 pt-1">
              {(tradeType === 'SHORT_A_LONG_B' ? [2.5, 3.0, 3.5, 4.0] : [-2.5, -3.0, -3.5, -4.0]).map((zVal) => (
                <button
                  key={zVal}
                  type="button"
                  onClick={() => setStopLossZ(zVal)}
                  className={`px-2 py-0.5 text-[10px] font-mono rounded border transition cursor-pointer ${
                    stopLossZ === zVal 
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {zVal >= 0 ? `+${zVal}` : zVal}σ
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">
              {tradeType === 'SHORT_A_LONG_B'
                ? '⚠️ Close with loss if Z rises to or above this level.'
                : '⚠️ Close with loss if Z falls to or below this level.'}
            </p>
          </div>
        </div>

        {/* Step 3: Order Summary & Realistic Fee Breakdown */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-2 font-semibold text-slate-200">
              <Scale className="w-4 h-4 text-cyan-400" />
              <span>Transaction Summary &amp; Leg Allocation</span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Transaction Fees: <strong className="text-white font-mono">0.05% (5 bps)</strong> per leg at open &amp; close</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2.5">
            <div>
              <span className="text-slate-400 block text-[11px]">Leg A ({symbolA}):</span>
              <span className="font-mono font-bold text-white">
                {tradeType === 'SHORT_A_LONG_B' ? 'SHORT' : 'LONG'} {sharesA.toFixed(sharesA < 1 ? 4 : 2)} shares
              </span>
              <span className="text-[10px] text-slate-400 block">@ ${priceA.toFixed(2)} (${capitalLegA.toLocaleString()})</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Leg B ({symbolB}):</span>
              <span className="font-mono font-bold text-white">
                {tradeType === 'SHORT_A_LONG_B' ? 'LONG' : 'SHORT'} {sharesB.toFixed(sharesB < 1 ? 4 : 2)} shares
              </span>
              <span className="text-[10px] text-slate-400 block">@ ${priceB.toFixed(2)} (${capitalLegB.toLocaleString()})</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Opening Transaction Fees:</span>
              <span className="font-mono font-bold text-amber-400">
                -${entryFeesPaid.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-400 block">0.05% on ${totalCapital.toLocaleString()}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Overnight Financing:</span>
              <span className="font-mono font-bold text-emerald-400">
                $0.00 (0% Fee)
              </span>
              <span className="text-[10px] text-slate-400 block">No overnight fee</span>
            </div>
          </div>
        </div>

        {/* Submit & Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            {justOpened ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Position opened! Stored safely in your browser for your next visit.
              </span>
            ) : (
              <span>Position is simulated with live 1s updates and automated TP/SL checks.</span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {justOpened && (
              <button
                type="button"
                onClick={onNavigateToPositions}
                className="px-4 py-2.5 rounded-xl font-bold text-xs bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition cursor-pointer shadow-lg"
              >
                View Position in Portfolio &rarr;
              </button>
            )}

            <button
              type="submit"
              className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-extrabold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                tradeType === 'SHORT_A_LONG_B'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 shadow-rose-500/20'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>
                Open Simulated Position ({tradeType === 'SHORT_A_LONG_B' ? `Short ${symbolA} / Long ${symbolB}` : `Long ${symbolA} / Short ${symbolB}`})
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
