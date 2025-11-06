import { faker } from '@faker-js/faker';
import { subDays, subHours, subMinutes } from 'date-fns';

// Popular crypto assets
const CRYPTO_ASSETS = [
  { symbol: 'ETH', name: 'Ethereum', avgPrice: 3500 },
  { symbol: 'BTC', name: 'Bitcoin', avgPrice: 65000 },
  { symbol: 'SOL', name: 'Solana', avgPrice: 140 },
  { symbol: 'MATIC', name: 'Polygon', avgPrice: 0.85 },
  { symbol: 'AVAX', name: 'Avalanche', avgPrice: 38 },
  { symbol: 'LINK', name: 'Chainlink', avgPrice: 19 },
  { symbol: 'UNI', name: 'Uniswap', avgPrice: 11 },
  { symbol: 'AAVE', name: 'Aave', avgPrice: 95 },
  { symbol: 'ARB', name: 'Arbitrum', avgPrice: 1.2 },
  { symbol: 'OP', name: 'Optimism', avgPrice: 2.5 },
];

// Some realistic ENS names
const ENS_NAMES = [
  'vitalik.eth',
  'cryptopunk.eth',
  'defi-king.eth',
  'whale-hunter.eth',
  'diamond-hands.eth',
  'trader-pro.eth',
  'moon-boy.eth',
  'eth-maxi.eth',
  'degen-lord.eth',
  'alpha-seeker.eth',
];

