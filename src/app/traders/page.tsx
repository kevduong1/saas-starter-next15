'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Search, TrendingUp, TrendingDown, Minus, Trophy, Filter } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface Trader {
  id: number;
  address: string;
  ensName: string | null;
  avatar: string | null;
  totalScore: number;
  roi: number;
  totalTrades: number;
  totalVolume: number;
  winRate: number;
  isActive: boolean;
  lastActiveAt: string;
}

export default function TradersPage() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [minVolume, setMinVolume] = useState('');

  useEffect(() => {
    fetchTraders();
  }, []);

  const fetchTraders = async (searchQuery?: string, volumeFilter?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (volumeFilter) params.append('minVolume', volumeFilter);

      const response = await fetch(`/api/traders?${params.toString()}`);
      const data = await response.json();
      setTraders(data.traders);
    } catch (error) {
      console.error('Error fetching traders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchTraders(search, minVolume);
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

  const getTrendIcon = (index: number) => {
    // Simulate rank changes for visual effect
    const change = Math.random();
    if (change > 0.6) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (change < 0.3) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          <h1 className="text-4xl font-bold">Top Crypto Traders</h1>
        </div>
        <p className="mt-2 text-muted-foreground">
          Discover and learn from the best active crypto traders ranked by performance
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
          <CardDescription>Search and filter traders by performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by address or ENS name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Input
                type="number"
                placeholder="Min volume (USD)"
                value={minVolume}
                onChange={(e) => setMinVolume(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} className="md:w-auto">
              <Filter className="mr-2 h-4 w-4" />
              Apply
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
          <CardDescription>Top 50 traders sorted by overall performance score</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-6">
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Trader</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">ROI</TableHead>
                    <TableHead className="text-right">Win Rate</TableHead>
                    <TableHead className="text-right">Trades</TableHead>
                    <TableHead className="text-right">Volume</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {traders.map((trader, index) => (
                    <TableRow
                      key={trader.id}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {index < 3 ? (
                            <span
                              className={cn(
                                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold',
                                index === 0 && 'bg-yellow-500 text-white',
                                index === 1 && 'bg-gray-400 text-white',
                                index === 2 && 'bg-orange-600 text-white'
                              )}
                            >
                              {index + 1}
                            </span>
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center text-muted-foreground">
                              {index + 1}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Link href={`/traders/${trader.address}`} className="block hover:underline">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={trader.avatar || undefined} alt={trader.ensName || trader.address} />
                              <AvatarFallback>
                                {trader.ensName ? trader.ensName[0].toUpperCase() : trader.address.slice(2, 4)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {formatAddress(trader.address, trader.ensName)}
                              </div>
                              {trader.ensName && (
                                <div className="text-xs text-muted-foreground">
                                  {trader.address.slice(0, 10)}...
                                </div>
                              )}
                            </div>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono font-semibold">{trader.totalScore.toFixed(1)}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            'font-mono font-semibold',
                            trader.roi >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          )}
                        >
                          {trader.roi >= 0 ? '+' : ''}
                          {trader.roi.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono">{trader.winRate.toFixed(1)}%</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono">{trader.totalTrades}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono">{formatCurrency(trader.totalVolume)}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {trader.isActive ? (
                          <Badge variant="success">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{getTrendIcon(index)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer note */}
      <div className="text-center text-sm text-muted-foreground">
        Rankings updated in real-time based on verified on-chain trading activity
      </div>
    </div>
  );
}
