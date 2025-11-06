'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, Users, DollarSign, Activity, Trophy, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/ui/metric-card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DashboardStats {
  activeTraders: number;
  totalVolume24h: number;
  avgRoi30d: number;
  topTrader: string | null;
  topTraderChange: number;
  mostActiveTrader: string | null;
  mostActiveTrades: number;
}

interface Trader {
  id: number;
  address: string;
  ensName: string | null;
  avatar: string | null;
  totalScore: number;
  roi: number;
  totalTrades: number;
  winRate: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topTraders, setTopTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, tradersRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/traders?limit=5'),
      ]);

      const statsData = await statsRes.json();
      const tradersData = await tradersRes.json();

      setStats(statsData);
      setTopTraders(tradersData.traders);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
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
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Hero Section */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-4xl font-bold">Crypto Trader Rankings</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Discover and learn from the best active crypto traders
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild size="lg">
            <Link href="/traders">
              <Trophy className="mr-2 h-5 w-5" />
              View Leaderboard
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/methodology">
              <Activity className="mr-2 h-5 w-5" />
              How Rankings Work
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Active Traders"
            value={stats.activeTraders.toLocaleString()}
            subtitle="Trading in the last 7 days"
            icon={Users}
          />
          <MetricCard
            title="24h Volume"
            value={formatCurrency(stats.totalVolume24h)}
            subtitle="Across all traders"
            icon={DollarSign}
          />
          <MetricCard
            title="Avg ROI (30d)"
            value={`${stats.avgRoi30d >= 0 ? '+' : ''}${stats.avgRoi30d.toFixed(1)}%`}
            subtitle="Average return on investment"
            icon={TrendingUp}
            className={cn(
              stats.avgRoi30d >= 0
                ? 'border-green-500/50 bg-green-50 dark:bg-green-950/20'
                : 'border-red-500/50 bg-red-50 dark:bg-red-950/20'
            )}
          />
          <MetricCard
            title="Most Active"
            value={stats.mostActiveTrades.toString()}
            subtitle={`Trades by ${stats.mostActiveTrader || 'N/A'}`}
            icon={Activity}
          />
        </div>
      ) : null}

      {/* Highlights */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Trader Highlight */}
        <Card className="border-yellow-500/50 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              Top Trader
            </CardTitle>
            <CardDescription>Highest overall performance score</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-16 w-full" />
            ) : (
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{stats?.topTrader || 'N/A'}</div>
                {stats?.topTraderChange !== undefined && (
                  <Badge
                    variant={stats.topTraderChange >= 0 ? 'success' : 'error'}
                    className="gap-1"
                  >
                    {stats.topTraderChange >= 0 ? '↗' : '↘'}
                    {Math.abs(stats.topTraderChange).toFixed(1)}%
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trending Category */}
        <Card className="border-blue-500/50 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              Trending Strategy
            </CardTitle>
            <CardDescription>Most profitable trading pattern</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">DeFi Traders</div>
              <Badge variant="success" className="gap-1">
                ↗ +28%
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Traders Preview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Leaderboard Preview</CardTitle>
              <CardDescription>Top 5 traders by overall score</CardDescription>
            </div>
            <Button asChild variant="ghost">
              <Link href="/traders" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {topTraders.map((trader, index) => (
                <Link
                  key={trader.id}
                  href={`/traders/${trader.address}`}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold',
                        index === 0 && 'bg-yellow-500 text-white',
                        index === 1 && 'bg-gray-400 text-white',
                        index === 2 && 'bg-orange-600 text-white',
                        index > 2 && 'bg-muted text-muted-foreground'
                      )}
                    >
                      {index + 1}
                    </div>
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        src={trader.avatar || undefined}
                        alt={trader.ensName || trader.address}
                      />
                      <AvatarFallback>
                        {trader.ensName
                          ? trader.ensName[0].toUpperCase()
                          : trader.address.slice(2, 4)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">
                        {formatAddress(trader.address, trader.ensName)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {trader.totalTrades} trades • {trader.winRate.toFixed(1)}% win rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{trader.totalScore.toFixed(1)}</div>
                    <div
                      className={cn(
                        'text-sm font-semibold',
                        trader.roi >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      )}
                    >
                      {trader.roi >= 0 ? '+' : ''}
                      {trader.roi.toFixed(1)}% ROI
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Methodology Teaser */}
      <Card>
        <CardHeader>
          <CardTitle>Transparent Ranking Methodology</CardTitle>
          <CardDescription>How we calculate trader scores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">40%</div>
              <div className="mt-1 text-sm font-medium">ROI</div>
              <div className="text-xs text-muted-foreground">Return on Investment</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">25%</div>
              <div className="mt-1 text-sm font-medium">Consistency</div>
              <div className="text-xs text-muted-foreground">Win Rate & Stability</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">20%</div>
              <div className="mt-1 text-sm font-medium">Risk-Adjusted</div>
              <div className="text-xs text-muted-foreground">Sharpe Ratio</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">10%</div>
              <div className="mt-1 text-sm font-medium">Volume</div>
              <div className="text-xs text-muted-foreground">Trading Volume</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">5%</div>
              <div className="mt-1 text-sm font-medium">Activity</div>
              <div className="text-xs text-muted-foreground">Recent Activity</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
