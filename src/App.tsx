import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header, MainPageType } from './components/Header';
import { StockSelector } from './components/StockSelector';
import { MetricsCards } from './components/MetricsCards';
import { ComparativePriceChart } from './components/ComparativePriceChart';
import { ZScoreChart } from './components/ZScoreChart';
import { RatioAndSpreadChart } from './components/RatioAndSpreadChart';
import { CointegrationDeepDive } from './components/CointegrationDeepDive';
import { MarketHunter } from './components/MarketHunter';
import { FavoritePairsTab } from './components/FavoritePairsTab';
import { TradeExecutionPanel } from './components/TradeExecutionPanel';
import { PositionsPortfolioTab } from './components/PositionsPortfolioTab';
import { StockData, StatisticalMetrics, AlignedDataPoint, PaperPosition, FavoritePair, HunterMatchPair } from './types';
import { calculatePairMetrics } from './utils/mathStats';
import { 
  TrendingUp, 
  Layers, 
  ShieldCheck, 
  AlertCircle, 
  Sparkles, 
  Activity, 
  HelpCircle, 
  BarChart3, 
  Crosshair, 
  Wallet,
  Heart
} from 'lucide-react';

const STORAGE_KEY = 'pair_trading_simulated_positions_v1';
const FAVORITES_STORAGE_KEY = 'pair_trading_favorites_v1';

