import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check, ArrowRightLeft, Sparkles, Sliders, Layers, RefreshCw, Coins, Building2, Globe2, Clock, Calendar, Heart } from 'lucide-react';
import { PairPreset, StockSearchResult } from '../types';
import { POPULAR_PAIRS } from '../utils/stockPresets';
import { formatLookbackUnit, getLookbackPresetsForTimeframe, getMaxLookbackForTimeframe } from '../utils/mathStats';

interface StockSelectorProps {
  symbolA: string;
  symbolB: string;
  onSelectPair: (symA: string, symB: string) => void;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
  lookbackPeriod: number;
  onLookbackChange: (val: number) => void;
  spreadType: 'RATIO' | 'RESIDUAL';
  onSpreadTypeChange: (type: 'RATIO' | 'RESIDUAL') => void;
  isLoading: boolean;
  onRefresh: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export const StockSelector: React.FC<StockSelectorProps> = ({
  symbolA,
  symbolB,
  onSelectPair,
  timeframe,
  onTimeframeChange,
  lookbackPeriod,
  onLookbackChange,
  spreadType,
  onSpreadTypeChange,
  isLoading,
  onRefresh,
  isFavorite = false,
  onToggleFavorite
}) => {
  // Input search states
  const [inputA, setInputA] = useState(symbolA);
  const [inputB, setInputB] = useState(symbolB);
  const [resultsA, setResultsA] = useState<StockSearchResult[]>([]);
  const [resultsB, setResultsB] = useState<StockSearchResult[]>([]);
  const [isSearchingA, setIsSearchingA] = useState(false);
  const [isSearchingB, setIsSearchingB] = useState(false);
  const [showDropdownA, setShowDropdownA] = useState(false);
  const [showDropdownB, setShowDropdownB] = useState(false);
  
  // Preset filter category state
  const [presetCategory, setPresetCategory] = useState<'ALL' | 'CRYPTO' | 'EQUITY' | 'CROSS_ASSET'>('ALL');

  const containerRefA = useRef<HTMLDivElement>(null);
  const containerRefB = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputA(symbolA);
  }, [symbolA]);

  useEffect(() => {
    setInputB(symbolB);
  }, [symbolB]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRefA.current && !containerRefA.current.contains(e.target as Node)) {
        setShowDropdownA(false);
      }
      if (containerRefB.current && !containerRefB.current.contains(e.target as Node)) {
        setShowDropdownB(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search for Stock / Crypto A
  useEffect(() => {
    if (!inputA || inputA.trim().length < 1) {
      // Fetch initial popular search suggestions
      fetch('/api/stock/search?q=')
        .then(res => res.json())
        .then(data => setResultsA(data.quotes || []))
        .catch(() => {});
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingA(true);
      try {
        const res = await fetch(`/api/stock/search?q=${encodeURIComponent(inputA.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResultsA(data.quotes || []);
        }
      } catch (err) {
        console.error('Search error A:', err);
      } finally {
        setIsSearchingA(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [inputA]);

  // Debounced search for Stock / Crypto B
  useEffect(() => {
    if (!inputB || inputB.trim().length < 1) {
      fetch('/api/stock/search?q=')
        .then(res => res.json())
        .then(data => setResultsB(data.quotes || []))
        .catch(() => {});
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingB(true);
      try {
        const res = await fetch(`/api/stock/search?q=${encodeURIComponent(inputB.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResultsB(data.quotes || []);
        }
      } catch (err) {
        console.error('Search error B:', err);
      } finally {
        setIsSearchingB(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [inputB]);

  const handleSwap = () => {
    onSelectPair(symbolB, symbolA);
  };

  const handleSelectPreset = (preset: PairPreset) => {
    onSelectPair(preset.stockA, preset.stockB);
  };

  const isCryptoA = symbolA.toUpperCase().endsWith('USDT') || symbolA.toUpperCase().endsWith('BTC') || symbolA.toUpperCase().endsWith('ETH') || symbolA.toUpperCase().endsWith('USDC');
  const isCryptoB = symbolB.toUpperCase().endsWith('USDT') || symbolB.toUpperCase().endsWith('BTC') || symbolB.toUpperCase().endsWith('ETH') || symbolB.toUpperCase().endsWith('USDC');

  const filteredPresets = POPULAR_PAIRS.filter(p => {
    if (presetCategory === 'ALL') return true;
    if (presetCategory === 'CRYPTO') return p.assetType === 'CRYPTO';
    if (presetCategory === 'EQUITY') return p.assetType === 'EQUITY';
    if (presetCategory === 'CROSS_ASSET') return p.assetType === 'CROSS_ASSET';
    return true;
  });

  const intradayTimeframes = [
    { label: '5 Minutes', value: '5m', tag: '5M' },
    { label: '10 Minutes', value: '10m', tag: '10M' },
    { label: '20 Minutes', value: '20m', tag: '20M' },
    { label: '30 Minutes', value: '30m', tag: '30M' },
    { label: '1 Hour', value: '1h', tag: '1H' },
    { label: '7 Hours', value: '7h', tag: '7H' },
    { label: '24 Hours', value: '24h', tag: '24H' }
  ];

  const dailyTimeframes = [
    { label: '12 Days', value: '12d', tag: '12D' },
    { label: '1 Month', value: '1mo', tag: '1M' },
    { label: '3 Months', value: '3mo', tag: '3M' },
    { label: '6 Months', value: '6mo', tag: '6M' },
    { label: '1 Year', value: '1y', tag: '1Y' },
    { label: '2 Years', value: '2y', tag: '2Y' },
    { label: '5 Years', value: '5y', tag: '5Y' }
  ];

  const isIntradayActive = ['5m', '10m', '20m', '30m', '1h', '7h', '24h'].includes(timeframe);
  const lookbackPresets = getLookbackPresetsForTimeframe(timeframe);
  const maxLookback = getMaxLookbackForTimeframe(timeframe);

  // Ensure lookback does not exceed available range for chosen timeframe
  useEffect(() => {
    if (lookbackPeriod > maxLookback) {
      onLookbackChange(maxLookback);
    }
  }, [timeframe, maxLookback, lookbackPeriod, onLookbackChange]);

  return (
    <div id="stock-selector-panel" className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-5 shadow-xl">
      {/* Top row: Inputs and Swap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Asset A Input */}
        <div className="lg:col-span-4 relative" ref={containerRefA}>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-cyan-400 uppercase tracking-wider">
              Asset A (Base / Numerator)
            </label>
            {isCryptoA ? (
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Coins className="w-2.5 h-2.5 text-amber-400" />
                BINANCE CRYPTO
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Building2 className="w-2.5 h-2.5 text-slate-400" />
                STOCK / ETF
              </span>
            )}
          </div>
          <div className="relative">
            <input
              id="input-stock-a"
              type="text"
              value={inputA}
              onChange={(e) => {
                setInputA(e.target.value.toUpperCase());
                setShowDropdownA(true);
              }}
              onFocus={() => setShowDropdownA(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputA.trim()) {
                  onSelectPair(inputA.trim(), symbolB);
                  setShowDropdownA(false);
                }
              }}
              placeholder="Search Crypto (BTCUSDT, SOL) or Stock (KO, NVDA)..."
              className="w-full bg-slate-800/90 border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-white font-mono font-bold text-base px-4 py-2.5 rounded-xl pl-10 transition-all outline-none"
            />
            <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5 pointer-events-none" />
            {isSearchingA && (
              <div className="absolute right-3 top-3.5">
                <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Autocomplete Dropdown A */}
          {showDropdownA && resultsA.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-700/50">
              <div className="px-3 py-1.5 bg-slate-900/90 text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex justify-between">
                <span>Crypto (Binance) &amp; Stocks</span>
                <span>Press Enter to select</span>
              </div>
              {resultsA.map((item) => {
                const isBinance = item.exchange === 'BINANCE' || item.isCrypto || item.quoteType === 'CRYPTO';
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      setInputA(item.symbol);
                      onSelectPair(item.symbol, symbolB);
                      setShowDropdownA(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-700/70 transition flex items-center justify-between text-sm group"
                  >
                    <div>
                      <div className="font-bold text-white font-mono flex items-center gap-2">
                        <span className="text-cyan-400">{item.symbol}</span>
                        {isBinance ? (
                          <span className="text-[10px] font-bold text-amber-400 font-sans px-1.5 py-0.2 bg-amber-500/10 border border-amber-500/30 rounded flex items-center gap-1">
                            <Coins className="w-2.5 h-2.5" />
                            BINANCE
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-sans px-1.5 py-0.2 bg-slate-700 rounded">
                            {item.exchange || 'STOCK'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate max-w-[240px]">
                        {item.shortname || item.longname}
                      </div>
                    </div>
                    {item.symbol === symbolA && (
                      <Check className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Swap & Favorite Buttons */}
        <div className="lg:col-span-1 flex items-center justify-center gap-1.5 pt-2 lg:pt-5">
          <button
            id="btn-swap-stocks"
            type="button"
            onClick={handleSwap}
            title="Swap Asset A and B"
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl transition shadow-md hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
          </button>

          {onToggleFavorite && (
            <button
              id="btn-toggle-favorite-active-pair"
              type="button"
              onClick={onToggleFavorite}
              title={isFavorite ? 'Remove this pair from favorites' : 'Add this pair to favorites'}
              className={`p-2.5 rounded-xl border transition shadow-md hover:scale-105 active:scale-95 cursor-pointer ${
                isFavorite
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-rose-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border-slate-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}
        </div>

        {/* Asset B Input */}
        <div className="lg:col-span-4 relative" ref={containerRefB}>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Asset B (Comparison / Denominator)
            </label>
            {isCryptoB ? (
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Coins className="w-2.5 h-2.5 text-amber-400" />
                BINANCE CRYPTO
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Building2 className="w-2.5 h-2.5 text-slate-400" />
                STOCK / ETF
              </span>
            )}
          </div>
          <div className="relative">
            <input
              id="input-stock-b"
              type="text"
              value={inputB}
              onChange={(e) => {
                setInputB(e.target.value.toUpperCase());
                setShowDropdownB(true);
              }}
              onFocus={() => setShowDropdownB(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputB.trim()) {
                  onSelectPair(symbolA, inputB.trim());
                  setShowDropdownB(false);
                }
              }}
              placeholder="Search Crypto (ETHUSDT, BNB) or Stock (PEP, MSFT)..."
              className="w-full bg-slate-800/90 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white font-mono font-bold text-base px-4 py-2.5 rounded-xl pl-10 transition-all outline-none"
            />
            <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5 pointer-events-none" />
            {isSearchingB && (
              <div className="absolute right-3 top-3.5">
                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Autocomplete Dropdown B */}
          {showDropdownB && resultsB.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-72 overflow-y-auto divide-y divide-slate-700/50">
              <div className="px-3 py-1.5 bg-slate-900/90 text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex justify-between">
                <span>Crypto (Binance) &amp; Stocks</span>
                <span>Press Enter to select</span>
              </div>
              {resultsB.map((item) => {
                const isBinance = item.exchange === 'BINANCE' || item.isCrypto || item.quoteType === 'CRYPTO';
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      setInputB(item.symbol);
                      onSelectPair(symbolA, item.symbol);
                      setShowDropdownB(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-700/70 transition flex items-center justify-between text-sm group"
                  >
                    <div>
                      <div className="font-bold text-white font-mono flex items-center gap-2">
                        <span className="text-emerald-400">{item.symbol}</span>
                        {isBinance ? (
                          <span className="text-[10px] font-bold text-amber-400 font-sans px-1.5 py-0.2 bg-amber-500/10 border border-amber-500/30 rounded flex items-center gap-1">
                            <Coins className="w-2.5 h-2.5" />
                            BINANCE
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-sans px-1.5 py-0.2 bg-slate-700 rounded">
                            {item.exchange || 'STOCK'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate max-w-[240px]">
                        {item.shortname || item.longname}
                      </div>
                    </div>
                    {item.symbol === symbolB && (
                      <Check className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Timeframe & Action Buttons */}
        <div className="lg:col-span-3 flex flex-col justify-end pt-2 lg:pt-0">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Timeframe ({timeframe.toUpperCase()})
            </label>
            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.2 rounded border border-cyan-500/20">
              {isIntradayActive ? 'Intraday' : 'Daily/Swing'}
            </span>
          </div>

          <div className="space-y-1.5">
            {/* Intraday Row */}
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-bold uppercase text-slate-400 w-12 flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5 text-cyan-400" />
                Intra:
              </span>
              <div className="grid grid-cols-7 gap-0.5 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700 flex-1">
                {intradayTimeframes.map((tf) => (
                  <button
                    key={tf.value}
                    type="button"
                    onClick={() => onTimeframeChange(tf.value)}
                    className={`text-[10px] font-bold py-1 rounded transition text-center cursor-pointer ${
                      timeframe === tf.value
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                    title={tf.label}
                  >
                    {tf.tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Row + Refresh */}
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-bold uppercase text-slate-400 w-12 flex items-center gap-0.5">
                <Calendar className="w-2.5 h-2.5 text-purple-400" />
                Daily:
              </span>
              <div className="grid grid-cols-7 gap-0.5 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700 flex-1">
                {dailyTimeframes.map((tf) => (
                  <button
                    key={tf.value}
                    type="button"
                    onClick={() => onTimeframeChange(tf.value)}
                    className={`text-[10px] font-bold py-1 rounded transition text-center cursor-pointer ${
                      timeframe === tf.value
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                    title={tf.label}
                  >
                    {tf.tag}
                  </button>
                ))}
              </div>

              <button
                id="btn-refresh-data"
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                title="Reload live price data"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preset Pairs Pills Bar with Category Filters */}
      <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Popular Pairs:
            </span>
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-800/60 p-0.5 rounded-lg border border-slate-700/60 text-[11px]">
              <button
                type="button"
                onClick={() => setPresetCategory('ALL')}
                className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                  presetCategory === 'ALL'
                    ? 'bg-slate-700 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setPresetCategory('CRYPTO')}
                className={`px-2 py-0.5 rounded font-medium transition flex items-center gap-1 cursor-pointer ${
                  presetCategory === 'CRYPTO'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40'
                    : 'text-slate-400 hover:text-amber-300'
                }`}
              >
                <Coins className="w-3 h-3 text-amber-400" />
                Binance Crypto
              </button>
              <button
                type="button"
                onClick={() => setPresetCategory('EQUITY')}
                className={`px-2 py-0.5 rounded font-medium transition flex items-center gap-1 cursor-pointer ${
                  presetCategory === 'EQUITY'
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                    : 'text-slate-400 hover:text-cyan-300'
                }`}
              >
                <Building2 className="w-3 h-3 text-cyan-400" />
                Stocks
              </button>
              <button
                type="button"
                onClick={() => setPresetCategory('CROSS_ASSET')}
                className={`px-2 py-0.5 rounded font-medium transition flex items-center gap-1 cursor-pointer ${
                  presetCategory === 'CROSS_ASSET'
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40'
                    : 'text-slate-400 hover:text-emerald-300'
                }`}
              >
                <Globe2 className="w-3 h-3 text-emerald-400" />
                Cross-Asset
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filteredPresets.map((preset) => {
            const isSelected = 
              (symbolA === preset.stockA && symbolB === preset.stockB) ||
              (symbolA === preset.stockB && symbolB === preset.stockA);

            const isCryptoPreset = preset.assetType === 'CRYPTO';

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? isCryptoPreset
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold'
                      : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 font-semibold'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-700/60 hover:text-white hover:border-slate-600'
                }`}
                title={`${preset.nameA} vs ${preset.nameB} (${preset.description})`}
              >
                {isCryptoPreset && <Coins className="w-3 h-3 text-amber-400" />}
                <span className="font-mono font-bold text-slate-100">{preset.stockA}/{preset.stockB}</span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">({preset.category.split('/')[0]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Statistical Configuration Controls (Lookback slider & Calculation Method) */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
        {/* Lookback Slider & Presets */}
        <div className="lg:col-span-7 flex flex-col gap-2 bg-slate-800/40 px-3 py-2.5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-cyan-400 font-medium">
              <Sliders className="w-3.5 h-3.5" />
              <span>Z-Score Lookback Window ({timeframe.toUpperCase()}):</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-cyan-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                {formatLookbackUnit(lookbackPeriod, timeframe)}
              </span>
            </div>
          </div>

          {/* Quick presets dynamically adapting to timeframe */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {lookbackPresets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onLookbackChange(preset.value)}
                className={`py-1 px-2 rounded text-[10px] font-mono font-bold transition whitespace-nowrap cursor-pointer ${
                  lookbackPeriod === preset.value
                    ? 'bg-cyan-500 text-slate-950 shadow-sm font-extrabold'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
                title={`Set Z-score lookback window to ${preset.label}`}
              >
                {preset.label.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <input
              id="slider-lookback-window"
              type="range"
              min={2}
              max={maxLookback}
              step={1}
              value={Math.min(lookbackPeriod, maxLookback)}
              onChange={(e) => onLookbackChange(Math.max(2, Number(e.target.value)))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="text-[10px] font-mono text-slate-400 min-w-[65px] text-right">
              {lookbackPeriod} bars
            </span>
          </div>
        </div>

        {/* Model Spread Type */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-800/40 px-3 py-2.5 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <Layers className="w-3.5 h-3.5" />
              <span>Z-Score Base Formula:</span>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              type="button"
              onClick={() => onSpreadTypeChange('RATIO')}
              className={`flex-1 py-1.5 rounded text-[11px] font-semibold transition text-center cursor-pointer ${
                spreadType === 'RATIO'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Price Ratio (Asset A / Asset B)"
            >
              Price Ratio (A/B)
            </button>
            <button
              type="button"
              onClick={() => onSpreadTypeChange('RESIDUAL')}
              className={`flex-1 py-1.5 rounded text-[11px] font-semibold transition text-center cursor-pointer ${
                spreadType === 'RESIDUAL'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="OLS Regression Residual Spread (A - [α + β*B])"
            >
              OLS Residual (A - βB)
            </button>
          </div>
          <div className="text-[10px] text-slate-400 truncate">
            {spreadType === 'RATIO' 
              ? 'Ratio between Price A and Price B'
              : 'Stationary residual after OLS regression correction'}
          </div>
        </div>
      </div>
    </div>
  );
};
