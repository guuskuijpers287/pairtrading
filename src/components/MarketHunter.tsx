import React, { useState } from 'react';
import { 
  Crosshair, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  RefreshCw, 
  Filter, 
  Coins, 
  ChevronRight,
  Info,
  Flame,
  Shuffle,
  Cpu,
  Sliders,
  Sparkles,
  Clock,
  Calendar,
  Zap,
  Heart
} from 'lucide-react';
import { HunterScanResponse, HunterMatchPair, FavoritePair } from '../types';

interface MarketHunterProps {
  onSelectPair: (symA: string, symB: string, tf?: string) => void;
  currentSymbolA: string;
  currentSymbolB: string;
  favorites?: FavoritePair[];
  onToggleFavorite?: (pair: HunterMatchPair) => void;
}

const SECTOR_OPTIONS = [
  { id: 'ALL', name: '🌍 All Sectors (Random Mix)' },
  { id: 'BIG_TECH', name: '💻 Big Tech & Cloud Software' },
  { id: 'SEMICONDUCTORS', name: '⚡ Semiconductors & AI Chips' },
  { id: 'BANKING', name: '🏦 Banking & Financial Services' },
  { id: 'PAYMENTS_FINTECH', name: '💳 Fintech & Digital Payments' },
  { id: 'ENERGY_OIL', name: '🛢️ Energy, Oil & Gas Majors' },
  { id: 'CONSUMER_STAPLES', name: '🥤 Consumer Staples & Beverages' },
  { id: 'RETAIL', name: '🛒 Retail & Supermarkets' },
  { id: 'PHARMA_HEALTHCARE', name: '💊 Pharma & Healthcare' },
  { id: 'MEDTECH_INSURANCE', name: '🏥 MedTech & Health Insurance' },
  { id: 'INDUSTRIAL_DEFENSE', name: '✈️ Industrial, Aerospace & Defense' },
  { id: 'TRANSPORT_LOGISTICS', name: '📦 Freight Transport & Logistics' },
  { id: 'AUTOMOTIVE_MOBILITY', name: '🚗 Automotive & EV' },
  { id: 'METALS_MATERIALS', name: '🥇 Precious Metals & Basic Materials' },
  { id: 'INDEX_SECTOR_ETFS', name: '📊 Market Indices & Sector ETFs' },
  { id: 'CRYPTO_L1', name: '💎 Binance Crypto Layer-1 Blockchains' },
  { id: 'CRYPTO_L2', name: '⚡ Binance Crypto Layer-2 Rollups' },
  { id: 'CRYPTO_AI_DEPIN', name: '🤖 Binance Crypto AI & DePIN' },
  { id: 'CRYPTO_DEFI', name: '🏦 Binance Crypto DeFi Protocols' },
  { id: 'CRYPTO_MEMES', name: '🐕 Binance Crypto Memecoins' }
];

const INTRADAY_HUNTER_TIMEFRAMES = [
  { label: '5 Minutes', value: '5m', tag: '5M' },
  { label: '10 Minutes', value: '10m', tag: '10M' },
  { label: '20 Minutes', value: '20m', tag: '20M' },
  { label: '30 Minutes', value: '30m', tag: '30M' },
  { label: '1 Hour', value: '1h', tag: '1H' },
  { label: '7 Hours', value: '7h', tag: '7H' },
  { label: '24 Hours', value: '24h', tag: '24H' }
];

const DAILY_HUNTER_TIMEFRAMES = [
  { label: '12 Days', value: '12d', tag: '12D' },
  { label: '1 Month', value: '1mo', tag: '1M' },
  { label: '3 Months', value: '3mo', tag: '3M' },
  { label: '6 Months', value: '6mo', tag: '6M' },
  { label: '1 Year', value: '1y', tag: '1Y' },
  { label: '2 Years', value: '2y', tag: '2Y' },
  { label: '5 Years', value: '5y', tag: '5Y' }
];