export interface Trader {
  id: number;
  address: string;
  ensName: string | null;
  avatar: string | null;
  totalScore: number;
  roiScore: number;
  consistencyScore: number;
  riskAdjustedScore: number;
  volumeScore: number;
  activityScore: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalVolume: number;
  totalProfitLoss: number;
  roi: number;
  currentPortfolioValue: number;
  activeDays: number;
  lastActiveAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Trade {
  id: number;
  traderId: number;
  timestamp: string;
  action: 'buy' | 'sell';
  asset: string;
  assetName: string;
  amount: number;
  priceUsd: number;
  totalValueUsd: number;
  profitLoss: number | null;
  profitLossPercentage: number | null;
  txHash: string;
  gasFeesUsd: number;
  createdAt: string;
}

export interface Holding {
  id: number;
  traderId: number;
  asset: string;
  assetName: string;
  amount: number;
  averageBuyPrice: number;
  currentPriceUsd: number;
  valueUsd: number;
  costBasis: number;
  unrealizedProfitLoss: number;
  unrealizedProfitLossPercentage: number;
  allocationPercentage: number;
  updatedAt: string;
}

// Helper to generate realistic wallet address
function generateWalletAddress(): string {
  return `0x${faker.string.hexadecimal({ length: 40, prefix: '' })}`;
}

// Helper to generate transaction hash
function generateTxHash(): string {
  return `0x${faker.string.hexadecimal({ length: 64, prefix: '' })}`;
}

// Calculate scores based on trading performance
function calculateScores(
  roi: number,
  winRate: number,
  totalVolume: number,
  activeDays: number,
  totalTrades: number
): {
  roiScore: number;
  consistencyScore: number;
  riskAdjustedScore: number;
  volumeScore: number;
  activityScore: number;
  totalScore: number;
} {
  // ROI Score (0-100) - capped at 500% ROI for scoring
  const roiScore = Math.min((Math.max(roi, -100) + 100) / 6, 100);

  // Consistency Score (0-100) - based on win rate and trade frequency
  const tradeFrequencyScore = Math.min((totalTrades / 200) * 100, 100);
  const consistencyScore = winRate * 0.7 + tradeFrequencyScore * 0.3;

  // Risk-Adjusted Score (0-100) - Sharpe-like ratio
  const volatilityPenalty = Math.random() * 20; // Simulated volatility
  const riskAdjustedScore = Math.max(roiScore - volatilityPenalty, 0);

  // Volume Score (0-100) - logarithmic scale
  const volumeScore = Math.min((Math.log10(totalVolume + 1) / 7) * 100, 100);

  // Activity Score (0-100) - based on active days
  const activityScore = Math.min((activeDays / 90) * 100, 100);

  // Total Score (weighted average)
  const totalScore =
    roiScore * 0.4 +
    consistencyScore * 0.25 +
    riskAdjustedScore * 0.2 +
    volumeScore * 0.1 +
    activityScore * 0.05;

  return {
    roiScore: Math.round(roiScore * 10) / 10,
    consistencyScore: Math.round(consistencyScore * 10) / 10,
    riskAdjustedScore: Math.round(riskAdjustedScore * 10) / 10,
    volumeScore: Math.round(volumeScore * 10) / 10,
    activityScore: Math.round(activityScore * 10) / 10,
    totalScore: Math.round(totalScore * 10) / 10,
  };
}

// Generate a single trader
function generateTrader(id: number, index: number): Trader {
  const totalTrades = faker.number.int({ min: 15, max: 350 });
  const winRate = faker.number.float({ min: 35, max: 85 });
  const winningTrades = Math.round((totalTrades * winRate) / 100);
  const losingTrades = totalTrades - winningTrades;

  const totalVolume = faker.number.float({ min: 10000, max: 5000000 });
  const roi = faker.number.float({ min: -50, max: 400 });
  const initialInvestment = totalVolume / (1 + roi / 100);
  const totalProfitLoss = totalVolume - initialInvestment;
  const currentPortfolioValue = initialInvestment + totalProfitLoss;

  const activeDays = faker.number.int({ min: 7, max: 180 });
  const lastActiveAt = subHours(new Date(), faker.number.int({ min: 1, max: 48 }));
  const isActive = Math.random() > 0.1; // 90% are active

  const scores = calculateScores(roi, winRate, totalVolume, activeDays, totalTrades);

  const hasEns = index < 10 || Math.random() > 0.7; // Top 10 always have ENS, 30% of others

  return {
    id,
    address: generateWalletAddress(),
    ensName: hasEns ? ENS_NAMES[index % ENS_NAMES.length] || `trader${id}.eth` : null,
    avatar: hasEns ? `https://api.dicebear.com/7.x/identicon/svg?seed=${id}` : null,
    totalScore: scores.totalScore,
    roiScore: scores.roiScore,
    consistencyScore: scores.consistencyScore,
    riskAdjustedScore: scores.riskAdjustedScore,
    volumeScore: scores.volumeScore,
    activityScore: scores.activityScore,
    totalTrades,
    winningTrades,
    losingTrades,
    winRate: Math.round(winRate * 10) / 10,
    totalVolume: Math.round(totalVolume),
    totalProfitLoss: Math.round(totalProfitLoss),
    roi: Math.round(roi * 10) / 10,
    currentPortfolioValue: Math.round(currentPortfolioValue),
    activeDays,
    lastActiveAt: lastActiveAt.toISOString(),
    isActive,
    createdAt: subDays(new Date(), faker.number.int({ min: 180, max: 730 })).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// Generate trades for a trader
function generateTradesForTrader(traderId: number, traderData: Trader): Trade[] {
  const trades: Trade[] = [];
  const positions: Map<string, { amount: number; avgPrice: number; totalCost: number }> = new Map();

  let tradeId = traderId * 1000; // Unique trade IDs

  for (let i = 0; i < traderData.totalTrades; i++) {
    const asset = faker.helpers.arrayElement(CRYPTO_ASSETS);
    const daysAgo = faker.number.int({ min: 0, max: traderData.activeDays });
    const timestamp = subMinutes(subDays(new Date(), daysAgo), faker.number.int({ min: 0, max: 1440 }));

    // Price variation (±30% from average)
    const priceVariation = faker.number.float({ min: 0.7, max: 1.3 });
    const priceUsd = asset.avgPrice * priceVariation;

    // Determine action (more buys early on, more balanced later)
    const position = positions.get(asset.symbol);
    const isBuy =
      !position || position.amount === 0
        ? true
        : Math.random() > 0.5;

    const amount = faker.number.float({
      min: asset.symbol === 'BTC' ? 0.01 : asset.symbol === 'ETH' ? 0.1 : 1,
      max: asset.symbol === 'BTC' ? 2 : asset.symbol === 'ETH' ? 20 : 1000,
    });

    const totalValueUsd = amount * priceUsd;

    let profitLoss: number | null = null;
    let profitLossPercentage: number | null = null;

    if (!isBuy && position && position.amount >= amount) {
      // Selling - calculate P/L
      const sellValue = totalValueUsd;
      const costBasis = (amount / position.amount) * position.totalCost;
      profitLoss = sellValue - costBasis;
      profitLossPercentage = (profitLoss / costBasis) * 100;

      // Update position
      position.amount -= amount;
      position.totalCost -= costBasis;
      if (position.amount === 0) {
        positions.delete(asset.symbol);
      }
    } else if (isBuy) {
      // Buying - update position
      if (!position) {
        positions.set(asset.symbol, { amount, avgPrice: priceUsd, totalCost: totalValueUsd });
      } else {
        const newTotalCost = position.totalCost + totalValueUsd;
        const newAmount = position.amount + amount;
        position.amount = newAmount;
        position.totalCost = newTotalCost;
        position.avgPrice = newTotalCost / newAmount;
      }
    }

    trades.push({
      id: tradeId++,
      traderId,
      timestamp: timestamp.toISOString(),
      action: isBuy ? 'buy' : 'sell',
      asset: asset.symbol,
      assetName: asset.name,
      amount: Math.round(amount * 1000000) / 1000000,
      priceUsd: Math.round(priceUsd * 100) / 100,
      totalValueUsd: Math.round(totalValueUsd * 100) / 100,
      profitLoss: profitLoss !== null ? Math.round(profitLoss * 100) / 100 : null,
      profitLossPercentage:
        profitLossPercentage !== null ? Math.round(profitLossPercentage * 10) / 10 : null,
      txHash: generateTxHash(),
      gasFeesUsd: faker.number.float({ min: 2, max: 50 }),
      createdAt: timestamp.toISOString(),
    });
  }

  // Sort trades by timestamp (oldest first)
  return trades.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

// Generate holdings for a trader based on their trades
function generateHoldingsForTrader(traderId: number, trades: Trade[]): Holding[] {
  const positions: Map<
    string,
    {
      asset: string;
      assetName: string;
      amount: number;
      totalCost: number;
      avgPrice: number;
    }
  > = new Map();

  // Process trades to build current positions
  trades.forEach((trade) => {
    const key = trade.asset;
    let position = positions.get(key);

    if (trade.action === 'buy') {
      if (!position) {
        positions.set(key, {
          asset: trade.asset,
          assetName: trade.assetName,
          amount: trade.amount,
          totalCost: trade.totalValueUsd,
          avgPrice: trade.priceUsd,
        });
      } else {
        const newTotalCost = position.totalCost + trade.totalValueUsd;
        const newAmount = position.amount + trade.amount;
        position.amount = newAmount;
        position.totalCost = newTotalCost;
        position.avgPrice = newTotalCost / newAmount;
      }
    } else if (trade.action === 'sell' && position) {
      const sellProportion = trade.amount / position.amount;
      position.amount -= trade.amount;
      position.totalCost -= position.totalCost * sellProportion;

      if (position.amount <= 0.0001) {
        positions.delete(key);
      }
    }
  });

  // Calculate total portfolio value for allocation percentages
  const holdings: Holding[] = [];
  const assetHoldings = Array.from(positions.entries())
    .filter(([_, pos]) => pos.amount > 0)
    .map(([key, pos]) => {
      const currentPrice =
        CRYPTO_ASSETS.find((a) => a.symbol === pos.asset)?.avgPrice || pos.avgPrice;
      const currentPriceVariation = faker.number.float({ min: 0.9, max: 1.1 });
      const currentPriceUsd = currentPrice * currentPriceVariation;
      const valueUsd = pos.amount * currentPriceUsd;

      return {
        asset: pos.asset,
        assetName: pos.assetName,
        amount: pos.amount,
        avgPrice: pos.avgPrice,
        currentPriceUsd,
        valueUsd,
        totalCost: pos.totalCost,
      };
    });

  const totalPortfolioValue = assetHoldings.reduce((sum, h) => sum + h.valueUsd, 0);

  // Create holdings with allocation percentages
  assetHoldings.forEach((holding, idx) => {
    const unrealizedProfitLoss = holding.valueUsd - holding.totalCost;
    const unrealizedProfitLossPercentage = (unrealizedProfitLoss / holding.totalCost) * 100;
    const allocationPercentage = (holding.valueUsd / totalPortfolioValue) * 100;

    holdings.push({
      id: traderId * 100 + idx,
      traderId,
      asset: holding.asset,
      assetName: holding.assetName,
      amount: Math.round(holding.amount * 1000000) / 1000000,
      averageBuyPrice: Math.round(holding.avgPrice * 100) / 100,
      currentPriceUsd: Math.round(holding.currentPriceUsd * 100) / 100,
      valueUsd: Math.round(holding.valueUsd * 100) / 100,
      costBasis: Math.round(holding.totalCost * 100) / 100,
      unrealizedProfitLoss: Math.round(unrealizedProfitLoss * 100) / 100,
      unrealizedProfitLossPercentage: Math.round(unrealizedProfitLossPercentage * 10) / 10,
      allocationPercentage: Math.round(allocationPercentage * 10) / 10,
      updatedAt: new Date().toISOString(),
    });
  });

  // Sort by value (largest holdings first)
  return holdings.sort((a, b) => b.valueUsd - a.valueUsd);
}

// Generate all mock data
export function generateMockData() {
  // Generate 100 traders
  const traders: Trader[] = [];
  for (let i = 1; i <= 100; i++) {
    traders.push(generateTrader(i, i - 1));
  }

  // Sort by total score (descending)
  traders.sort((a, b) => b.totalScore - a.totalScore);

  // Generate trades and holdings for each trader
  const allTrades: Trade[] = [];
  const allHoldings: Holding[] = [];

  traders.forEach((trader) => {
    const trades = generateTradesForTrader(trader.id, trader);
    const holdings = generateHoldingsForTrader(trader.id, trades);

    allTrades.push(...trades);
    allHoldings.push(...holdings);
  });

  return {
    traders,
    trades: allTrades,
    holdings: allHoldings,
  };
}

// Generate and cache the mock data
let cachedMockData: ReturnType<typeof generateMockData> | null = null;

export function getMockData() {
  if (!cachedMockData) {
    cachedMockData = generateMockData();
  }
  return cachedMockData;
}

// Helper functions to query mock data
export function getTraders(options?: {
  limit?: number;
  offset?: number;
  minVolume?: number;
  search?: string;
}) {
  const data = getMockData();
  let traders = [...data.traders];

  // Filter by minimum volume
  if (options?.minVolume) {
    traders = traders.filter((t) => t.totalVolume >= options.minVolume!);
  }

  // Search by address or ENS
  if (options?.search) {
    const searchLower = options.search.toLowerCase();
    traders = traders.filter(
      (t) =>
        t.address.toLowerCase().includes(searchLower) ||
        t.ensName?.toLowerCase().includes(searchLower)
    );
  }

  // Pagination
  const total = traders.length;
  if (options?.offset) {
    traders = traders.slice(options.offset);
  }
  if (options?.limit) {
    traders = traders.slice(0, options.limit);
  }

  return { traders, total };
}

export function getTraderByAddress(address: string): Trader | null {
  const data = getMockData();
  return data.traders.find((t) => t.address.toLowerCase() === address.toLowerCase()) || null;
}

export function getTraderById(id: number): Trader | null {
  const data = getMockData();
  return data.traders.find((t) => t.id === id) || null;
}

export function getTradesForTrader(traderId: number, options?: { limit?: number; offset?: number }) {
  const data = getMockData();
  let trades = data.trades.filter((t) => t.traderId === traderId);

  // Sort by timestamp (most recent first)
  trades = trades.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const total = trades.length;
  if (options?.offset) {
    trades = trades.slice(options.offset);
  }
  if (options?.limit) {
    trades = trades.slice(0, options.limit);
  }

  return { trades, total };
}

export function getHoldingsForTrader(traderId: number): Holding[] {
  const data = getMockData();
  return data.holdings.filter((h) => h.traderId === traderId);
}

export function getDashboardStats() {
  const data = getMockData();

  const activeTraders = data.traders.filter((t) => t.isActive).length;
  const totalVolume24h = data.traders.reduce((sum, t) => {
    // Simulate 24h volume as a portion of total
    return sum + t.totalVolume * 0.02;
  }, 0);

  const avgRoi30d = data.traders.reduce((sum, t) => sum + t.roi, 0) / data.traders.length;

  const topTrader = data.traders[0];
  const mostActiveTrader = [...data.traders].sort((a, b) => b.totalTrades - a.totalTrades)[0];

  return {
    activeTraders,
    totalVolume24h: Math.round(totalVolume24h),
    avgRoi30d: Math.round(avgRoi30d * 10) / 10,
    topTrader: topTrader ? `${topTrader.ensName || topTrader.address.slice(0, 10)}` : null,
    topTraderChange: faker.number.float({ min: -5, max: 25 }),
    mostActiveTrader: mostActiveTrader
      ? `${mostActiveTrader.ensName || mostActiveTrader.address.slice(0, 10)}`
      : null,
    mostActiveTrades: mostActiveTrader?.totalTrades || 0,
  };
}
