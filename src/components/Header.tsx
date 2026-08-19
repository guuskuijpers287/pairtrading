import React from 'react';
import { Activity, ArrowRightLeft, Sparkles, TrendingUp, Info, Wallet, BarChart2, Layers, Crosshair, Heart, BookOpen } from 'lucide-react';

export type MainPageType = 'ANALYSIS' | 'HUNTER' | 'FAVORITES' | 'POSITIONS' | 'EXPLANATION';

interface HeaderProps {
  symbolA: string;
  symbolB: string;
  isCointegrated: boolean;
  pValue: number;
  zScore: number;
  openPositionsCount?: number;
  favoritesCount?: number;
  activeMainPage: MainPageType;
  onChangeMainPage: (page: MainPageType) => void;
  portfolioEquity: number;
  totalNetPnL: number;
}

export const Header: React.FC<HeaderProps> = ({
  symbolA,
  symbolB,
  isCointegrated,
  pValue,
  zScore,
  openPositionsCount = 0,
  favoritesCount = 0,
  activeMainPage,
  onChangeMainPage,
  portfolioEquity,
  totalNetPnL
}) => {
  return (
    <header id="app-header" className="bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Brand & Main Navigation */}
          <div className="flex items-center gap-3 md:gap-5 overflow-x-auto scrollbar-none py-1">
            <div 
              onClick={() => onChangeMainPage('ANALYSIS')}
              className="flex items-center gap-2.5 cursor-pointer group shrink-0"
              title="Return to Pair Trading & Analysis"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-cyan-500/20 group-hover:scale-105 transition">
                <ArrowRightLeft className="w-4.5 h-4.5 text-slate-950" />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base tracking-tight text-white">
                    Pair Trading
                  </span>
                  <span className="text-[10px] font-extrabold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.2 rounded">
                    PRO
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs: Pair Trading Analysis, Hunter, Favorites, Positions */}
            <nav className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 shadow-inner shrink-0">
              <button
                id="nav-btn-pair-analysis"
                type="button"
                onClick={() => onChangeMainPage('ANALYSIS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeMainPage === 'ANALYSIS'
                    ? 'bg-cyan-500 text-slate-950 shadow font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Pair Trading &amp; Analysis</span>
              </button>

              <button
                id="nav-btn-hunter"
                type="button"
                onClick={() => onChangeMainPage('HUNTER')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeMainPage === 'HUNTER'
                    ? 'bg-rose-500 text-slate-950 shadow font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Hunter</span>
              </button>

              <button
                id="nav-btn-favorites"
                type="button"
                onClick={() => onChangeMainPage('FAVORITES')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer relative ${
                  activeMainPage === 'FAVORITES'
                    ? 'bg-rose-600 text-white shadow font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${activeMainPage === 'FAVORITES' || favoritesCount > 0 ? 'fill-current' : ''}`} />
                <span className="whitespace-nowrap">Favorite Pairs</span>
                {favoritesCount > 0 && (
                  <span className="px-1.5 py-0.2 bg-rose-500 text-white rounded-full text-[10px] font-black shadow-sm">
                    {favoritesCount}
                  </span>
                )}
              </button>

              <button
                id="nav-btn-my-positions"
                type="button"
                onClick={() => onChangeMainPage('POSITIONS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer relative ${
                  activeMainPage === 'POSITIONS'
                    ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-slate-950 shadow font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">My Positions</span>
                {openPositionsCount > 0 ? (
                  <span className="px-1.5 py-0.2 bg-emerald-400 text-slate-950 rounded-full text-[10px] font-black shadow-sm">
                    {openPositionsCount}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-mono">0</span>
                )}
              </button>
            </nav>
          </div>

          {/* Right Section: Fixed Bank Balance & Active Pair Status */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            
            {/* Active Pair Quick Badge (visible on analysis page) */}
            {activeMainPage === 'ANALYSIS' && (
              <div className="hidden xl:flex items-center gap-2 bg-slate-800/60 border border-slate-700/60 rounded-xl px-3 py-1 text-xs">
                <span className="text-slate-400 font-medium">Active:</span>
                <span className="font-bold text-cyan-400 font-mono">{symbolA}</span>
                <span className="text-slate-500">/</span>
                <span className="font-bold text-emerald-400 font-mono">{symbolB}</span>
                <span className={`ml-1 text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  isCointegrated ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  p={pValue.toFixed(3)}
                </span>
              </div>
            )}

            {/* ALWAYS PINNED BANK BALANCE / SIMULATED EQUITY CARD */}
            <div 
              onClick={() => onChangeMainPage('POSITIONS')}
              className="flex items-center gap-2.5 bg-gradient-to-r from-slate-900 to-slate-950 border border-cyan-500/30 hover:border-cyan-400/60 rounded-xl px-3 py-1.5 shadow-md cursor-pointer transition group"
              title="Click to view open positions and P&L"
            >
              <div className="p-1 rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 font-medium flex items-center justify-end gap-1">
                  <span>Bank Balance</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold font-mono text-white">
                    ${portfolioEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`text-[10px] font-mono font-bold ${totalNetPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ({totalNetPnL >= 0 ? '+' : ''}${totalNetPnL.toFixed(0)})
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};


