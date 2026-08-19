export interface StockCandle {
  date: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockData {
  symbol: string;
  currency: string;
  exchangeName: string;
  instrumentType: string;
  regularMarketPrice: number;
  previousClose: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  isCrypto?: boolean;
  baseAsset?: string;
  quoteAsset?: string;
  displayName?: string;
  candles: StockCandle[];
}

export interface StockSearchResult {
  symbol: string;
  shortname: string;
  longname: string;
  exchange: string;
  quoteType: string;
  isCrypto?: boolean;
  baseAsset?: string;
  quoteAsset?: string;
  sector?: string;
  industry?: string;
}

export interface AlignedDataPoint {
  date: string;
  timestamp: number;
  priceA: number;
  priceB: number;
  normPriceA: number; // Rebased to 100 at start
  normPriceB: number; // Rebased to 100 at start
  priceRatio: number; // priceA / priceB
  residualSpread: number; // priceA - (alpha + beta * priceB)
  zScore: number | null;
  meanRatio: number | null;
  upperBand2: number | null;
  lowerBand2: number | null;
  upperBand1: number | null;
  lowerBand1: number | null;
  signal?: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B' | 'EXIT' | 'HOLD';
}

export interface CointegrationResult {
  isCointegrated: boolean;
  pValue: number; // MacKinnon p-score for ADF test
  tStat: number; // ADF test statistic
  criticalValues: {
    p1: number;
    p5: number;
    p10: number;
  };
  alpha: number; // OLS intercept
  beta: number; // OLS hedge ratio
  rSquared: number;
  correlation: number;
  halfLifeDays: number; // Ornstein-Uhlenbeck mean reversion half life
  stationarityConfidence: string; // e.g. "99%", "95%", "Geen"
}

export interface StatisticalMetrics {
  currentZScore: number;
  currentRatio: number;
  currentSpread: number;
  meanRatio: number;
  stdRatio: number;
  hedgeRatio: number; // Beta
  olsAlpha: number;
  correlation: number;
  rSquared: number;
  cointegration: CointegrationResult;
  currentRecommendation: {
    action: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B' | 'NEUTRAL';
    text: string;
    description: string;
    strength: 'STRONG' | 'MODERATE' | 'NEUTRAL';
  };
}

export interface Trade {
  id: string;
  entryDate: string;
  entryTimestamp: number;
  exitDate?: string;
  exitTimestamp?: number;
  type: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B';
  entryZScore: number;
  exitZScore?: number;
  entryPriceA: number;
  entryPriceB: number;
  exitPriceA?: number;
  exitPriceB?: number;
  hedgeRatio: number;
  returnPct: number;
  pnlDollar: number;
  durationDays: number;
  status: 'OPEN' | 'CLOSED';
}

export interface BacktestSummary {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalReturnPct: number;
  maxDrawdownPct: number;
  sharpeRatio: number;
  profitFactor: number;
  avgDurationDays: number;
  trades: Trade[];
}

export interface PairPreset {
  id: string;
  stockA: string;
  nameA: string;
  stockB: string;
  nameB: string;
  category: string;
  description: string;
  assetType?: 'EQUITY' | 'CRYPTO' | 'CROSS_ASSET';
}

export interface AiScannedPair {
  id: string;
  symbolA: string;
  symbolB: string;
  nameA: string;
  nameB: string;
  category: string;
  economicThesis: string;
  pValue: number;
  tStat: number;
  isCointegrated: boolean;
  currentZScore: number;
  currentRatio: number;
  beta: number;
  alpha: number;
  correlation: number;
  rSquared: number;
  action: 'LONG_A_SHORT_B' | 'SHORT_A_LONG_B' | 'NEUTRAL';
  signalText: string;
  strength: 'STRONG' | 'MODERATE' | 'NEUTRAL';
}

export interface AiBotResponse {
  success: boolean;
  narrative: string;
  summaryVerdict: string;
  pairs: AiScannedPair[];
}

export interface HunterMatchPair extends AiScannedPair {
  opportunityScore: number;
  assetType: 'EQUITY' | 'CRYPTO' | 'CROSS_ASSET';
  timeframe?: string;
  lookbackBars?: number;
}

export interface HunterScanResponse {
  success: boolean;
  totalScanned: number;
  totalUniverseAvailable?: number;
  totalMatches: number;
  scanTimeMs: number;
  zThreshold: number;
  pThreshold: number;
  summaryText: string;
  matches: HunterMatchPair[];
  allEvaluated: HunterMatchPair[];
}

export interface PositionLeg {
  symbol: string;
  action: 'LONG' | 'SHORT';
  shares: number;
  entryPrice: number;
  currentPrice: number;
  allocatedCapital: number;
  currentValue: number;
  pnlDollar: number;
  pnlPercent: number;
}

export interface PaperPosition {
  id: string;
  pairId: string;
  symbolA: string;
  symbolB: string;
  nameA?: string;
  nameB?: string;
  type: 'SHORT_A_LONG_B' | 'LONG_A_SHORT_B';
  capitalAllocated: number;
  entryTimestamp: number;
  entryDate: string;
  entryPriceA: number;
  entryPriceB: number;
  currentPriceA: number;
  currentPriceB: number;
  sharesA: number;
  sharesB: number;
  hedgeRatio: number;
  entryZScore: number;
  currentZScore: number;
  takeProfitZ: number;
  stopLossZ: number;
  feeRate: number; // e.g. 0.0005 (0.05% per leg)
  entryFeesPaid: number;
  exitFeesPaid: number;
  totalFeesPaid: number;
  pnlLegA: number;
  pnlLegB: number;
  grossPnL: number;
  netPnL: number;
  returnPct: number;
  status: 'OPEN' | 'CLOSED';
  closeReason?: 'MANUAL' | 'TAKE_PROFIT' | 'STOP_LOSS';
  closedTimestamp?: number;
  closedDate?: string;
  closedPriceA?: number;
  closedPriceB?: number;
  closedZScore?: number;
  lastUpdatedTimestamp: number;
  timeframe?: string; // Timeframe used at trade opening (e.g. '1y', '5m', '30m')
  lookbackBars?: number; // Rolling lookback bars window used at trade opening (e.g. 30, 20, 60)
  meanRatio?: number;
  stdRatio?: number;
  olsAlpha?: number;
  spreadType?: 'RATIO' | 'RESIDUAL';
}

export interface PaperPortfolioState {
  initialCapital: number;
  availableCash: number;
  positions: PaperPosition[];
}

export interface FavoritePair {
  id: string; // e.g. "KO_PEP"
  symbolA: string;
  symbolB: string;
  nameA?: string;
  nameB?: string;
  category?: string;
  economicThesis?: string;
  assetType?: 'EQUITY' | 'CRYPTO' | 'CROSS_ASSET';
  addedAt: number;
  pValue?: number;
  tStat?: number;
  isCointegrated?: boolean;
  currentZScore?: number;
  currentRatio?: number;
  beta?: number;
  correlation?: number;
  timeframe?: string;
  lookbackBars?: number;
}

