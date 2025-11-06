import { NextRequest, NextResponse } from 'next/server';
import { getTraderByAddress, getTradesForTrader } from '@/lib/mock-data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const trader = getTraderByAddress(address);

    if (!trader) {
      return NextResponse.json({ error: 'Trader not found' }, { status: 404 });
    }

    const { trades, total } = getTradesForTrader(trader.id, { limit, offset });

    return NextResponse.json({
      trades,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching trades:', error);
    return NextResponse.json({ error: 'Failed to fetch trades' }, { status: 500 });
  }
}
