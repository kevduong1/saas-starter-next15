import { NextRequest, NextResponse } from 'next/server';
import { getTraderByAddress, getHoldingsForTrader } from '@/lib/mock-data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await params;
    const trader = getTraderByAddress(address);

    if (!trader) {
      return NextResponse.json({ error: 'Trader not found' }, { status: 404 });
    }

    const holdings = getHoldingsForTrader(trader.id);

    return NextResponse.json({
      holdings,
    });
  } catch (error) {
    console.error('Error fetching holdings:', error);
    return NextResponse.json({ error: 'Failed to fetch holdings' }, { status: 500 });
  }
}
