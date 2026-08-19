import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  Target, 
  DollarSign, 
  Scale, 
  Layers, 
  Sliders, 
  HelpCircle, 
  Crosshair, 
  Heart, 
  Wallet, 
  CheckCircle2, 
  ArrowRightLeft, 
  Coins, 
  Building2, 
  Search, 
  ChevronRight, 
  Lightbulb, 
  Calculator, 
  Zap 
} from 'lucide-react';

import pairConceptImg from '../assets/images/pair_trading_concept_1787143721615.jpg';
import zscoreCurveImg from '../assets/images/zscore_bell_curve_1787143733391.jpg';
import cointegrationImg from '../assets/images/cointegration_math_1787143746033.jpg';
import workflowGuideImg from '../assets/images/app_workflow_guide_1787143758454.jpg';

interface ExplanationTabProps {
  onNavigateToAnalysis: () => void;
  onNavigateToHunter: () => void;
  onNavigateToPositions: () => void;
}

export const ExplanationTab: React.FC<ExplanationTabProps> = ({
  onNavigateToAnalysis,
  onNavigateToHunter,
  onNavigateToPositions
}) => {
  const [activeSection, setActiveSection] = useState<'ALL' | 'CONCEPT' | 'MATH' | 'METRICS' | 'GUIDE' | 'CALCULATOR'>('ALL');
  const [metricSearch, setMetricSearch] = useState<string>('');

  // Interactive Calculator State
  const [calcPriceA, setCalcPriceA] = useState<number>(180);
  const [calcPriceB, setCalcPriceB] = useState<number>(140);
  const [calcBeta, setCalcBeta] = useState<number>(1.25);
  const [calcAlpha, setCalcAlpha] = useState<number>(5.0);
  const [calcMeanSpread, setCalcMeanSpread] = useState<number>(0.0);
  const [calcStdDev, setCalcStdDev] = useState<number>(4.5);

  // Live calculation for the sandbox
  const calcSpread = calcPriceA - (calcAlpha + calcBeta * calcPriceB);
  const calcZScore = calcStdDev > 0 ? (calcSpread - calcMeanSpread) / calcStdDev : 0;
  const calcRatio = calcPriceB > 0 ? calcPriceA / calcPriceB : 1;

  let calcSignal = 'NEUTRAL / FAIR VALUE';
  let calcSignalClass = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
  let calcActionText = 'Spread is oscillating near fair value. No statistical edge to enter.';

  if (calcZScore >= 2.0) {
    calcSignal = 'SHORT ASSET A / LONG ASSET B';
    calcSignalClass = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    calcActionText = 'Asset A is statistically overpriced relative to Asset B. Expect spread to contract downward.';
  } else if (calcZScore <= -2.0) {
    calcSignal = 'LONG ASSET A / SHORT ASSET B';
    calcSignalClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    calcActionText = 'Asset A is statistically underpriced relative to Asset B. Expect spread to expand upward.';
  }

  // Metric definitions data
  const metricDictionary = [
    {
      term: 'Z-Score (Standard Score)',
      symbol: 'Z',
      category: 'Statistical Signals',
      shortDef: 'Standard deviations the current spread sits away from its historical rolling mean.',
      formula: 'Z = (Spread - μ) / σ',
      details: 'A Z-score above +2.0 indicates Asset A is overvalued vs Asset B (Short A / Long B signal). A Z-score below -2.0 indicates Asset A is undervalued vs Asset B (Long A / Short B signal). When Z approaches 0, the spread has reverted to fair value.'
    },
    {
      term: 'Cointegration P-Score (ADF Test)',
      symbol: 'p-value',
      category: 'Econometrics',
      shortDef: 'Statistical confidence that the price spread is stationary and mean-reverting over time.',
      formula: 'Augmented Dickey-Fuller (ADF) on OLS Residuals',
      details: 'P < 0.01: >99% confidence (institutional grade). P < 0.05: >95% confidence (statistically valid). P > 0.05: Non-stationary random walk; the two assets may drift apart indefinitely with no statistical guarantee of mean reversion.'
    },
    {
      term: 'Hedge Ratio (OLS Beta)',
      symbol: 'β',
      category: 'Portfolio Construction',
      shortDef: 'The slope coefficient from Ordinary Least Squares regression relating Price A to Price B.',
      formula: 'β = Cov(Price_B, Price_A) / Var(Price_B)',
      details: 'Determines the dollar or share weighting of Asset B needed to offset 1 unit of Asset A, creating a market-neutral synthetic instrument that is immune to broad market swings.'
    },
    {
      term: 'OLS Alpha (Intercept)',
      symbol: 'α',
      category: 'Econometrics',
      shortDef: 'The constant baseline pricing difference between Asset A and Asset B in the regression equation.',
      formula: 'α = Mean(Price_A) - β × Mean(Price_B)',
      details: 'Accounts for structural nominal price level offsets so the residual spread centers cleanly around zero.'
    },
    {
      term: 'Residual Spread',
      symbol: 'ε_t',
      category: 'Pricing Series',
      shortDef: 'The regression error series representing relative price divergence from equilibrium.',
      formula: 'Spread_t = Price_A(t) - (α + β × Price_B(t))',
      details: 'When two assets are cointegrated, this residual series acts like a rubber band anchored at zero. Stretches outward create mean-reversion trading opportunities.'
    },
    {
      term: 'Price Ratio',
      symbol: 'Ratio',
      category: 'Pricing Series',
      shortDef: 'The simple relative price fraction between Asset A and Asset B.',
      formula: 'Ratio_t = Price_A(t) / Price_B(t)',
      details: 'Commonly tracked by crypto and forex traders. Bollingers bands around the rolling ratio mean provide alternative entry and exit thresholds.'
    },
    {
      term: 'Half-Life of Mean Reversion',
      symbol: 't_{1/2}',
      category: 'Statistical Signals',
      shortDef: 'The expected time (in bars or days) required for the spread to decay halfway back to its mean.',
      formula: 't_{1/2} = -ln(2) / λ (from Ornstein-Uhlenbeck AR(1))',
      details: 'Shorter half-life (e.g. 3 to 15 bars) means faster turnover and lower capital lockup risk. Longer half-life (>60 bars) means trades take weeks or months to converge.'
    },
    {
      term: 'Pearson Correlation',
      symbol: 'r',
      category: 'Statistics',
      shortDef: 'Measures the linear directional relationship between daily price returns.',
      formula: 'r = Cov(A, B) / (σ_A × σ_B)',
      details: 'Ranges from -1.0 to +1.0. Important note: Correlation measures directional co-movement, while Cointegration measures long-term distance stationarity. Two assets can have 0.95 correlation but drift apart permanently (spurious correlation).'
    },
    {
      term: 'Lookback Period / Bars',
      symbol: 'N',
      category: 'Parameters',
      shortDef: 'The rolling historical window of bars used to calculate the mean and standard deviation.',
      formula: 'μ = (1/N) Σ Spread_i',
      details: 'A 30-bar lookback adapts quickly to recent volatility, while a 60 or 90-bar lookback captures macro equilibrium. When opening a position, this parameter is permanently locked to preserve signal integrity.'
    },
    {
      term: 'Timeframe / Granularity',
      symbol: 'TF',
      category: 'Parameters',
      shortDef: 'The candle duration for each data point (from 5m intraday to 1D daily).',
      formula: 'Intraday (5m, 1h) vs Daily (1D, 1Y)',
      details: 'Crypto pairs update every 5m/1h via Binance websockets. Stock pairs use adjusted market closes or intraday feeds. Stored permanently on positions upon execution.'
    },
    {
      term: 'Market-Neutral P&L (Gross vs Net)',
      symbol: 'P&L',
      category: 'Trade Execution',
      shortDef: 'The combined profit/loss of both legs after deducting exchange slippage and execution fees.',
      formula: 'Net P&L = (Leg_A PnL + Leg_B PnL) - (Total Capital × 0.05% fees)',
      details: 'Ensures realistic paper trading performance. Every simulated order incorporates a 0.05% fee per leg on entry and exit.'
    },
    {
      term: 'Take-Profit & Stop-Loss Z-Scores',
      symbol: 'TP_z / SL_z',
      category: 'Risk Management',
      shortDef: 'Automated Z-score triggers that close the pair trade upon reaching target reversion or tail expansion.',
      formula: 'Exit when Z crosses TP_z (profit) or SL_z (loss)',
      details: 'Standard Take-Profit targets are Z = 0.0 (mean) or Z = ±0.5. Standard Stop-Loss targets are Z = ±3.0 or ±3.5 to protect against cointegration breakdown.'
    }
  ];

  const filteredMetrics = metricDictionary.filter(m => {
    if (!metricSearch) return true;
    const q = metricSearch.toLowerCase();
    return (
      m.term.toLowerCase().includes(q) ||
      m.symbol.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.shortDef.toLowerCase().includes(q) ||
      m.details.toLowerCase().includes(q)
    );
  });

  return (
    <div id="explanation-master-tab" className="space-y-8 max-w-6xl mx-auto pb-16">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              QUANTITATIVE FINANCE &amp; STATISTICAL ARBITRAGE MANUAL
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Pair Trading, Mathematics &amp; Platform Guide
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              A comprehensive mathematical textbook and practical user guide explaining how statistical arbitrage works, how every metric is derived, and how to execute market-neutral strategies on this platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNavigateToHunter}
              className="px-4 py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-1.5 shadow-lg shadow-rose-500/20 cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
              <span>Launch Hunter</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToAnalysis}
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Open Pair Analysis</span>
            </button>
          </div>
        </div>

        {/* Section Quick Jump Filter Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Jump To:
          </span>
          <button
            type="button"
            onClick={() => setActiveSection('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'ALL' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            All Sections
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('CONCEPT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'CONCEPT' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            1. Core Concept
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('MATH')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'MATH' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            2. Mathematical Formulas
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('CALCULATOR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'CALCULATOR' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            3. Interactive Sandbox
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('METRICS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'METRICS' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            4. Metric Dictionary
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('GUIDE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
              activeSection === 'GUIDE' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800/80 text-slate-300 hover:text-white'
            }`}
          >
            5. Platform Workflow
          </button>
        </div>
      </div>

      {/* SECTION 1: WHAT IS PAIR TRADING & STATISTICAL ARBITRAGE */}
      {(activeSection === 'ALL' || activeSection === 'CONCEPT') && (
        <section id="section-concept" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">What is Pair Trading &amp; Statistical Arbitrage?</h2>
              <p className="text-xs text-slate-400">The core philosophy of market neutrality and mean reversion</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                <strong>Pair trading</strong> (pioneered in the mid-1980s by quantitative researchers at Morgan Stanley) is a market-neutral trading strategy that exploits temporary pricing anomalies between two economically or statistically linked assets.
              </p>

              <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  Market Neutrality (&beta; &asymp; 0)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  In traditional directional trading, your portfolio is vulnerable to broader market crashes, recessions, or sudden macroeconomic shifts. Pair trading solves this by simultaneously holding a <strong>Long position</strong> in the undervalued asset and a <strong>Short position</strong> in the overvalued asset. Because both legs offset market-wide beta, you make a profit regardless of whether the overall market goes up, down, or sideways.
                </p>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-emerald-400" />
                  The "Drunk Man and His Dog" Metaphor
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Imagine a drunk man walking home from a pub following an erratic random walk. He is walking a dog attached to an elastic leash. Both the man and dog are unpredictable independently, but the distance between them is physically constrained by the leash. Whenever the dog runs too far ahead or falls too far behind, the leash tightens and pulls them back together. In statistical terms, the leash is <strong>cointegration</strong>, and the tension on the leash is the <strong>Z-Score</strong>.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl bg-slate-950">
                <img
                  src={pairConceptImg}
                  alt="Pair Trading Statistical Arbitrage Concept Diagram"
                  className="w-full h-auto object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="p-3 bg-slate-950/90 text-center text-xs text-slate-400 border-t border-slate-800">
                  Figure 1: Mean-reverting synthetic price spread oscillating around a central equilibrium line.
                </div>
              </div>
            </div>
          </div>

          {/* Correlation vs Cointegration Table */}
          <div className="pt-2">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
              Correlation vs. Cointegration: The Critical Distinction
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-950 text-slate-400 font-mono">
                  <tr>
                    <th className="p-3 border-b border-slate-800">Attribute</th>
                    <th className="p-3 border-b border-slate-800 text-amber-300">Pearson Correlation (r)</th>
                    <th className="p-3 border-b border-slate-800 text-emerald-400">Engle-Granger Cointegration (p-value)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-white">Definition</td>
                    <td className="p-3">Measures directional co-movement of day-to-day returns.</td>
                    <td className="p-3">Measures if a linear combination of prices creates a stationary, mean-reverting spread.</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-white">Time Horizon</td>
                    <td className="p-3">Short-term return alignment.</td>
                    <td className="p-3">Long-term equilibrium binding.</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-white">Failure Risk</td>
                    <td className="p-3 text-rose-300">High risk of "Spurious Correlation" where two prices drift apart permanently.</td>
                    <td className="p-3 text-emerald-300">Mathematically bounds the spread distance so it must revert to fair value.</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-white">Application</td>
                    <td className="p-3">Portfolio diversification and beta matching.</td>
                    <td className="p-3">Statistical Arbitrage &amp; High-Probability Mean Reversion Trading.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: MATHEMATICAL FORMULAS & CALCULATION ENGINE */}
      {(activeSection === 'ALL' || activeSection === 'MATH') && (
        <section id="section-math" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">The Exact Mathematical Formulas &amp; Calculations</h2>
              <p className="text-xs text-slate-400">Step-by-step econometric models and statistical derivations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Step 1: OLS Regression */}
            <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  STEP 1: HEDGE RATIO
                </span>
                <span className="text-xs font-mono text-slate-400">Ordinary Least Squares (OLS)</span>
              </div>
              <h3 className="text-base font-bold text-white">1. Calculating Beta (&beta;) &amp; Alpha (&alpha;)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                We perform a linear regression of Asset A's price series against Asset B's price series to find the optimal hedge ratio:
              </p>
              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-700/80 font-mono text-xs text-cyan-300 space-y-1">
                <div>Price_A(t) = &alpha; + &beta; &times; Price_B(t) + &epsilon;(t)</div>
                <div className="text-emerald-400 pt-1">
                  &beta; = Cov(Price_B, Price_A) / Var(Price_B)
                </div>
                <div className="text-purple-300">
                  &alpha; = Mean(Price_A) - &beta; &times; Mean(Price_B)
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                <strong>Why it matters:</strong> &beta; tells you exactly how many dollars or shares of Asset B you must trade for every 1 unit of Asset A to be 100% market-neutral.
              </p>
            </div>

            {/* Step 2: Residual Spread Calculation */}
            <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  STEP 2: SPREAD SERIES
                </span>
                <span className="text-xs font-mono text-slate-400">Residual Tracking</span>
              </div>
              <h3 className="text-base font-bold text-white">2. Constructing the Spread</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Using the calculated &alpha; and &beta;, we isolate the error residual &epsilon;(t) across every historical bar:
              </p>
              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-700/80 font-mono text-xs text-emerald-300 space-y-1">
                <div>Spread(t) = Price_A(t) - [&alpha; + &beta; &times; Price_B(t)]</div>
                <div className="text-slate-400 pt-1 text-[11px]">
                  Price Ratio = Price_A(t) / Price_B(t)
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                <strong>Why it matters:</strong> While individual stock/crypto prices trend upwards or downwards, this residual spread fluctuates strictly around zero.
              </p>
            </div>

            {/* Step 3: Rolling Mean & Standard Deviation */}
            <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  STEP 3: VOLATILITY BANDS
                </span>
                <span className="text-xs font-mono text-slate-400">Lookback Statistics</span>
              </div>
              <h3 className="text-base font-bold text-white">3. Rolling Mean (&mu;) and Std Dev (&sigma;)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                For each bar, we compute the rolling average and sample standard deviation across the user's chosen Lookback Period (<span className="font-mono text-cyan-400">N</span> bars):
              </p>
              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-700/80 font-mono text-xs text-purple-300 space-y-1">
                <div>&mu;(t) = (1 / N) &times; &Sigma; Spread(t - i)</div>
                <div className="text-cyan-300 pt-1">
                  &sigma;(t) = &radic;[ (1 / (N - 1)) &times; &Sigma; (Spread(t - i) - &mu;(t))&sup2; ]
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                <strong>Why it matters:</strong> &sigma;(t) establishes the statistical volatility band. A smaller lookback adapts quickly to volatility; a larger lookback captures macro fair value.
              </p>
            </div>

            {/* Step 4: The Z-Score Formula */}
            <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  STEP 4: TRADING SIGNAL
                </span>
                <span className="text-xs font-mono text-slate-400">Standardized Z-Score</span>
              </div>
              <h3 className="text-base font-bold text-white">4. The Standardized Z-Score</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The Z-score standardizes the spread into dimensionless units of standard deviation:
              </p>
              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-700/80 font-mono text-xs text-rose-300 space-y-1">
                <div className="text-base font-bold text-white">Z(t) = [ Spread(t) - &mu;(t) ] / &sigma;(t)</div>
                <div className="text-slate-400 pt-1 text-[11px]">
                  Where Z &gt; +2.0 = Overbought &rarr; Short A / Long B
                </div>
                <div className="text-slate-400 text-[11px]">
                  Where Z &lt; -2.0 = Oversold &rarr; Long A / Short B
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                <strong>Why it matters:</strong> Standardizing allows you to compare the trading opportunity across any asset pair—whether comparing $100,000 Bitcoin against $3,000 Ethereum or $60 Coke against $170 Pepsi.
              </p>
            </div>

          </div>

          {/* Visual Z-Score Bell Curve Section */}
          <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-rose-400" />
                  Statistical Probabilities on the Normal Distribution Curve
                </h3>
                <p className="text-xs text-slate-400">How Gaussian distributions govern pair trading entry and exit points</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7">
                <div className="rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950">
                  <img
                    src={zscoreCurveImg}
                    alt="Statistical Normal Distribution Bell Curve for Pair Trading"
                    className="w-full h-auto object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3 text-xs">
                <div className="p-3 bg-slate-900/90 rounded-xl border border-emerald-500/30">
                  <div className="font-bold text-emerald-400 flex items-center justify-between">
                    <span>Z &le; -2.0&sigma; (Lower Tail: 2.3% Probability)</span>
                    <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded font-mono">LONG A / SHORT B</span>
                  </div>
                  <p className="text-slate-300 mt-1">
                    Asset A is severely undervalued relative to Asset B. The spread has a 97.7% statistical probability of expanding upward back toward the mean.
                  </p>
                </div>

                <div className="p-3 bg-slate-900/90 rounded-xl border border-cyan-500/30">
                  <div className="font-bold text-cyan-300 flex items-center justify-between">
                    <span>-0.5&sigma; &le; Z &le; +0.5&sigma; (Fair Value Equilibrium)</span>
                    <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 rounded font-mono">TAKE PROFIT (EXIT)</span>
                  </div>
                  <p className="text-slate-300 mt-1">
                    The price anomaly has dissipated. The spread is sitting at fair equilibrium. This is the optimal point to close open positions and lock in net profits.
                  </p>
                </div>

                <div className="p-3 bg-slate-900/90 rounded-xl border border-rose-500/30">
                  <div className="font-bold text-rose-400 flex items-center justify-between">
                    <span>Z &ge; +2.0&sigma; (Upper Tail: 2.3% Probability)</span>
                    <span className="text-[10px] bg-rose-500/20 px-2 py-0.5 rounded font-mono">SHORT A / LONG B</span>
                  </div>
                  <p className="text-slate-300 mt-1">
                    Asset A is severely overvalued relative to Asset B. The spread has a 97.7% statistical probability of collapsing downward back toward the mean.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Cointegration ADF Math */}
          <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 uppercase tracking-wider">
                  <Target className="w-4 h-4 text-purple-400" />
                  Engle-Granger Two-Step &amp; Augmented Dickey-Fuller (ADF)
                </div>
                <h3 className="text-base font-bold text-white">How the ADF P-Score is Calculated</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  To test whether the residual spread &epsilon;(t) is stationary (meaning it does not drift away over time like a random walk), we run an Augmented Dickey-Fuller regression:
                </p>
                <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-700/80 font-mono text-xs text-purple-300 space-y-1">
                  <div>&Delta;&epsilon;(t) = &gamma; &times; &epsilon;(t - 1) + &Sigma; &psi;_i &Delta;&epsilon;(t - i) + u(t)</div>
                  <div className="text-slate-400 pt-1 text-[11px]">
                    Null Hypothesis (H0): &gamma; = 0 (Unit Root &rarr; NOT Cointegrated)
                  </div>
                  <div className="text-emerald-400 text-[11px]">
                    Alt Hypothesis (H1): &gamma; &lt; 0 (Stationary Spread &rarr; COINTEGRATED)
                  </div>
                </div>
                <div className="space-y-1 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span><strong>p &le; 0.01:</strong> 99% confidence level. Pristine institutional cointegration.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span><strong>p &le; 0.05:</strong> 95% confidence level. Statistically valid cointegration.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span><strong>p &gt; 0.05:</strong> Failed test. Spurious correlation risk.</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950">
                  <img
                    src={cointegrationImg}
                    alt="Econometric Cointegration Mathematical Vector Visualization"
                    className="w-full h-auto object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-3 bg-slate-950/90 text-center text-xs text-slate-400 border-t border-slate-800">
                    Figure 2: Stationary residual vectors proving long-term equilibrium binding.
                  </div>
                </div>
              </div>
            </div>
          </div>

        </section>
      )}

      {/* SECTION 3: INTERACTIVE Z-SCORE SANDBOX & CALCULATOR */}
      {(activeSection === 'ALL' || activeSection === 'CALCULATOR') && (
        <section id="section-calculator" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold">
              3
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Interactive Z-Score &amp; Spread Sandbox</h2>
              <p className="text-xs text-slate-400">Experiment with prices, hedge ratio, and volatility to watch real-time math execution</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls: Sliders */}
            <div className="lg:col-span-7 bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Adjust Input Parameters
              </h3>

              {/* Price A */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-cyan-400 font-semibold">Asset A Price ($):</span>
                  <span className="font-mono font-bold text-white">${calcPriceA.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={500}
                  step={1}
                  value={calcPriceA}
                  onChange={(e) => setCalcPriceA(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Price B */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-emerald-400 font-semibold">Asset B Price ($):</span>
                  <span className="font-mono font-bold text-white">${calcPriceB.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={500}
                  step={1}
                  value={calcPriceB}
                  onChange={(e) => setCalcPriceB(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>

              {/* Hedge Ratio Beta */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-purple-400 font-semibold">Hedge Ratio (&beta;):</span>
                  <span className="font-mono font-bold text-white">{calcBeta.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={3.0}
                  step={0.05}
                  value={calcBeta}
                  onChange={(e) => setCalcBeta(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                />
              </div>

              {/* Std Dev */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-amber-400 font-semibold">Historical Spread Std Dev (&sigma;):</span>
                  <span className="font-mono font-bold text-white">{calcStdDev.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={20.0}
                  step={0.5}
                  value={calcStdDev}
                  onChange={(e) => setCalcStdDev(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            </div>

            {/* Right Display: Live Output Card */}
            <div className="lg:col-span-5 bg-slate-950/90 rounded-2xl p-5 border border-cyan-500/30 flex flex-col justify-between shadow-2xl space-y-4">
              <div className="space-y-3">
                <div className="text-[10px] uppercase tracking-wider font-bold text-cyan-400">
                  Calculated Output Engine
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Residual Spread</span>
                    <span className="font-mono font-bold text-lg text-white">
                      {calcSpread >= 0 ? `+${calcSpread.toFixed(2)}` : calcSpread.toFixed(2)}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Price Ratio</span>
                    <span className="font-mono font-bold text-lg text-white">
                      {calcRatio.toFixed(3)}
                    </span>
                  </div>
                </div>

                {/* Big Z-Score Badge */}
                <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 text-center space-y-1">
                  <span className="text-xs font-semibold text-slate-400">Live Standardized Z-Score:</span>
                  <div className={`text-3xl font-extrabold font-mono ${
                    calcZScore >= 2.0 ? 'text-rose-400' : calcZScore <= -2.0 ? 'text-emerald-400' : 'text-cyan-300'
                  }`}>
                    {calcZScore >= 0 ? `+${calcZScore.toFixed(2)}` : calcZScore.toFixed(2)}&sigma;
                  </div>
                </div>

                {/* Actionable Signal */}
                <div className={`p-3.5 rounded-xl border text-xs space-y-1 ${calcSignalClass}`}>
                  <div className="font-bold font-mono text-sm">{calcSignal}</div>
                  <div className="text-slate-300 text-[11px] leading-relaxed">{calcActionText}</div>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 text-center font-mono">
                Formula: ({calcSpread.toFixed(2)} - {calcMeanSpread.toFixed(2)}) / {calcStdDev.toFixed(2)} = {calcZScore.toFixed(2)}&sigma;
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: COMPREHENSIVE METRIC DICTIONARY */}
      {(activeSection === 'ALL' || activeSection === 'METRICS') && (
        <section id="section-metrics" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Metric &amp; Number Dictionary</h2>
                <p className="text-xs text-slate-400">Complete alphabetical glossary of all figures, metrics, and parameters</p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={metricSearch}
                onChange={(e) => setMetricSearch(e.target.value)}
                placeholder="Search metrics & formulas..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg text-xs text-white pl-8 pr-3 py-1.5 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMetrics.map((item) => (
              <div
                key={item.term}
                className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-3 shadow-md group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {item.category}
                    </span>
                    <span className="font-mono font-bold text-xs text-amber-400">
                      {item.symbol}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                    {item.term}
                  </h3>

                  <p className="text-xs text-slate-300 font-medium">
                    {item.shortDef}
                  </p>

                  <div className="p-2 bg-slate-900 rounded-lg font-mono text-[11px] text-cyan-300 border border-slate-800">
                    {item.formula}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {item.details}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5: STEP-BY-STEP PLATFORM WORKFLOW GUIDE */}
      {(activeSection === 'ALL' || activeSection === 'GUIDE') && (
        <section id="section-guide" className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold">
              5
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">How This Platform Works: 5-Step Execution Guide</h2>
              <p className="text-xs text-slate-400">A structured walkthrough from pair scanning to automated profit capture</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
            <img
              src={workflowGuideImg}
              alt="Step-by-Step Quantitative Pair Trading Workflow Infographic"
              className="w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            
            {/* Step 1 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-rose-500 text-slate-950 text-xs flex items-center justify-center font-black">1</span>
                Scan with Arbitrage Hunter
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Use the <strong>Hunter</strong> tab to scan 100+ stock pairs and Binance crypto pairs across 20 sectors. Filter by minimum cointegration (<span className="font-mono text-emerald-400">p &le; 0.05</span>) and minimum deviation (<span className="font-mono text-rose-400">|Z| &ge; 1.5&sigma;</span>).
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 text-xs flex items-center justify-center font-black">2</span>
                Analyze Cointegration &amp; Charts
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Inspect the <strong>Comparative Normalized Chart</strong>, <strong>Z-Score Bollinger Bands</strong>, and <strong>Engle-Granger Deep Dive</strong>. Verify that the spread has a short mean-reversion half-life and strong stationarity.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs flex items-center justify-center font-black">3</span>
                Execute Simulated Market-Neutral Trade
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                At the bottom execution panel, allocate simulated capital (e.g. $10,000) with 50% split across both legs. Set automated <strong>Take-Profit</strong> (Z = 0.0) and <strong>Stop-Loss</strong> (Z = &plusmn;3.0) thresholds.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-purple-500 text-slate-950 text-xs flex items-center justify-center font-black">4</span>
                Real-Time Live Position Tracker
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                In the <strong>My Positions</strong> tab, watch your live trade stream real-time price updates. The system recalculates live Z-Scores and Net P&L (incorporating 0.05% round-trip exchange fees).
              </p>
            </div>

            {/* Step 5 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 text-xs flex items-center justify-center font-black">5</span>
                Save to Favorite Watchlist
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Click the heart icon on any pair in Hunter or Analysis to pin it to <strong>Favorite Pairs</strong>. Your exact timeframe and lookback bars are permanently stored for 1-click monitoring.
              </p>
            </div>

            {/* Step 6 */}
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <span className="w-6 h-6 rounded-full bg-slate-700 text-white text-xs flex items-center justify-center font-black">6</span>
                Strict Risk Management
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Always respect Stop-Loss limits. If an earnings surprise or structural regulatory event breaks cointegration, the stop-loss protects your account from unbounded divergence.
              </p>
            </div>

          </div>
        </section>
      )}

      {/* Bottom CTA to start trading */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
        <h3 className="text-xl font-bold text-white">Ready to Put the Math into Practice?</h3>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          Scan the market for real-time cointegrated pairs or jump directly to the live chart analyzer.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onNavigateToHunter}
            className="px-5 py-2.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-2 shadow-lg shadow-rose-500/20 cursor-pointer"
          >
            <Crosshair className="w-4 h-4" />
            <span>Open Arbitrage Hunter</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToAnalysis}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold rounded-xl transition text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Go to Pair Trading &amp; Analysis</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToPositions}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition text-xs flex items-center gap-2 border border-slate-700 cursor-pointer"
          >
            <Wallet className="w-4 h-4 text-cyan-400" />
            <span>View My Positions</span>
          </button>
        </div>
      </div>

    </div>
  );
};