export default function App() {
  const [activeMainPage, setActiveMainPage] = useState<MainPageType>('ANALYSIS');
  const [symbolA, setSymbolA] = useState<string>('KO');
  const [symbolB, setSymbolB] = useState<string>('PEP');
  const [timeframe, setTimeframe] = useState<string>('1y');
  const [lookbackPeriod, setLookbackPeriod] = useState<number>(30);
  const [spreadType, setSpreadType] = useState<'RATIO' | 'RESIDUAL'>('RATIO');
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'CHARTS' | 'SPREAD' | 'COINTEGRATION'>('CHARTS');

  const [stockAData, setStockAData] = useState<StockData | null>(null);
  const [stockBData, setStockBData] = useState<StockData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Simulated Paper Trading Positions State (Persisted in localStorage)
  const [positions, setPositions] = useState<PaperPosition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load positions from localStorage:', e);
    }
    return [];
  });

  // Favorite Pairs State (Persisted in localStorage)
  const [favorites, setFavorites] = useState<FavoritePair[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load favorites from localStorage:', e);
    }
    return [
      {
        id: 'KO_PEP',
        symbolA: 'KO',
        symbolB: 'PEP',
        nameA: 'Coca-Cola Company',
        nameB: 'PepsiCo Inc',
        category: '🥤 Consumer Staples & Beverages',
        assetType: 'EQUITY',
        economicThesis: 'Beverage and snack giants with identical cost structures and consumer demand profile.',
        timeframe: '1y',
        lookbackBars: 30,
        addedAt: Date.now()
      },
      {
        id: 'BTCUSDT_ETHUSDT',
        symbolA: 'BTCUSDT',
        symbolB: 'ETHUSDT',
        nameA: 'Bitcoin',
        nameB: 'Ethereum',
        category: '🪙 Crypto Majors',
        assetType: 'CRYPTO',
        economicThesis: 'Dominant cryptocurrency market leaders with strong liquidity coupling and macro correlation.',
        timeframe: '1y',
        lookbackBars: 30,
        addedAt: Date.now()
      }
    ];
  });

  const [isLiveFeedActive, setIsLiveFeedActive] = useState<boolean>(true);
  const [lastTickTimestamp, setLastTickTimestamp] = useState<number>(Date.now());

  // Save positions to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
    } catch (e) {
      console.warn('Failed to save positions to localStorage:', e);
    }
  }, [positions]);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.warn('Failed to save favorites to localStorage:', e);
    }
  }, [favorites]);

  // Fetch pair data from server API
  const fetchPairData = useCallback(async (symA: string, symB: string, range: string) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/stock/history?symbols=${encodeURIComponent(symA)},${encodeURIComponent(symB)}&range=${range}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Could not fetch market data`);
      }

      const json = await res.json();
      const dataA = json.data?.[symA.toUpperCase()];
      const dataB = json.data?.[symB.toUpperCase()];

      if (!dataA || !dataB || !dataA.candles?.length || !dataB.candles?.length) {
        throw new Error(`No price data available for ${symA} or ${symB}`);
      }

      setStockAData(dataA);
      setStockBData(dataB);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setErrorMsg(err.message || 'An error occurred while loading prices.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPairData(symbolA, symbolB, timeframe);
  }, [symbolA, symbolB, timeframe, fetchPairData]);

  const handleSelectPair = (symA: string, symB: string, tf?: string, lookback?: number) => {
    setSymbolA(symA.toUpperCase());
    setSymbolB(symB.toUpperCase());
    if (tf) {
      setTimeframe(tf);
    }
    if (lookback) {
      setLookbackPeriod(lookback);
    }
    setActiveMainPage('ANALYSIS');
  };

  // Toggle favorite from Hunter page
  const handleToggleFavoriteFromHunter = (pair: HunterMatchPair) => {
    const exists = favorites.some(
      f => (f.symbolA === pair.symbolA && f.symbolB === pair.symbolB) ||
           (f.symbolA === pair.symbolB && f.symbolB === pair.symbolA)
    );
    if (exists) {
      setFavorites(prev => prev.filter(
        f => !( (f.symbolA === pair.symbolA && f.symbolB === pair.symbolB) ||
                (f.symbolA === pair.symbolB && f.symbolB === pair.symbolA) )
      ));
    } else {
      const newFav: FavoritePair = {
        id: `${pair.symbolA}_${pair.symbolB}`,
        symbolA: pair.symbolA,
        symbolB: pair.symbolB,
        nameA: pair.nameA,
        nameB: pair.nameB,
        category: pair.category,
        assetType: pair.assetType,
        economicThesis: pair.economicThesis,
        pValue: pair.pValue,
        currentZScore: pair.currentZScore,
        beta: pair.beta,
        correlation: pair.correlation,
        timeframe: pair.timeframe || timeframe,
        lookbackBars: (pair as any).lookbackBars || (pair as any).lookbackWindow || lookbackPeriod || 30,
        addedAt: Date.now()
      };
      setFavorites(prev => [newFav, ...prev]);
    }
  };

  // Toggle favorite for current active pair in Pair Trading & Analysis
  const handleToggleFavoriteActivePair = () => {
    const exists = favorites.some(
      f => (f.symbolA === symbolA && f.symbolB === symbolB) ||
           (f.symbolA === symbolB && f.symbolB === symbolA)
    );
    if (exists) {
      setFavorites(prev => prev.filter(
        f => !( (f.symbolA === symbolA && f.symbolB === symbolB) ||
                (f.symbolA === symbolB && f.symbolB === symbolA) )
      ));
    } else {
      const newFav: FavoritePair = {
        id: `${symbolA}_${symbolB}`,
        symbolA: symbolA,
        symbolB: symbolB,
        nameA: stockAData?.shortName || symbolA,
        nameB: stockBData?.shortName || symbolB,
        category: 'Selected Pair',
        assetType: symbolA.includes('USDT') || symbolB.includes('USDT') ? 'CRYPTO' : 'EQUITY',
        economicThesis: `Custom pair trading combination ${symbolA} vs ${symbolB}.`,
        pValue: metrics?.cointegration?.pValue,
        currentZScore: metrics?.currentZScore,
        beta: metrics?.hedgeRatio,
        correlation: metrics?.correlation,
        timeframe: timeframe,
        lookbackBars: lookbackPeriod,
        addedAt: Date.now()
      };
      setFavorites(prev => [newFav, ...prev]);
    }
  };

  const handleRemoveFavorite = (pairId: string) => {
    setFavorites(prev => prev.filter(f => f.id !== pairId));
  };

  // Perform quantitative calculations
  let alignedData: AlignedDataPoint[] = [];
  let metrics: StatisticalMetrics | null = null;

  if (stockAData && stockBData) {
    const res = calculatePairMetrics(stockAData, stockBData, lookbackPeriod, spreadType);
    alignedData = res.alignedData;
    metrics = res.metrics;
  }

  // --- POSITION MANAGEMENT & LIVE 1-SECOND ENGINE ---
  const handleOpenPosition = (newPosData: Omit<PaperPosition, 'id' | 'entryTimestamp' | 'entryDate' | 'lastUpdatedTimestamp'>) => {
    const id = `pos_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();
    const dateStr = `${now.toLocaleDateString('en-US')} ${now.toLocaleTimeString('en-US')}`;

    const newPosition: PaperPosition = {
      timeframe: timeframe,
      lookbackBars: lookbackPeriod,
      ...newPosData,
      id,
      entryTimestamp: Date.now(),
      entryDate: dateStr,
      lastUpdatedTimestamp: Date.now()
    };

    setPositions(prev => [newPosition, ...prev]);
  };

  const handleClosePosition = useCallback((posId: string, reason: 'MANUAL' | 'TAKE_PROFIT' | 'STOP_LOSS' = 'MANUAL') => {
    setPositions(prev => prev.map(p => {
      if (p.id !== posId || p.status === 'CLOSED') return p;

      const now = new Date();
      const exitFee = Number(((p.sharesA * p.currentPriceA + p.sharesB * p.currentPriceB) * p.feeRate).toFixed(2));
      const totalFees = Number((p.entryFeesPaid + exitFee).toFixed(2));
      const netPnL = Number((p.grossPnL - totalFees).toFixed(2));
      const returnPct = Number(((netPnL / p.capitalAllocated) * 100).toFixed(2));

      return {
        ...p,
        status: 'CLOSED',
        closeReason: reason,
        closedTimestamp: Date.now(),
        closedDate: `${now.toLocaleDateString('en-US')} ${now.toLocaleTimeString('en-US')}`,
        closedPriceA: p.currentPriceA,
        closedPriceB: p.currentPriceB,
        closedZScore: p.currentZScore,
        exitFeesPaid: exitFee,
        totalFeesPaid: totalFees,
        netPnL,
        returnPct,
        lastUpdatedTimestamp: Date.now()
      };
    }));
  }, []);

  const handleClearHistory = () => {
    setPositions(prev => prev.filter(p => p.status === 'OPEN'));
  };

  const handleUpdatePositionTargets = (posId: string, newTakeProfitZ: number, newStopLossZ: number) => {
    setPositions(prev => prev.map(p => {
      if (p.id !== posId || p.status === 'CLOSED') return p;
      return {
        ...p,
        takeProfitZ: newTakeProfitZ,
        stopLossZ: newStopLossZ,
        lastUpdatedTimestamp: Date.now()
      };
    }));
  };

  const handleResetPortfolio = () => {
    if (window.confirm('Are you sure you want to reset your simulated account? All positions and history will be cleared.')) {
      setPositions([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const isIntraday = ['5m', '10m', '20m', '30m', '1h', '7h', '24h'].includes(timeframe);

  // 1-SECOND LIVE TICKING & TP/SL EVALUATION ENGINE FOR POSITIONS & ALL CHARTS
  useEffect(() => {
    if (!isLiveFeedActive) return;

    const interval = setInterval(() => {
      const tickTime = Date.now();
      setLastTickTimestamp(tickTime);

      let currentActivePriceA: number | null = null;
      let currentActivePriceB: number | null = null;

      // 1. If stock data exists, update live market prices & latest candle on every 1s tick
      if (stockAData && stockBData && stockAData.candles?.length > 0 && stockBData.candles?.length > 0) {
        const isCryptoA = symbolA.toUpperCase().endsWith('USDT') || symbolA.toUpperCase().endsWith('BTC') || (stockAData.isCrypto ?? false);
        const isCryptoB = symbolB.toUpperCase().endsWith('USDT') || symbolB.toUpperCase().endsWith('BTC') || (stockBData.isCrypto ?? false);

        const volA = isCryptoA ? 0.0009 : 0.0003;
        const volB = isCryptoB ? 0.0009 : 0.0003;

        const deltaPctA = (Math.random() - 0.496) * volA;
        const deltaPctB = (Math.random() - 0.496) * volB;

        const curCloseA = stockAData.regularMarketPrice || stockAData.candles[stockAData.candles.length - 1].close;
        const curCloseB = stockBData.regularMarketPrice || stockBData.candles[stockBData.candles.length - 1].close;

        const newPriceA = Math.max(0.000001, Number((curCloseA * (1 + deltaPctA)).toFixed(curCloseA < 1 ? 6 : 2)));
        const newPriceB = Math.max(0.000001, Number((curCloseB * (1 + deltaPctB)).toFixed(curCloseB < 1 ? 6 : 2)));

        currentActivePriceA = newPriceA;
        currentActivePriceB = newPriceB;

        // Update Stock A candles & prices
        const lastCandleA = { ...stockAData.candles[stockAData.candles.length - 1] };
        lastCandleA.close = newPriceA;
        if (newPriceA > lastCandleA.high) lastCandleA.high = newPriceA;
        if (newPriceA < lastCandleA.low) lastCandleA.low = newPriceA;
        const updatedCandlesA = [...stockAData.candles.slice(0, -1), lastCandleA];
        const prevA = stockAData.previousClose || stockAData.candles[0].open;
        const chgA = Number((newPriceA - prevA).toFixed(newPriceA < 1 ? 6 : 2));
        const pctA = Number(((chgA / prevA) * 100).toFixed(2));

        setStockAData({
          ...stockAData,
          regularMarketPrice: newPriceA,
          regularMarketChange: chgA,
          regularMarketChangePercent: pctA,
          candles: updatedCandlesA
        });

        // Update Stock B candles & prices
        const lastCandleB = { ...stockBData.candles[stockBData.candles.length - 1] };
        lastCandleB.close = newPriceB;
        if (newPriceB > lastCandleB.high) lastCandleB.high = newPriceB;
        if (newPriceB < lastCandleB.low) lastCandleB.low = newPriceB;
        const updatedCandlesB = [...stockBData.candles.slice(0, -1), lastCandleB];
        const prevB = stockBData.previousClose || stockBData.candles[0].open;
        const chgB = Number((newPriceB - prevB).toFixed(newPriceB < 1 ? 6 : 2));
        const pctB = Number(((chgB / prevB) * 100).toFixed(2));

        setStockBData({
          ...stockBData,
          regularMarketPrice: newPriceB,
          regularMarketChange: chgB,
          regularMarketChangePercent: pctB,
          candles: updatedCandlesB
        });
      }

      // 2. Update Open Positions and evaluate TP/SL
      setPositions(prev => {
        const hasOpen = prev.some(p => p.status === 'OPEN');
        if (!hasOpen) return prev;

        return prev.map(pos => {
          if (pos.status === 'CLOSED') return pos;

          let newPriceA: number;
          let newPriceB: number;

          // If position is for the active pair, sync with live prices
          if (pos.symbolA === symbolA && pos.symbolB === symbolB && currentActivePriceA && currentActivePriceB) {
            newPriceA = currentActivePriceA;
            newPriceB = currentActivePriceB;
          } else {
            const isAStock = pos.entryPriceA > 10;
            const volA = isAStock ? 0.0006 : 0.0015;
            const volB = isAStock ? 0.0006 : 0.0015;

            const deltaPctA = (Math.random() - 0.495) * volA;
            const deltaPctB = (Math.random() - 0.495) * volB;

            newPriceA = Math.max(0.000001, pos.currentPriceA * (1 + deltaPctA));
            newPriceB = Math.max(0.000001, pos.currentPriceB * (1 + deltaPctB));
          }

          let pnlA = 0;
          let pnlB = 0;

          if (pos.type === 'SHORT_A_LONG_B') {
            pnlA = pos.sharesA * (pos.entryPriceA - newPriceA);
            pnlB = pos.sharesB * (newPriceB - pos.entryPriceB);
          } else {
            pnlA = pos.sharesA * (newPriceA - pos.entryPriceA);
            pnlB = pos.sharesB * (pos.entryPriceB - newPriceB);
          }

          const grossPnL = Number((pnlA + pnlB).toFixed(2));
          const exitFeeEstimated = Number(((pos.sharesA * newPriceA + pos.sharesB * newPriceB) * pos.feeRate).toFixed(2));
          const totalFees = Number((pos.entryFeesPaid + exitFeeEstimated).toFixed(2));
          const netPnL = Number((grossPnL - totalFees).toFixed(2));
          const returnPct = Number(((netPnL / pos.capitalAllocated) * 100).toFixed(2));

          // Exact live Z-score calculation based on timeframe, lookback bars, and statistical baseline
          let newZ: number;
          if (pos.symbolA === symbolA && pos.symbolB === symbolB && pos.timeframe === timeframe && pos.lookbackBars === lookbackPeriod && metrics?.currentZScore !== undefined) {
            newZ = Number(metrics.currentZScore.toFixed(2));
          } else {
            const currentSpread = pos.spreadType === 'RESIDUAL'
              ? (newPriceA - ((pos.olsAlpha || 0) + (pos.hedgeRatio || 1) * newPriceB))
              : (newPriceA / (newPriceB || 1));
            const mean = pos.meanRatio ?? (pos.entryPriceA / (pos.entryPriceB || 1));
            const std = (pos.stdRatio && pos.stdRatio > 0) ? pos.stdRatio : (Math.abs(mean) * 0.015);
            newZ = Number(((currentSpread - mean) / (std || 0.001)).toFixed(2));
          }

          // Dynamic, Direction-Aware Take-Profit and Stop-Loss Evaluation
          let autoCloseReason: 'TAKE_PROFIT' | 'STOP_LOSS' | null = null;

          // Check Take-Profit: only trigger if newZ moved beyond takeProfitZ from the entry side
          if (pos.takeProfitZ < pos.entryZScore) {
            // Target is a decrease in Z (e.g. +3.32 -> 0.00)
            if (newZ <= pos.takeProfitZ) {
              autoCloseReason = 'TAKE_PROFIT';
            }
          } else if (pos.takeProfitZ > pos.entryZScore) {
            // Target is an increase in Z (e.g. -2.50 -> 0.00 or +1.5 -> +3.0)
            if (newZ >= pos.takeProfitZ) {
              autoCloseReason = 'TAKE_PROFIT';
            }
          }

          // Check Stop-Loss: only trigger if newZ moved beyond stopLossZ in the loss direction
          if (!autoCloseReason) {
            if (pos.stopLossZ > pos.entryZScore) {
              // Risk is Z rising higher against position
              if (newZ >= pos.stopLossZ) {
                autoCloseReason = 'STOP_LOSS';
              }
            } else if (pos.stopLossZ < pos.entryZScore) {
              // Risk is Z falling lower against position
              if (newZ <= pos.stopLossZ) {
                autoCloseReason = 'STOP_LOSS';
              }
            }
          }

          if (autoCloseReason) {
            const now = new Date();
            return {
              ...pos,
              currentPriceA: Number(newPriceA.toFixed(newPriceA < 1 ? 6 : 2)),
              currentPriceB: Number(newPriceB.toFixed(newPriceB < 1 ? 6 : 2)),
              pnlLegA: Number(pnlA.toFixed(2)),
              pnlLegB: Number(pnlB.toFixed(2)),
              grossPnL,
              exitFeesPaid: exitFeeEstimated,
              totalFeesPaid: totalFees,
              netPnL,
              returnPct,
              currentZScore: newZ,
              status: 'CLOSED',
              closeReason: autoCloseReason,
              closedTimestamp: Date.now(),
              closedDate: `${now.toLocaleDateString('en-US')} ${now.toLocaleTimeString('en-US')}`,
              closedPriceA: newPriceA,
              closedPriceB: newPriceB,
              closedZScore: newZ,
              lastUpdatedTimestamp: Date.now()
            };
          }

          return {
            ...pos,
            currentPriceA: Number(newPriceA.toFixed(newPriceA < 1 ? 6 : 2)),
            currentPriceB: Number(newPriceB.toFixed(newPriceB < 1 ? 6 : 2)),
            pnlLegA: Number(pnlA.toFixed(2)),
            pnlLegB: Number(pnlB.toFixed(2)),
            grossPnL,
            exitFeesPaid: exitFeeEstimated,
            totalFeesPaid: totalFees,
            netPnL,
            returnPct,
            currentZScore: newZ,
            lastUpdatedTimestamp: Date.now()
          };
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLiveFeedActive, isIntraday, stockAData, stockBData, symbolA, symbolB]);

  // Portfolio calculations for pinned Header & Balance
  const initialCapital = 100000;
  const openPositions = positions.filter(p => p.status === 'OPEN');
  const closedPositions = positions.filter(p => p.status === 'CLOSED');
  const totalOpenNetPnL = openPositions.reduce((sum, p) => sum + (p.netPnL || 0), 0);
  const totalRealizedNetPnL = closedPositions.reduce((sum, p) => sum + (p.netPnL || 0), 0);
  const totalNetPnL = totalOpenNetPnL + totalRealizedNetPnL;
  const portfolioEquity = initialCapital + totalNetPnL;
  const openPositionsCount = openPositions.length;

  const pValue = metrics?.cointegration?.pValue ?? 0.05;
  const isCointegrated = metrics?.cointegration?.isCointegrated ?? false;
  const curZ = metrics?.currentZScore ?? 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Pinned Top Navigation Bar & Fixed Bank Balance */}
      <Header
        symbolA={symbolA}
        symbolB={symbolB}
        isCointegrated={isCointegrated}
        pValue={pValue}
        zScore={curZ}
        openPositionsCount={openPositionsCount}
        favoritesCount={favorites.length}
        activeMainPage={activeMainPage}
        onChangeMainPage={setActiveMainPage}
        portfolioEquity={portfolioEquity}
        totalNetPnL={totalNetPnL}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* ======================================================== */}
        {/* PAGE 1: DEDICATED POSITIONS & PORTFOLIO VIEW            */}
        {/* ======================================================== */}
        {activeMainPage === 'POSITIONS' && (
          <PositionsPortfolioTab
            positions={positions}
            onClosePosition={handleClosePosition}
            onUpdatePositionTargets={handleUpdatePositionTargets}
            onClearHistory={handleClearHistory}
            onResetPortfolio={handleResetPortfolio}
            onNavigateToPair={handleSelectPair}
            onNavigateToPairTrading={() => setActiveMainPage('ANALYSIS')}
            isLiveFeedActive={isLiveFeedActive}
            setIsLiveFeedActive={setIsLiveFeedActive}
            lastTickTimestamp={lastTickTimestamp}
          />
        )}

        {/* ======================================================== */}
        {/* PAGE 2: DEDICATED SECTOR ARBITRAGE HUNTER PAGE          */}
        {/* ======================================================== */}
        {activeMainPage === 'HUNTER' && (
          <div className="space-y-6">
            <MarketHunter
              onSelectPair={handleSelectPair}
              currentSymbolA={symbolA}
              currentSymbolB={symbolB}
              favorites={favorites}
              onToggleFavorite={handleToggleFavoriteFromHunter}
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* PAGE 3: DEDICATED FAVORITE PAIRS PAGE                    */}
        {/* ======================================================== */}
        {activeMainPage === 'FAVORITES' && (
          <FavoritePairsTab
            favorites={favorites}
            onRemoveFavorite={handleRemoveFavorite}
            onSelectPair={handleSelectPair}
            onNavigateToHunter={() => setActiveMainPage('HUNTER')}
            onNavigateToAnalysis={() => setActiveMainPage('ANALYSIS')}
          />
        )}

        {/* ======================================================== */}
        {/* PAGE 4: PAIR TRADING & ANALYSIS VIEW                     */}
        {/* ======================================================== */}
        {activeMainPage === 'ANALYSIS' && (
          <>
            {/* Error Alert */}
            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Stock Selector & Timeframe Controls */}
            <StockSelector
              symbolA={symbolA}
              symbolB={symbolB}
              onSelectPair={handleSelectPair}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              lookbackPeriod={lookbackPeriod}
              onLookbackChange={setLookbackPeriod}
              spreadType={spreadType}
              onSpreadTypeChange={setSpreadType}
              isLoading={isLoading}
              onRefresh={() => fetchPairData(symbolA, symbolB, timeframe)}
              isFavorite={favorites.some(f => (f.symbolA === symbolA && f.symbolB === symbolB) || (f.symbolA === symbolB && f.symbolB === symbolA))}
              onToggleFavorite={handleToggleFavoriteActivePair}
            />

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                <div className="w-10 h-10 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-sm font-semibold text-slate-300">
                  Analyzing market data for {symbolA} &amp; {symbolB}...
                </div>
                <div className="text-xs text-slate-500">
                  Computing OLS regression, Engle-Granger ADF cointegration test and rolling Z-score
                </div>
              </div>
            )}

            {/* Content loaded state */}
            {!isLoading && metrics && stockAData && stockBData && (
              <div className="space-y-8">
                {/* Top 4 KPI Metrics Cards */}
                <MetricsCards
                  symbolA={symbolA}
                  symbolB={symbolB}
                  metrics={metrics}
                />

                {/* Analytical Sub-Tabs Container */}
                <div className="space-y-6">
                  {/* Tab Navigation (Cleaned to 3 focused tabs) */}
                  <div className="flex border-b border-slate-800 space-x-1 sm:space-x-4 overflow-x-auto text-xs sm:text-sm font-semibold scrollbar-none pb-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveAnalysisTab('CHARTS')}
                      className={`pb-3 px-3.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                        activeAnalysisTab === 'CHARTS'
                          ? 'border-cyan-400 text-cyan-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>Price Comparison &amp; Z-Score</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveAnalysisTab('SPREAD')}
                      className={`pb-3 px-3.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                        activeAnalysisTab === 'SPREAD'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>Price Ratio &amp; Spread</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveAnalysisTab('COINTEGRATION')}
                      className={`pb-3 px-3.5 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                        activeAnalysisTab === 'COINTEGRATION'
                          ? 'border-purple-400 text-purple-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Cointegration &amp; Regression (P-Score)</span>
                    </button>
                  </div>

                  {/* Sub-Tab 1: Primary Comparative Chart & Z-Score Chart */}
                  {activeAnalysisTab === 'CHARTS' && (
                    <div className="space-y-6">
                      <ComparativePriceChart
                        data={alignedData}
                        stockA={stockAData}
                        stockB={stockBData}
                        symbolA={symbolA}
                        symbolB={symbolB}
                        lookbackPeriod={lookbackPeriod}
                        currentZ={metrics.currentZScore}
                        timeframe={timeframe}
                        isLiveFeedActive={isLiveFeedActive}
                        lastTickTimestamp={lastTickTimestamp}
                      />

                      <ZScoreChart
                        data={alignedData}
                        symbolA={symbolA}
                        symbolB={symbolB}
                        lookbackPeriod={lookbackPeriod}
                        currentZ={metrics.currentZScore}
                      />
                    </div>
                  )}

                  {/* Sub-Tab 2: Ratio and Residual Spread Chart */}
                  {activeAnalysisTab === 'SPREAD' && (
                    <div className="space-y-6">
                      <RatioAndSpreadChart
                        data={alignedData}
                        symbolA={symbolA}
                        symbolB={symbolB}
                        spreadType={spreadType}
                        hedgeRatio={metrics.hedgeRatio}
                        olsAlpha={metrics.olsAlpha}
                        lookbackPeriod={lookbackPeriod}
                        currentZ={metrics.currentZScore}
                      />

                      <ZScoreChart
                        data={alignedData}
                        symbolA={symbolA}
                        symbolB={symbolB}
                        lookbackPeriod={lookbackPeriod}
                        currentZ={metrics.currentZScore}
                      />
                    </div>
                  )}

                  {/* Sub-Tab 3: Cointegration Deep Dive & ADF Diagnostic */}
                  {activeAnalysisTab === 'COINTEGRATION' && (
                    <CointegrationDeepDive
                      cointegration={metrics.cointegration}
                      symbolA={symbolA}
                      symbolB={symbolB}
                      data={alignedData}
                    />
                  )}
                </div>

                {/* TRADE EXECUTION PANEL (With dedicated top spacing & clear visual separation) */}
                <div className="pt-2">
                  <TradeExecutionPanel
                    symbolA={symbolA}
                    symbolB={symbolB}
                    stockAData={stockAData}
                    stockBData={stockBData}
                    metrics={metrics}
                    onOpenPosition={handleOpenPosition}
                    onNavigateToPositions={() => setActiveMainPage('POSITIONS')}
                    openPositionsCount={openPositionsCount}
                    availableBalance={portfolioEquity}
                    timeframe={timeframe}
                    onTimeframeChange={setTimeframe}
                    lookbackPeriod={lookbackPeriod}
                    onLookbackChange={setLookbackPeriod}
                    alignedDataLength={alignedData.length}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <div>Pair Trading &amp; Statistical Arbitrage Analyzer • TradingView &amp; Yahoo Finance Data</div>
          <div className="text-[11px] text-slate-400">Engle-Granger Two-Step Cointegration • MacKinnon ADF P-Value • Ornstein-Uhlenbeck Mean Reversion</div>
        </div>
      </footer>
    </div>
  );
}
