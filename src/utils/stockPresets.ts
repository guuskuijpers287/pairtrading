import { PairPreset } from '../types';

export const POPULAR_PAIRS: PairPreset[] = [
  // --- Binance Crypto Pairs ---
  {
    id: 'btc-eth',
    stockA: 'BTCUSDT',
    nameA: 'Bitcoin',
    stockB: 'ETHUSDT',
    nameB: 'Ethereum',
    category: 'Crypto (Binance)',
    description: 'The premier benchmark pair in crypto. ETH/BTC ratio indicates altseason cycles and relative network dominance.',
    assetType: 'CRYPTO'
  },
  {
    id: 'sol-eth',
    stockA: 'SOLUSDT',
    nameA: 'Solana',
    stockB: 'ETHUSDT',
    nameB: 'Ethereum',
    category: 'Crypto (Binance)',
    description: 'The ultimate Layer-1 contest: high-throughput monolithic Solana vs modular Ethereum Layer-2 rollup ecosystem.',
    assetType: 'CRYPTO'
  },
  {
    id: 'bnb-btc',
    stockA: 'BNBUSDT',
    nameA: 'BNB (Binance)',
    stockB: 'BTCUSDT',
    nameB: 'Bitcoin',
    category: 'Crypto (Binance)',
    description: 'Exchange utility token vs digital gold reserve. Historically one of the most mean-reverting crypto pairs.',
    assetType: 'CRYPTO'
  },
  {
    id: 'doge-shib',
    stockA: 'DOGEUSDT',
    nameA: 'Dogecoin',
    stockB: 'SHIBUSDT',
    nameB: 'Shiba Inu',
    category: 'Crypto (Binance)',
    description: 'The two largest memecoins. Driven by shared retail sentiment waves and viral liquidity momentum.',
    assetType: 'CRYPTO'
  },
  {
    id: 'avax-sol',
    stockA: 'AVAXUSDT',
    nameA: 'Avalanche',
    stockB: 'SOLUSDT',
    nameB: 'Solana',
    category: 'Crypto (Binance)',
    description: 'Alternative Layer-1 platforms with sub-second finality and enterprise gaming/DeFi subnets.',
    assetType: 'CRYPTO'
  },
  {
    id: 'link-eth',
    stockA: 'LINKUSDT',
    nameA: 'Chainlink',
    stockB: 'ETHUSDT',
    nameB: 'Ethereum',
    category: 'Crypto (Binance)',
    description: 'Mission-critical oracle & cross-chain CCIP infrastructure vs the leading smart contract settlement layer.',
    assetType: 'CRYPTO'
  },
  {
    id: 'sui-near',
    stockA: 'SUIUSDT',
    nameA: 'Sui',
    stockB: 'NEARUSDT',
    nameB: 'NEAR Protocol',
    category: 'Crypto (Binance)',
    description: 'Next-generation parallel execution L1s (Move VM vs Sharded User-Owned AI platform).',
    assetType: 'CRYPTO'
  },
  {
    id: 'render-fet',
    stockA: 'RENDERUSDT',
    nameA: 'Render Network',
    stockB: 'FETUSDT',
    nameB: 'ASI (Fetch.ai)',
    category: 'Crypto (Binance)',
    description: 'Decentralized AI & GPU compute benchmark pair on Binance.',
    assetType: 'CRYPTO'
  },
  {
    id: 'btc-gld',
    stockA: 'BTCUSDT',
    nameA: 'Bitcoin (Binance)',
    stockB: 'GLD',
    nameB: 'Gold ETF',
    category: 'Cross-Asset Macro',
    description: 'Digital gold vs physical gold. Measures institutional capital rotation and macro risk appetite.',
    assetType: 'CROSS_ASSET'
  },

  // --- Equities & ETF Pairs ---
  {
    id: 'ko-pep',
    stockA: 'KO',
    nameA: 'Coca-Cola',
    stockB: 'PEP',
    nameB: 'PepsiCo',
    category: 'Consumer & Beverages',
    description: 'Classic consumer staples pair with decades of high correlation and strong cointegration.',
    assetType: 'EQUITY'
  },
  {
    id: 'v-ma',
    stockA: 'V',
    nameA: 'Visa Inc',
    stockB: 'MA',
    nameB: 'Mastercard',
    category: 'Fintech & Payments',
    description: 'The two dominant global payment networks sharing identical business models and macro drivers.',
    assetType: 'EQUITY'
  },
  {
    id: 'nvda-amd',
    stockA: 'NVDA',
    nameA: 'NVIDIA',
    stockB: 'AMD',
    nameB: 'AMD',
    category: 'Semiconductors & AI',
    description: 'GPU and AI silicon leaders capitalizing on the datacenter and hyperscaler compute buildout.',
    assetType: 'EQUITY'
  },
  {
    id: 'xom-cvx',
    stockA: 'XOM',
    nameA: 'Exxon Mobil',
    stockB: 'CVX',
    nameB: 'Chevron Corp',
    category: 'Energy & Oil',
    description: 'Two US integrated oil giants driven by global Brent/WTI crude benchmarks and refining crack spreads.',
    assetType: 'EQUITY'
  },
  {
    id: 'msft-aapl',
    stockA: 'MSFT',
    nameA: 'Microsoft',
    stockB: 'AAPL',
    nameB: 'Apple Inc',
    category: 'Mega Tech',
    description: 'The two largest global technology giants with enormous free cash flows and fortress balance sheets.',
    assetType: 'EQUITY'
  },
  {
    id: 'googl-meta',
    stockA: 'GOOGL',
    nameA: 'Alphabet (Google)',
    stockB: 'META',
    nameB: 'Meta Platforms',
    category: 'Digital Advertising',
    description: 'The duopoly in digital ad networks sharing comparable economic cyclicality and AI ad targeting engines.',
    assetType: 'EQUITY'
  },
  {
    id: 'asml-lrcx',
    stockA: 'ASML',
    nameA: 'ASML Holding',
    stockB: 'LRCX',
    nameB: 'Lam Research',
    category: 'Semiconductor Equipment',
    description: 'European EUV lithography monopoly vs US wafer-fabrication etching and deposition specialist.',
    assetType: 'EQUITY'
  },
  {
    id: 'gld-slv',
    stockA: 'GLD',
    nameA: 'SPDR Gold ETF',
    stockB: 'SLV',
    nameB: 'iShares Silver ETF',
    category: 'Precious Metals',
    description: 'Gold vs Silver price ratio (Gold/Silver ratio), one of the oldest commodity pairs in history.',
    assetType: 'EQUITY'
  },
  {
    id: 'spy-qqq',
    stockA: 'SPY',
    nameA: 'S&P 500 ETF',
    stockB: 'QQQ',
    nameB: 'Nasdaq 100 ETF',
    category: 'Index ETF Pairs',
    description: 'Broad market (S&P 500) vs Tech-heavy Nasdaq 100 benchmark ratio.',
    assetType: 'EQUITY'
  }
];
