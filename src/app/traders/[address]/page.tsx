'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Target,
  BarChart3,
  Clock,
  Trophy,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MetricCard } from '@/components/ui/metric-card';
import { cn } from '@/lib/utils';

interface TraderDetail {
  id: number;
  address: string;
  ensName: string | null;
  avatar: string | null;
  rank: number;
  totalScore: number;
  roi: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalVolume: number;
  totalProfitLoss: number;
  currentPortfolioValue: number;
  activeDays: number;
  isActive: boolean;
  lastActiveAt: string;
}

interface Trade {
  id: number;
  timestamp: string;
  action: 'buy' | 'sell';
  asset: string;
  assetName: string;
  amount: number;
  priceUsd: number;
  totalValueUsd: number;
  profitLoss: number | null;
  profitLossPercentage: number | null;
}

interface Holding {
  asset: string;
  assetName: string;
  amount: number;
  valueUsd: number;
  unrealizedProfitLoss: number;
  unrealizedProfitLossPercentage: number;
  allocationPercentage: number;
}

export default function TraderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;

  const [trader, setTrader] = useState<TraderDetail | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);
  const [tradesLoading, setTradesLoading] = useState(true);
  const [holdingsLoading, setHoldingsLoading] = useState(true);

  useEffect(() => {
    if (address) {
      fetchTraderDetails();
      fetchTrades();
      fetchHoldings();
    }
  }, [address]);

  const fetchTraderDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/traders/${address}`);
      if (!response.ok) throw new Error('Trader not found');
      const data = await response.json();
      setTrader(data);
    } catch (error) {
      console.error('Error fetching trader:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrades = async () => {
    try {
      setTradesLoading(true);
      const response = await fetch(`/api/traders/${address}/trades?limit=10`);
      const data = await response.json();
      setTrades(data.trades);
    } catch (error) {
      console.error('Error fetching trades:', error);
    } finally {
      setTradesLoading(false);
    }
  };

  const fetchHoldings = async () => {
    try {
      setHoldingsLoading(true);
      const response = await fetch(`/api/traders/${address}/holdings`);
      const data = await response.json();
      setHoldings(data.holdings);
    } catch (error) {
      console.error('Error fetching holdings:', error);
    } finally {
      setHoldingsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };

  const formatAddress = (address: string, ensName: string | null) => {
    if (ensName) return ensName;
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!trader) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-12">
        <p className="text-xl text-muted-foreground">Trader not found</p>
        <Button onClick={() => router.push('/traders')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Leaderboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.push('/traders')} className="w-fit">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Leaderboard
      </Button>

      {/* Trader Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={trader.avatar || undefined} alt={trader.ensName || trader.address} />
                <AvatarFallback className="text-2xl">
                  {trader.ensName ? trader.ensName[0].toUpperCase() : trader.address.slice(2, 4)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold">{formatAddress(trader.address, trader.ensName)}</h1>
                <p className="mt-1 font-mono text-sm text-muted-foreground">{trader.address}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant={trader.isActive ? 'success' : 'secondary'}>
                    {trader.isActive ? 'Active Trader' : 'Inactive'}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Trophy className="h-3 w-3" />
                    Rank #{trader.rank}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-sm text-muted-foreground">Overall Score</div>
              <div className="text-4xl font-bold">{trader.totalScore.toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">
                Last active {formatDistanceToNow(new Date(trader.lastActiveAt), { addSuffix: true })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="ROI"
          value={`${trader.roi >= 0 ? '+' : ''}${trader.roi.toFixed(1)}%`}
          icon={trader.roi >= 0 ? TrendingUp : TrendingDown}
          className={cn(
            trader.roi >= 0
              ? 'border-green-500/50 bg-green-50 dark:bg-green-950/20'
              : 'border-red-500/50 bg-red-50 dark:bg-red-950/20'
          )}
        />
        <MetricCard
          title="Win Rate"
          value={`${trader.winRate.toFixed(1)}%`}
          subtitle={`${trader.winningTrades}W / ${trader.losingTrades}L`}
          icon={Target}
        />
        <MetricCard
          title="Total Trades"
          value={trader.totalTrades}
          subtitle={`${trader.activeDays} active days`}
          icon={Activity}
        />
        <MetricCard
          title="Total Volume"
          value={formatCurrency(trader.totalVolume)}
          subtitle={`P/L: ${formatCurrency(trader.totalProfitLoss)}`}
          icon={DollarSign}
        />
      </div>

      {/* Holdings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Current Holdings
          </CardTitle>
          <CardDescription>Portfolio breakdown and performance</CardDescription>
        </CardHeader>
        <CardContent>
          {holdingsLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : holdings.length === 0 ? (
            <p className="text-center text-muted-foreground">No current holdings</p>
          ) : (
            <div className="space-y-4">
              {holdings.slice(0, 5).map((holding) => (
                <div
                  key={holding.asset}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                      {holding.asset}
                    </div>
                    <div>
                      <div className="font-semibold">{holding.assetName}</div>
                      <div className="text-sm text-muted-foreground">
                        {holding.amount.toFixed(6)} {holding.asset}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatCurrency(holding.valueUsd)}</div>
                    <div
                      className={cn(
                        'text-sm font-medium',
                        holding.unrealizedProfitLoss >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      )}
                    >
                      {holding.unrealizedProfitLoss >= 0 ? '+' : ''}
                      {holding.unrealizedProfitLossPercentage.toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-muted-foreground">
                      {holding.allocationPercentage.toFixed(1)}%
                    </div>
                    <div className="mt-1 h-2 w-20 rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${Math.min(holding.allocationPercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Trades */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Trades
          </CardTitle>
          <CardDescription>Latest trading activity</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {tradesLoading ? (
            <div className="space-y-2 p-6">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Asset</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead className="text-right">P/L</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trades.map((trade) => (
                    <TableRow key={trade.id}>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(trade.timestamp), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={trade.action === 'buy' ? 'default' : 'secondary'}>
                          {trade.action.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{trade.asset}</div>
                          <div className="text-xs text-muted-foreground">{trade.assetName}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {trade.amount.toFixed(6)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ${trade.priceUsd.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatCurrency(trade.totalValueUsd)}
                      </TableCell>
                      <TableCell className="text-right">
                        {trade.profitLoss !== null ? (
                          <span
                            className={cn(
                              'font-mono font-semibold',
                              trade.profitLoss >= 0
                                ? 'text-green-600 dark:text-green-400'
                                : 'text-red-600 dark:text-red-400'
                            )}
                          >
                            {trade.profitLoss >= 0 ? '+' : ''}
                            {trade.profitLossPercentage?.toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
