import { NextRequest, NextResponse } from 'next/server';
import { getTraderByAddress, getMockData } from '@/lib/mock-data';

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

    // Calculate rank
    const allTraders = getMockData().traders;
    const rank = allTraders.findIndex((t) => t.id === trader.id) + 1;

    return NextResponse.json({
      ...trader,
      rank,
    });
  } catch (error) {
    console.error('Error fetching trader:', error);
    return NextResponse.json({ error: 'Failed to fetch trader' }, { status: 500 });
  }
}
