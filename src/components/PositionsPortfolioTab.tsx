import React, { useState, useEffect, useRef } from 'react';
import { 
  PaperPosition, 
  PositionLeg 
} from '../types';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  DollarSign, 
  RefreshCw, 
  Trash2, 
  ExternalLink, 
  Percent, 
  Scale, 
  Target, 
  ShieldAlert, 
  Sparkles,
  Info,
  Check,
  LineChart,
  Edit3,
  Sliders,
  Save,
  X
} from 'lucide-react';

interface PositionsPortfolioTabProps {
  positions: PaperPosition[];
  onClosePosition: (id: string, reason?: 'MANUAL' | 'TAKE_PROFIT' | 'STOP_LOSS') => void;
  onUpdatePositionTargets?: (id: string, takeProfitZ: number, stopLossZ: number) => void;
  onClearHistory: () => void;
  onResetPortfolio: () => void;
  onNavigateToPair: (symbolA: string, symbolB: string) => void;
  onNavigateToPairTrading?: () => void;
  isLiveFeedActive: boolean;
  setIsLiveFeedActive: (active: boolean) => void;
  lastTickTimestamp: number;
}

function formatPrice(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return '$0.00';
  if (val < 0.0001) return `$${val.toFixed(7)}`;
  if (val < 1) return `$${val.toFixed(4)}`;
  if (val >= 1000) return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${val.toFixed(2)}`;
}

export const PositionsPortfolioTab: React.FC<PositionsPortfolioTabProps> = ({
  positions,
  onClosePosition,
  onUpdatePositionTargets,
  onClearHistory,
  onResetPortfolio,
  onNavigateToPair,
  onNavigateToPairTrading,
  isLiveFeedActive,
  setIsLiveFeedActive,
  lastTickTimestamp
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const [closingId, setClosingId] = useState<string | null>(null);
  
  // State for modifying Stop Loss & Take Profit of an open trade
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [editTP, setEditTP] = useState<number>(0);
  const [editSL, setEditSL] = useState<number>(0);
  const [savedSuccessId, setSavedSuccessId] = useState<string | null>(null);

  const openPositions = positions.filter(p => p.status === 'OPEN');
  const closedPositions = positions.filter(p => p.status === 'CLOSED');

  const startEditing = (pos: PaperPosition) => {
    setEditingPosId(pos.id);
    setEditTP(pos.takeProfitZ);
    setEditSL(pos.stopLossZ);
  };

  const cancelEditing = () => {
    setEditingPosId(null);
  };

  const handleSaveTargets = (posId: string) => {
    if (onUpdatePositionTargets) {
      onUpdatePositionTargets(posId, Number(editTP), Number(editSL));
    }
    setEditingPosId(null);
    setSavedSuccessId(posId);
    setTimeout(() => {
      setSavedSuccessId(null);
    }, 2500);
  };

  // Portfolio calculation
  const initialCapital = 100000; // $100k simulated account
  const totalOpenGrossPnL = openPositions.reduce((sum, p) => sum + (p.grossPnL || 0), 0);
  const totalOpenNetPnL = openPositions.reduce((sum, p) => sum + (p.netPnL || 0), 0);
  const totalRealizedNetPnL = closedPositions.reduce((sum, p) => sum + (p.netPnL || 0), 0);
  const totalFeesPaid = positions.reduce((sum, p) => sum + (p.totalFeesPaid || 0), 0);

  const currentPortfolioEquity = initialCapital + totalRealizedNetPnL + totalOpenNetPnL;
  const winningClosed = closedPositions.filter(p => p.netPnL > 0).length;
  const winRate = closedPositions.length > 0 ? (winningClosed / closedPositions.length) * 100 : 0;

  const handleManualClose = (posId: string) => {
    setClosingId(posId);
    setTimeout(() => {
      onClosePosition(posId, 'MANUAL');
      setClosingId(null);
    }, 200);
  };

  return (
    <div id="positions-portfolio-tab" className="space-y-6">
      
      {/* Top Banner with Quick Return Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-cyan-400" />
              My Positions &amp; Portfolio
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40">
              {openPositions.length} active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time live monitoring of all your market-neutral pair trades, individual legs, and profit targets.
          </p>
        </div>

        {onNavigateToPairTrading && (
          <button
            type="button"
            onClick={onNavigateToPairTrading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition cursor-pointer shrink-0"
          >
            <TrendingUp className="w-4 h-4 text-slate-950" />
            <span>+ Analyze &amp; Trade New Pair</span>
          </button>
        )}
      </div>

      {/* Portfolio Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Card 1: Total Portfolio Value */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-cyan-400" />
              Simulated Account Value
            </span>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-white">
              ${currentPortfolioEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Starting Capital: $100,000.00
            </div>
          </div>
        </div>

        {/* Card 2: Floating Unrealized P&L */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-purple-400" />
              Open Unrealized P&amp;L
            </span>
            <span className="text-[10px] px-1.5 py-0.5 bg-slate-800 rounded font-mono text-slate-300">
              {openPositions.length} positions
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-xl font-bold font-mono ${totalOpenNetPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {totalOpenNetPnL >= 0 ? '+' : ''}${totalOpenNetPnL.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Net after 0.05% round-trip fees
            </div>
          </div>
        </div>

        {/* Card 3: Realized P&L */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Realized Profit / Loss
            </span>
            <span className="text-[10px] px-1.5 py-0.5 bg-slate-800 rounded font-mono text-slate-300">
              {closedPositions.length} trades
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-xl font-bold font-mono ${totalRealizedNetPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {totalRealizedNetPnL >= 0 ? '+' : ''}${totalRealizedNetPnL.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Win Rate: <strong className="text-white font-mono">{winRate.toFixed(1)}%</strong>
            </div>
          </div>
        </div>

        {/* Card 4: Total Transaction Fees Paid */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-400" />
              Transaction Fees Paid
            </span>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-amber-400">
              -${totalFeesPaid.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              0.05% per leg (0% overnight)
            </div>
          </div>
        </div>

        {/* Card 5: Real-Time Engine Feed Status */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <RefreshCw className={`w-4 h-4 text-cyan-400 ${isLiveFeedActive ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
              Live 1s Price Feed
            </span>
            <span className={`w-2.5 h-2.5 rounded-full ${isLiveFeedActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                {isLiveFeedActive ? '● Live Active (1s)' : 'Paused'}
              </span>
              <span className="text-[10px] text-slate-400 block font-mono">
                Last tick: {new Date(lastTickTimestamp).toLocaleTimeString()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsLiveFeedActive(!isLiveFeedActive)}
              className={`px-2 py-1 rounded text-[11px] font-bold transition border cursor-pointer ${
                isLiveFeedActive 
                  ? 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white' 
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}
            >
              {isLiveFeedActive ? 'Pause' : 'Start'}
            </button>
          </div>
        </div>
      </div>

      {/* Persistence and Realistic Fee Explanation Banner */}
      <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-300">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Local Data Storage:</strong> All your positions, P&amp;L, and settings are automatically saved in your browser (<code className="text-cyan-300 font-mono text-[11px]">localStorage</code>). When you return, everything will be preserved.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetPortfolio}
            className="px-2.5 py-1 text-[11px] text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg transition cursor-pointer flex items-center gap-1"
            title="Reset simulated account to $100,000 and clear all positions"
          >
            <Trash2 className="w-3 h-3" />
            <span>Reset Account</span>
          </button>
        </div>
      </div>

      {/* Sub-tabs: Open Positions vs Closed Trades History */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('OPEN')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'OPEN'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-extrabold'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Open Positions ({openPositions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('CLOSED')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'CLOSED'
                ? 'bg-purple-500 text-slate-950 shadow-md shadow-purple-500/20 font-extrabold'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Closed History ({closedPositions.length})</span>
          </button>
        </div>

        {activeSubTab === 'CLOSED' && closedPositions.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* TAB 1: OPEN POSITIONS LIST */}
      {activeSubTab === 'OPEN' && (
        <div className="space-y-4">
          {openPositions.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              <div className="max-w-md mx-auto space-y-4">
                <Wallet className="w-12 h-12 text-slate-600 mx-auto" />
                <div>
                  <h4 className="text-base font-bold text-white">No open pair trades</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Select a stock or crypto pair in the analysis view and open a simulated market-neutral position at the bottom of the page with automated Z-Score Take-Profit and Stop-Loss.
                  </p>
                </div>
                {onNavigateToPairTrading && (
                  <button
                    type="button"
                    onClick={onNavigateToPairTrading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Go to Pair Trading &amp; Analysis</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {openPositions.map((pos) => {
                const isShortALongB = pos.type === 'SHORT_A_LONG_B';
                
                // Calculate leg percent changes
                const pctChangeA = pos.entryPriceA > 0 ? ((pos.currentPriceA - pos.entryPriceA) / pos.entryPriceA) * 100 : 0;
                const pctChangeB = pos.entryPriceB > 0 ? ((pos.currentPriceB - pos.entryPriceB) / pos.entryPriceB) * 100 : 0;
                
                // Leg returns according to long/short
                const legAReturnPct = isShortALongB ? -pctChangeA : pctChangeA;
                const legBReturnPct = isShortALongB ? pctChangeB : -pctChangeB;

                // Distance to TP and SL
                const zDistToTP = Math.abs(pos.currentZScore - pos.takeProfitZ);
                const zDistToSL = Math.abs(pos.currentZScore - pos.stopLossZ);

                return (
                  <div 
                    key={pos.id}
                    className="bg-slate-900/90 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 shadow-xl transition space-y-4 relative overflow-hidden"
                  >
                    {/* Header bar of position */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-800">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigateToPair(pos.symbolA, pos.symbolB)}
                          className="text-base font-bold text-white font-mono hover:text-cyan-400 transition flex items-center gap-1.5"
                          title="Click to open this pair in the charts"
                        >
                          <span>{pos.symbolA}</span>
                          <span className="text-slate-500">/</span>
                          <span>{pos.symbolB}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                        </button>

                        {/* Strategy badge */}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                          isShortALongB 
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' 
                            : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {isShortALongB ? `Short ${pos.symbolA} / Long ${pos.symbolB}` : `Long ${pos.symbolA} / Short ${pos.symbolB}`}
                        </span>

                        {/* Fixed Timeframe & Lookback Bars (Non-modifiable during trade) */}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30" title="Fixed timeframe when the trade was opened (read-only)">
                          {pos.timeframe?.toUpperCase() || '1Y'}
                        </span>

                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700" title="Fixed Z-score lookback bars (read-only)">
                          {pos.lookbackBars || 30} bars
                        </span>

                        <span className="text-xs text-slate-400 font-mono">
                          Allocation: ${pos.capitalAllocated.toLocaleString()}
                        </span>
                        
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Opened: {pos.entryDate}
                        </span>
                      </div>

                      {/* Total Pair P&L and Close Button */}
                      <div className="flex items-center gap-2.5 sm:gap-4 w-full md:w-auto justify-between md:justify-end">
                        <div className="text-right">
                          <div className="text-xs text-slate-400">Net Pair Return:</div>
                          <div className={`text-lg font-bold font-mono ${pos.netPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pos.netPnL >= 0 ? '+' : ''}${pos.netPnL.toFixed(2)} ({pos.returnPct >= 0 ? '+' : ''}{pos.returnPct.toFixed(2)}%)
                          </div>
                        </div>

                        {/* View Chart Button */}
                        <button
                          type="button"
                          onClick={() => onNavigateToPair(pos.symbolA, pos.symbolB)}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 hover:border-cyan-400 transition cursor-pointer shadow-sm flex items-center gap-1.5 group"
                          title={`Open ${pos.symbolA}/${pos.symbolB} in charts`}
                        >
                          <LineChart className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
                          <span>View Chart</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleManualClose(pos.id)}
                          disabled={closingId === pos.id}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-400 text-slate-950 transition cursor-pointer shadow flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Close Position</span>
                        </button>
                      </div>
                    </div>

                    {/* TWO-COLUMN DETAILED LEG BREAKDOWN */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* LEG A CARD */}
                      <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${isShortALongB ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                            <span className="font-bold text-white font-mono">{pos.symbolA}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-extrabold ${
                              isShortALongB ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {isShortALongB ? 'SHORT' : 'LONG'}
                            </span>
                          </div>
                          
                          {/* Leg A PnL */}
                          <div className={`font-mono font-bold text-sm ${pos.pnlLegA >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pos.pnlLegA >= 0 ? '+' : ''}${pos.pnlLegA.toFixed(2)} ({legAReturnPct >= 0 ? '+' : ''}{legAReturnPct.toFixed(2)}%)
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-800/80">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Shares:</span>
                            <span className="font-mono font-bold text-slate-200">{pos.sharesA.toFixed(pos.sharesA < 1 ? 4 : 2)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Entry Price:</span>
                            <span className="font-mono text-slate-300">{formatPrice(pos.entryPriceA)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Current Price:</span>
                            <span className="font-mono font-bold text-cyan-400">{formatPrice(pos.currentPriceA)}</span>
                          </div>
                        </div>
                      </div>

                      {/* LEG B CARD */}
                      <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${isShortALongB ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                            <span className="font-bold text-white font-mono">{pos.symbolB}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-extrabold ${
                              isShortALongB ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                            }`}>
                              {isShortALongB ? 'LONG' : 'SHORT'}
                            </span>
                          </div>
                          
                          {/* Leg B PnL */}
                          <div className={`font-mono font-bold text-sm ${pos.pnlLegB >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pos.pnlLegB >= 0 ? '+' : ''}${pos.pnlLegB.toFixed(2)} ({legBReturnPct >= 0 ? '+' : ''}{legBReturnPct.toFixed(2)}%)
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-800/80">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Shares:</span>
                            <span className="font-mono font-bold text-slate-200">{pos.sharesB.toFixed(pos.sharesB < 1 ? 4 : 2)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Entry Price:</span>
                            <span className="font-mono text-slate-300">{formatPrice(pos.entryPriceB)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Current Price:</span>
                            <span className="font-mono font-bold text-emerald-400">{formatPrice(pos.currentPriceB)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Z-SCORE TARGET MONITOR & EDITABLE SL / TP */}
                    <div className="p-3.5 bg-slate-950/50 rounded-xl border border-slate-800 text-xs space-y-3">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        {/* Z-Scores tracker */}
                        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Fixed Parameters:</span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-cyan-300">
                                {pos.timeframe?.toUpperCase() || '1Y'}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-slate-200">
                                {pos.lookbackBars || 30} bars
                              </span>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-400 block">Entry Z-Score:</span>
                            <span className="font-mono font-bold text-slate-300">
                              {pos.entryZScore >= 0 ? `+${pos.entryZScore.toFixed(2)}` : pos.entryZScore.toFixed(2)}σ
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-purple-300 font-semibold block flex items-center gap-1">
                              <Activity className="w-3 h-3 text-purple-400" />
                              Live Z-Score:
                            </span>
                            <span className={`font-mono font-extrabold text-sm ${pos.currentZScore >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {pos.currentZScore >= 0 ? `+${pos.currentZScore.toFixed(2)}` : pos.currentZScore.toFixed(2)}σ
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-emerald-400 block flex items-center gap-1">
                              <Target className="w-3 h-3 text-emerald-400" />
                              Take-Profit Target:
                            </span>
                            <span className="font-mono font-bold text-emerald-400">
                              {pos.takeProfitZ >= 0 ? `+${pos.takeProfitZ.toFixed(2)}` : pos.takeProfitZ.toFixed(2)}σ
                              <span className="text-[10px] text-slate-400 ml-1">(&Delta; {zDistToTP.toFixed(2)}σ)</span>
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-rose-400 block flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3 text-rose-400" />
                              Stop-Loss Target:
                            </span>
                            <span className="font-mono font-bold text-rose-400">
                              {pos.stopLossZ >= 0 ? `+${pos.stopLossZ.toFixed(2)}` : pos.stopLossZ.toFixed(2)}σ
                              <span className="text-[10px] text-slate-400 ml-1">(&Delta; {zDistToSL.toFixed(2)}σ)</span>
                            </span>
                          </div>
                        </div>

                        {/* Edit Targets & Fee Transparency */}
                        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-2 md:pt-0">
                          <div className="text-right text-[11px] text-slate-400">
                            <div>Gross: <span className="font-mono font-bold text-slate-200">${pos.grossPnL.toFixed(2)}</span></div>
                            <div className="text-amber-400">Fee: <span className="font-mono font-bold">-${pos.totalFeesPaid.toFixed(2)}</span></div>
                          </div>

                          <button
                            type="button"
                            onClick={() => startEditing(pos)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                            title="Adjust Take-Profit or Stop-Loss Z-Score targets"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Adjust TP/SL</span>
                          </button>
                        </div>
                      </div>

                      {/* Saved Success Confirmation Message */}
                      {savedSuccessId === pos.id && (
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Stop-Loss &amp; Take-Profit targets updated successfully for {pos.symbolA}/{pos.symbolB}!</span>
                        </div>
                      )}

                      {/* INLINE TP / SL TARGETS EDITOR */}
                      {editingPosId === pos.id && (
                        <div className="p-3.5 bg-slate-900 border border-cyan-500/30 rounded-xl space-y-3 mt-2 shadow-inner">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                              <Sliders className="w-4 h-4 text-cyan-400" />
                              Adjust Z-Score Targets for {pos.symbolA} / {pos.symbolB}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Current Live Z: <span className="font-mono font-bold text-white">{pos.currentZScore >= 0 ? `+${pos.currentZScore.toFixed(2)}` : pos.currentZScore.toFixed(2)}σ</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Take Profit Editor */}
                            <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <label className="font-semibold text-emerald-400 flex items-center gap-1">
                                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                                  Take-Profit Target (Z-Score):
                                </label>
                                <span className="font-mono font-bold text-emerald-300 bg-slate-800 px-1.5 py-0.5 rounded text-[11px]">
                                  {editTP >= 0 ? `+${Number(editTP).toFixed(2)}` : Number(editTP).toFixed(2)}σ
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                {(isShortALongB ? [0.0, 0.5, 0.8, -0.5] : [0.0, -0.5, -0.8, 0.5]).map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setEditTP(val)}
                                    className={`flex-1 py-1 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                                      editTP === val 
                                        ? 'bg-emerald-500 text-slate-950 font-extrabold'
                                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                    }`}
                                  >
                                    {val >= 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}σ
                                  </button>
                                ))}
                              </div>

                              <input
                                type="range"
                                min={-4.0}
                                max={4.0}
                                step={0.05}
                                value={editTP}
                                onChange={(e) => setEditTP(Number(e.target.value))}
                                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                              />
                            </div>

                            {/* Stop Loss Editor */}
                            <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <label className="font-semibold text-rose-400 flex items-center gap-1">
                                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                                  Stop-Loss Target (Z-Score):
                                </label>
                                <span className="font-mono font-bold text-rose-300 bg-slate-800 px-1.5 py-0.5 rounded text-[11px]">
                                  {editSL >= 0 ? `+${Number(editSL).toFixed(2)}` : Number(editSL).toFixed(2)}σ
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                {(isShortALongB ? [2.5, 3.0, 3.5, 4.0] : [-2.5, -3.0, -3.5, -4.0]).map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setEditSL(val)}
                                    className={`flex-1 py-1 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                                      editSL === val 
                                        ? 'bg-rose-500 text-slate-950 font-extrabold'
                                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                    }`}
                                  >
                                    {val >= 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}σ
                                  </button>
                                ))}
                              </div>

                              <input
                                type="range"
                                min={-5.0}
                                max={5.0}
                                step={0.05}
                                value={editSL}
                                onChange={(e) => setEditSL(Number(e.target.value))}
                                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-400"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveTargets(pos.id)}
                              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition flex items-center gap-1.5 shadow cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Save Targets</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLOSED TRADES HISTORY */}
      {activeSubTab === 'CLOSED' && (
        <div className="space-y-4">
          {closedPositions.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              <Clock className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">No closed trades yet</h4>
              <p className="text-xs text-slate-400 mt-1">
                When a position is closed manually or triggered automatically via Take-Profit or Stop-Loss, the final results will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono">
                  <tr>
                    <th className="p-3.5">Pair / Direction</th>
                    <th className="p-3.5">Dates (Open / Closed)</th>
                    <th className="p-3.5">Entry Z &rarr; Exit Z</th>
                    <th className="p-3.5">Close Reason</th>
                    <th className="p-3.5 text-right">Gross P&amp;L</th>
                    <th className="p-3.5 text-right">Fees Paid</th>
                    <th className="p-3.5 text-right">Net Result</th>
                    <th className="p-3.5 text-center">Chart</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {closedPositions.map((pos) => {
                    const isWin = pos.netPnL > 0;
                    return (
                      <tr key={pos.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => onNavigateToPair(pos.symbolA, pos.symbolB)}
                            className="font-bold text-white font-mono flex items-center gap-1.5 hover:text-cyan-400 transition cursor-pointer"
                            title="View this pair in charts"
                          >
                            <span>{pos.symbolA} / {pos.symbolB}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                          </button>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {pos.type === 'SHORT_A_LONG_B' ? `Short ${pos.symbolA} / Long ${pos.symbolB}` : `Long ${pos.symbolA} / Short ${pos.symbolB}`}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 font-mono text-[10px]">
                            <span className="px-1.5 py-0.5 bg-slate-800 text-cyan-300 rounded border border-slate-700 font-bold">
                              {pos.timeframe?.toUpperCase() || '1Y'}
                            </span>
                            <span className="px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                              {pos.lookbackBars || 30} bars
                            </span>
                          </div>
                        </td>

                        <td className="p-3.5 text-slate-300 font-mono text-[11px]">
                          <div>In: {pos.entryDate}</div>
                          <div className="text-slate-400">Out: {pos.closedDate || 'Recent'}</div>
                        </td>

                        <td className="p-3.5 font-mono text-[11px]">
                          <div className="text-slate-300">
                            {pos.entryZScore >= 0 ? `+${pos.entryZScore.toFixed(2)}` : pos.entryZScore.toFixed(2)}σ &rarr;{' '}
                            <span className="font-bold text-cyan-300">
                              {(pos.closedZScore ?? pos.currentZScore) >= 0 ? `+${(pos.closedZScore ?? pos.currentZScore).toFixed(2)}` : (pos.closedZScore ?? pos.currentZScore).toFixed(2)}σ
                            </span>
                          </div>
                        </td>

                        <td className="p-3.5">
                          {pos.closeReason === 'TAKE_PROFIT' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              <Target className="w-3 h-3" />
                              Take-Profit Hit
                            </span>
                          )}
                          {pos.closeReason === 'STOP_LOSS' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                              <ShieldAlert className="w-3 h-3" />
                              Stop-Loss Triggered
                            </span>
                          )}
                          {(!pos.closeReason || pos.closeReason === 'MANUAL') && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                              <Check className="w-3 h-3" />
                              Manually Closed
                            </span>
                          )}
                        </td>

                        <td className="p-3.5 text-right font-mono text-slate-200">
                          ${pos.grossPnL.toFixed(2)}
                        </td>

                        <td className="p-3.5 text-right font-mono text-amber-400">
                          -${pos.totalFeesPaid.toFixed(2)}
                        </td>

                        <td className={`p-3.5 text-right font-mono font-bold text-sm ${isWin ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {pos.netPnL >= 0 ? '+' : ''}${pos.netPnL.toFixed(2)}
                          <span className="block text-[10px]">
                            ({pos.returnPct >= 0 ? '+' : ''}{pos.returnPct.toFixed(2)}%)
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => onNavigateToPair(pos.symbolA, pos.symbolB)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400 transition text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            title="View chart of this pair"
                          >
                            <LineChart className="w-3.5 h-3.5 text-cyan-400" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