export const MarketHunter: React.FC<MarketHunterProps> = ({
  onSelectPair,
  currentSymbolA,
  currentSymbolB,
  favorites = [],
  onToggleFavorite
}) => {
  const [isHunting, setIsHunting] = useState<boolean>(false);
  const [huntProgress, setHuntProgress] = useState<number>(0);
  const [scanResponse, setScanResponse] = useState<HunterScanResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // User Configurable Parameters - Now with Timeframe Selection for Z-score & P-score
  const [timeframe, setTimeframe] = useState<string>('1y');
  const [scanCount, setScanCount] = useState<number>(100);
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>('ALL'); // ALL, EQUITY, CRYPTO
  const [zThreshold, setZThreshold] = useState<number>(1.5);
  const [pThreshold, setPThreshold] = useState<number>(0.15);
  const [lookbackWindow, setLookbackWindow] = useState<number>(30);
  const [viewMode, setViewMode] = useState<'MATCHES' | 'ALL'>('MATCHES');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const runHunterAlgorithm = async () => {
    setIsHunting(true);
    setErrorMsg(null);
    setHuntProgress(10);

    const progressInterval = setInterval(() => {
      setHuntProgress((prev) => {
        if (prev >= 92) return prev;
        return prev + Math.floor(Math.random() * 15) + 8;
      });
    }, 120);

    try {
      const res = await fetch('/api/ai/hunt-pairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanCount,
          sectorFilter,
          assetTypeFilter,
          zThreshold,
          pThreshold,
          lookback: lookbackWindow,
          timeframe
        })
      });

      clearInterval(progressInterval);
      setHuntProgress(100);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Could not complete the sector scan.`);
      }

      const data: HunterScanResponse = await res.json();
      setScanResponse(data);
    } catch (err: any) {
      console.error('Hunter error:', err);
      setErrorMsg(err.message || 'An error occurred during quantitative pair hunting.');
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setIsHunting(false);
        setHuntProgress(0);
      }, 250);
    }
  };

  const handleSelectAndScroll = (symA: string, symB: string) => {
    onSelectPair(symA, symB, timeframe);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper for P-value badge
  const renderPBadge = (pValue: number) => {
    if (pValue <= 0.01) {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
          <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
          P = {pValue.toFixed(3)} (&gt;99%)
        </span>
      );
    } else if (pValue <= 0.05) {
      return (
        <span className="inline-flex items-center gap-1 text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
          <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
          P = {pValue.toFixed(3)} (&gt;95%)
        </span>
      );
    } else if (pValue <= 0.15) {
      return (
        <span className="inline-flex items-center gap-1 text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
          <Info className="w-3 h-3 text-amber-400 shrink-0" />
          P = {pValue.toFixed(3)} (&gt;85%)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
          <AlertTriangle className="w-3 h-3 text-slate-500 shrink-0" />
          P = {pValue.toFixed(3)} (&gt;0.15)
        </span>
      );
    }
  };

  // Helper for Z-score badge
  const renderZBadge = (z: number) => {
    if (z >= 1.5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold">
          <TrendingUp className="w-3 h-3 text-rose-400 shrink-0" />
          +{z.toFixed(2)}σ (Short A / Long B)
        </span>
      );
    } else if (z <= -1.5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
          <TrendingDown className="w-3 h-3 text-emerald-400 shrink-0" />
          {z.toFixed(2)}σ (Long A / Short B)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 text-xs font-mono">
          {z >= 0 ? '+' : ''}{z.toFixed(2)}σ (Neutral)
        </span>
      );
    }
  };

  // Filter list based on view mode and search query
  const rawList = scanResponse 
    ? (viewMode === 'MATCHES' ? scanResponse.matches : scanResponse.allEvaluated)
    : [];

  const displayList = rawList.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.symbolA.toLowerCase().includes(q) ||
      p.symbolB.toLowerCase().includes(q) ||
      p.nameA.toLowerCase().includes(q) ||
      p.nameB.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const activeTfObj = [...INTRADAY_HUNTER_TIMEFRAMES, ...DAILY_HUNTER_TIMEFRAMES].find(t => t.value === timeframe) || { label: timeframe, tag: timeframe.toUpperCase() };

  return (
    <section id="market-hunter-section" className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6">
      {/* Hunter Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500 via-amber-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-500/20 shrink-0">
            <Crosshair className="w-6 h-6 text-slate-950 font-bold" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-white tracking-tight">
                Sector-Based Statistical Arbitrage Hunter
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <Cpu className="w-3 h-3 text-emerald-400" />
                100% Quantitative (Up to 1,000 pairs)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                <Clock className="w-3 h-3 text-cyan-400" />
                Data Window: {activeTfObj.label} ({activeTfObj.tag})
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                <Flame className="w-3 h-3 text-rose-400" />
                Thresholds: |Z| ≥ {zThreshold.toFixed(1)}σ &amp; P ≤ {pThreshold.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Quantitative OLS &amp; Engle-Granger ADF cointegration scanner. Select the timeframe to determine the dataset scope for Z-score and P-score calculations.
            </p>
          </div>
        </div>
      </div>

      {/* TIMEFRAME SELECTOR FOR HUNTER Z-SCORE & P-SCORE CALCULATION */}
      <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-slate-800/80 text-xs">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Timeframe &amp; Data Resolution for Z-Score &amp; P-Score Scan:</span>
            <strong className="text-cyan-300 font-mono ml-1">{activeTfObj.label} ({activeTfObj.tag})</strong>
          </span>
          <span className="text-[11px] text-slate-400">
            Defines the historical dataset window used to evaluate cointegration P-scores and Z-scores.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Intraday Timeframes */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              Intraday Data:
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
              {INTRADAY_HUNTER_TIMEFRAMES.map((tf) => (
                <button
                  key={tf.value}
                  type="button"
                  onClick={() => setTimeframe(tf.value)}
                  disabled={isHunting}
                  className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition flex flex-col items-center justify-center border cursor-pointer ${
                    timeframe === tf.value
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <span>{tf.tag}</span>
                  <span className="text-[9px] font-normal opacity-80">{tf.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Daily & Multi-Year Timeframes */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-400" />
              Days, Months &amp; Years:
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
              {DAILY_HUNTER_TIMEFRAMES.map((tf) => (
                <button
                  key={tf.value}
                  type="button"
                  onClick={() => setTimeframe(tf.value)}
                  disabled={isHunting}
                  className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition flex flex-col items-center justify-center border cursor-pointer ${
                    timeframe === tf.value
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <span>{tf.tag}</span>
                  <span className="text-[9px] font-normal opacity-80">{tf.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* User Configuration Controls - Scalable to 1000 pairs + 1-day lookback */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 bg-slate-950/70 border border-slate-800/80 p-4 rounded-xl text-xs">
        {/* 1. Number of Pairs to Scan (up to 1000) */}
        <div className="space-y-2 lg:col-span-2">
          <div className="flex justify-between items-center text-slate-400 font-semibold">
            <span className="flex items-center gap-1 text-cyan-400">
              <Sliders className="w-3.5 h-3.5" />
              <span>Pairs to Scan (up to 1,000):</span>
            </span>
            <span className="text-white font-mono font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {scanCount} pairs
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1">
            {[25, 50, 100, 250, 500, 1000].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setScanCount(count)}
                disabled={isHunting}
                className={`py-1 rounded text-xs font-mono font-bold transition ${
                  scanCount === count
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {count >= 1000 ? '1k' : count}
              </button>
            ))}
          </div>

          <input
            id="input-hunter-range-count"
            type="range"
            min="10"
            max="1000"
            step="10"
            value={scanCount}
            onChange={(e) => setScanCount(Number(e.target.value))}
            disabled={isHunting}
            aria-label="Number of pairs to scan"
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* 2. Sector Selection */}
        <div className="space-y-2">
          <label className="text-slate-400 font-semibold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            <span>Sector (Within Same Sector):</span>
          </label>
          <select
            id="select-hunter-sector"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            disabled={isHunting}
            aria-label="Sector filter selection"
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400 text-xs font-medium truncate"
          >
            {SECTOR_OPTIONS.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.name}
              </option>
            ))}
          </select>

          <div className="text-[11px] text-slate-400">
            Always paired 1-to-1 within the same sector.
          </div>
        </div>

        {/* 3. Lookback Window */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-slate-400 font-semibold">
            <span className="text-purple-300">Lookback Window:</span>
            <span className="text-purple-400 font-mono font-bold">{lookbackWindow === 1 ? '1 bar' : `${lookbackWindow} bars`}</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {[1, 5, 10, 30, 60].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setLookbackWindow(val)}
                className={`py-1 rounded text-xs font-mono font-bold transition ${
                  lookbackWindow === val
                    ? 'bg-purple-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
                title={`${val} bars lookback`}
              >
                {val === 1 ? '1b' : `${val}b`}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-400">
            {lookbackWindow === 1 ? 'Instant shock (1 bar)' : `${lookbackWindow} rolling bars (${activeTfObj.tag})`}
          </div>
        </div>

        {/* 4. Z-Score & P-Score Thresholds */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-slate-400 font-semibold">
            <span>Thresholds (|Z| &amp; P):</span>
            <span className="text-rose-400 font-mono font-bold">|Z|≥{zThreshold}σ</span>
          </div>
          <div className="flex gap-1">
            {[1.2, 1.5, 2.0].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setZThreshold(val)}
                className={`flex-1 py-1 rounded text-xs font-mono font-bold transition ${
                  zThreshold === val
                    ? 'bg-rose-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {val}σ
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-400">
            P-threshold: P ≤ {pThreshold} (ADF Cointegration)
          </div>
        </div>
      </div>

      {/* Live Scan Animated Progress */}
      {isHunting && (
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-rose-400 font-bold flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-400" />
              Quantitative computation: evaluating {scanCount} random sector pairs across {activeTfObj.label} ({activeTfObj.tag})...
            </span>
            <span className="font-mono text-slate-400">{huntProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${huntProgress}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>Price series alignment • OLS Regression • MacKinnon ADF Residuals</span>
            <span>Dataset: {activeTfObj.label} • Lookback: {lookbackWindow === 1 ? '1 bar' : `${lookbackWindow} bars`}</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Scan Summary Banner */}
      {scanResponse && !isHunting && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 text-center">
              <div className="text-xs text-slate-400">Scanned Pairs</div>
              <div className="text-lg sm:text-xl font-bold font-mono text-white mt-0.5">
                {scanResponse.totalScanned} <span className="text-xs text-slate-500 font-normal">/ {scanResponse.totalUniverseAvailable || '1500+'}</span>
              </div>
            </div>

            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-center">
              <div className="text-xs text-rose-300 font-semibold">Opportunities Found</div>
              <div className="text-lg sm:text-xl font-bold font-mono text-rose-400 mt-0.5">
                {scanResponse.totalMatches}
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 text-center">
              <div className="text-xs text-slate-400">Criteria &amp; Window</div>
              <div className="text-xs sm:text-sm font-bold font-mono text-cyan-300 mt-1">
                |Z| ≥ {scanResponse.zThreshold}σ &amp; P ≤ {scanResponse.pThreshold} ({activeTfObj.tag})
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 text-center">
              <div className="text-xs text-slate-400">Execution Time (Math)</div>
              <div className="text-lg sm:text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {scanResponse.scanTimeMs} ms
              </div>
            </div>
          </div>

          {/* Explanation Text */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{scanResponse.summaryText}</p>
          </div>

          {/* Sub Navigation, Re-shuffle & Quick Search */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('MATCHES')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'MATCHES'
                    ? 'bg-rose-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                🎯 Matching Pairs ({scanResponse.matches.length})
              </button>

              <button
                type="button"
                onClick={() => setViewMode('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'ALL'
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                📋 All Evaluated Pairs ({scanResponse.allEvaluated.length})
              </button>

              <button
                type="button"
                onClick={runHunterAlgorithm}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-lg transition flex items-center gap-1 border border-cyan-500/20 cursor-pointer"
                title="Draw a new random set of sector pairs"
              >
                <Shuffle className="w-3 h-3 text-cyan-400" />
                <span>New Random Set ({activeTfObj.tag})</span>
              </button>
            </div>

            {/* Quick Search */}
            <div className="relative w-full sm:w-56">
              <input
                id="input-hunter-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticker or sector..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg text-xs text-white px-3 py-1.5 outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Results List */}
          {displayList.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-xs bg-slate-950/40 rounded-xl border border-slate-800/60 space-y-2">
              <div>No pairs matched the exact thresholds in this sample of {scanCount} pairs for {activeTfObj.label}.</div>
              <button
                type="button"
                onClick={runHunterAlgorithm}
                className="px-3 py-1.5 bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500 hover:text-slate-950 text-rose-300 font-bold rounded-lg transition text-xs cursor-pointer"
              >
                🎲 Draw a new sample of {scanCount} pairs ({activeTfObj.tag})
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {displayList.map((pair, idx) => {
                const isCurrentPair = 
                  (pair.symbolA === currentSymbolA && pair.symbolB === currentSymbolB) ||
                  (pair.symbolA === currentSymbolB && pair.symbolB === currentSymbolA);

                const isMatch = Math.abs(pair.currentZScore) >= scanResponse.zThreshold && pair.pValue <= scanResponse.pThreshold;

                return (
                  <div
                    key={pair.id || idx}
                    id={`hunter-card-${idx + 1}`}
                    className={`bg-slate-800/80 border rounded-xl p-3.5 transition duration-200 hover:bg-slate-800 ${
                      isCurrentPair
                        ? 'border-cyan-500 ring-1 ring-cyan-500/30'
                        : isMatch
                        ? 'border-rose-500/40 hover:border-rose-500/70'
                        : 'border-slate-700/60'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      {/* Left: Rank, Symbols, Company & Sector */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-extrabold text-base text-white tracking-wide">
                              <span className="text-cyan-400">{pair.symbolA}</span>
                              <span className="text-slate-400 mx-1">/</span>
                              <span className="text-emerald-400">{pair.symbolB}</span>
                            </span>

                            <span className="text-[10px] font-semibold text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700/60">
                              {pair.category}
                            </span>

                            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                              {activeTfObj.tag}
                            </span>

                            {pair.assetType === 'CRYPTO' && (
                              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                                <Coins className="w-2.5 h-2.5 text-amber-400" />
                                Crypto
                              </span>
                            )}

                            {isCurrentPair && (
                              <span className="text-[10px] font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                                Active Pair
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-slate-300 mt-0.5">
                            {pair.nameA} vs {pair.nameB}
                          </div>

                          <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                            {pair.economicThesis}
                          </div>
                        </div>
                      </div>

                      {/* Middle: Real-Time Calculated Metrics */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-700/50">
                        {/* P-Score */}
                        <div className="flex flex-col">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">P-Score (ADF)</span>
                          {renderPBadge(pair.pValue)}
                        </div>

                        {/* Z-Score */}
                        <div className="flex flex-col">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">Current Z-Score</span>
                          {renderZBadge(pair.currentZScore)}
                        </div>

                        {/* Hedge ratio & Correlation */}
                        <div className="hidden sm:flex flex-col text-[11px] font-mono text-slate-400">
                          <span>β: <strong className="text-slate-200">{pair.beta}</strong></span>
                          <span>Corr: <strong className="text-slate-200">{pair.correlation}</strong></span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {/* Favorite Heart Button */}
                          {onToggleFavorite && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite({
                                  ...pair,
                                  timeframe,
                                  lookbackBars: lookbackWindow
                                } as any);
                              }}
                              className={`p-2 rounded-xl border transition cursor-pointer ${
                                favorites.some(f => (f.symbolA === pair.symbolA && f.symbolB === pair.symbolB) || (f.symbolA === pair.symbolB && f.symbolB === pair.symbolA))
                                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-sm shadow-rose-500/20'
                                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border-slate-700'
                              }`}
                              title="Add to / remove from Favorite Pairs"
                            >
                              <Heart className={`w-4 h-4 ${
                                favorites.some(f => (f.symbolA === pair.symbolA && f.symbolB === pair.symbolB) || (f.symbolA === pair.symbolB && f.symbolB === pair.symbolA))
                                  ? 'fill-rose-500 text-rose-500'
                                  : ''
                              }`} />
                            </button>
                          )}

                          {/* Select & Analyze Button */}
                          <button
                            id={`btn-hunter-select-${idx + 1}`}
                            type="button"
                            onClick={() => handleSelectAndScroll(pair.symbolA, pair.symbolB)}
                            className="px-3.5 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-md shadow-rose-500/20 cursor-pointer"
                            title="Open pair in Pair Trading & Analysis"
                          >
                            <span>Analyze &amp; Trade</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Initial Call-to-action */}
      {!scanResponse && !isHunting && (
        <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-dashed border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mx-auto flex items-center justify-center">
            <Crosshair className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-white">
            Ready to evaluate sector pairs across {activeTfObj.label} ({activeTfObj.tag})
          </div>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Set the desired number of pairs to scan (e.g. <strong>{scanCount} pairs</strong>) and click <strong>"Start Scan ({activeTfObj.tag})"</strong>. The algorithm computes cointegration and spreads for random pairs within the same sector targeting $|Z| \ge {zThreshold}σ$ and $P \le {pThreshold}$ over the selected timeframe.
          </p>
          <button
            type="button"
            onClick={runHunterAlgorithm}
            className="px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-rose-500/20"
          >
            Start Scan Now ({scanCount} Pairs • {activeTfObj.tag})
          </button>
        </div>
      )}
    </section>
  );
};
