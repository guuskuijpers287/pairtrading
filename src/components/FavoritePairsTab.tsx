import React, { useState } from 'react';
import { 
  Heart, 
  ArrowRight, 
  Trash2, 
  ShieldCheck, 
  Activity, 
  TrendingUp, 
  Layers, 
  Coins, 
  Search, 
  Sparkles,
  ExternalLink,
  Info
} from 'lucide-react';
import { FavoritePair } from '../types';

interface FavoritePairsTabProps {
  favorites: FavoritePair[];
  onRemoveFavorite: (pairId: string) => void;
  onSelectPair: (symA: string, symB: string, tf?: string, lookback?: number) => void;
  onNavigateToHunter: () => void;
  onNavigateToAnalysis: () => void;
}

export const FavoritePairsTab: React.FC<FavoritePairsTabProps> = ({
  favorites,
  onRemoveFavorite,
  onSelectPair,
  onNavigateToHunter,
  onNavigateToAnalysis
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'ALL' | 'EQUITY' | 'CRYPTO'>('ALL');

  const filteredFavorites = favorites.filter(fav => {
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = 
      !q || 
      fav.symbolA.toLowerCase().includes(q) ||
      fav.symbolB.toLowerCase().includes(q) ||
      (fav.nameA && fav.nameA.toLowerCase().includes(q)) ||
      (fav.nameB && fav.nameB.toLowerCase().includes(q)) ||
      (fav.category && fav.category.toLowerCase().includes(q));

    const matchType = 
      filterType === 'ALL' ||
      (filterType === 'CRYPTO' && fav.assetType === 'CRYPTO') ||
      (filterType === 'EQUITY' && fav.assetType !== 'CRYPTO');

    return matchQuery && matchType;
  });

  const renderPBadge = (pValue?: number) => {
    if (pValue === undefined) return null;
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
          <ShieldCheck className="w-3 h-3 text-cyan-400 shrink-0" />
          P = {pValue.toFixed(3)} (&gt;95%)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
          P = {pValue.toFixed(3)}
        </span>
      );
    }
  };

  const renderZBadge = (z?: number) => {
    if (z === undefined) return null;
    if (z >= 2.0) {
      return (
        <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
          +{z.toFixed(2)}σ (Short A)
        </span>
      );
    } else if (z <= -2.0) {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
          {z.toFixed(2)}σ (Long A)
        </span>
      );
    } else if (Math.abs(z) <= 0.5) {
      return (
        <span className="inline-flex items-center gap-1 text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded text-[11px] font-mono">
          {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)}σ (Mean)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-slate-300 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
          {z >= 0 ? `+${z.toFixed(2)}` : z.toFixed(2)}σ
        </span>
      );
    }
  };

  return (
    <div id="favorites-portfolio-tab" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center shadow-lg shadow-rose-500/10">
              <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">Favorite Pairs</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {favorites.length} {favorites.length === 1 ? 'Pair' : 'Pairs'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Your saved trading pairs and cointegration monitoring watchlist.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateToHunter}
              className="px-3.5 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Discover Pairs (Hunter)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Filters */}
      {favorites.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'ALL'
                  ? 'bg-rose-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('EQUITY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'EQUITY'
                  ? 'bg-rose-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Stocks / ETFs ({favorites.filter(f => f.assetType !== 'CRYPTO').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('CRYPTO')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterType === 'CRYPTO'
                  ? 'bg-rose-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Crypto ({favorites.filter(f => f.assetType === 'CRYPTO').length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search favorites..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg text-xs text-white pl-8 pr-3 py-1.5 outline-none focus:border-rose-500"
            />
          </div>
        </div>
      )}

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <div className="py-16 px-4 text-center bg-slate-900/60 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mx-auto flex items-center justify-center shadow-lg shadow-rose-500/10">
            <Heart className="w-8 h-8 text-rose-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No favorite pairs saved yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Click the heart (<span className="text-rose-400">❤️</span>) on any asset pair in the <strong>Arbitrage Hunter</strong> or <strong>Pair Trading &amp; Analysis</strong> page to save it directly to this watchlist.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onNavigateToHunter}
              className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Go to Hunter</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToAnalysis}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700"
            >
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Go to Pair Trading &amp; Analysis</span>
            </button>
          </div>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="py-10 text-center text-slate-400 text-xs bg-slate-900/40 rounded-xl border border-slate-800">
          No favorites found matching "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredFavorites.map((fav, idx) => (
            <div
              key={fav.id || `${fav.symbolA}_${fav.symbolB}`}
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition duration-200 shadow-md group"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left: Tickers, Names & Sector */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 border border-slate-700">
                    {idx + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-lg text-white tracking-wide">
                        <span className="text-cyan-400">{fav.symbolA}</span>
                        <span className="text-slate-400 mx-1.5">/</span>
                        <span className="text-emerald-400">{fav.symbolB}</span>
                      </span>

                      {fav.category && (
                        <span className="text-[10px] font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                          {fav.category}
                        </span>
                      )}

                      {fav.assetType === 'CRYPTO' && (
                        <span className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Coins className="w-2.5 h-2.5 text-amber-400" />
                          Crypto
                        </span>
                      )}

                      {/* Timeframe & Lookback Bars Badges */}
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30" title="Saved timeframe for this pair">
                        {fav.timeframe?.toUpperCase() || '1Y'}
                      </span>

                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700" title="Saved lookback bars for the Z-score">
                        {fav.lookbackBars || 30} bars
                      </span>
                    </div>

                    {(fav.nameA || fav.nameB) && (
                      <div className="text-xs text-slate-300 mt-1">
                        {fav.nameA || fav.symbolA} vs {fav.nameB || fav.symbolB}
                      </div>
                    )}

                    {fav.economicThesis && (
                      <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {fav.economicThesis}
                      </div>
                    )}
                  </div>
                </div>

                {/* Middle: Metrics if available */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                  {fav.pValue !== undefined && (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">P-Score (ADF)</span>
                      {renderPBadge(fav.pValue)}
                    </div>
                  )}

                  {fav.currentZScore !== undefined && (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">Z-Score</span>
                      {renderZBadge(fav.currentZScore)}
                    </div>
                  )}

                  {(fav.beta !== undefined || fav.correlation !== undefined) && (
                    <div className="hidden sm:flex flex-col text-[11px] font-mono text-slate-400">
                      {fav.beta !== undefined && <span>β: <strong className="text-slate-200">{fav.beta}</strong></span>}
                      {fav.correlation !== undefined && <span>Corr: <strong className="text-slate-200">{fav.correlation}</strong></span>}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-auto lg:ml-2">
                    {/* Remove from favorites */}
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(fav.id)}
                      className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 transition cursor-pointer"
                      title="Remove from favorites"
                    >
                      <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                    </button>

                    {/* Primary Analyze & Trade Button */}
                    <button
                      type="button"
                      onClick={() => onSelectPair(fav.symbolA, fav.symbolB, fav.timeframe || '1y', fav.lookbackBars || 30)}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md shadow-cyan-500/20 cursor-pointer"
                    >
                      <span>Analyze &amp; Trade</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
