import { NextRequest, NextResponse } from 'next/server';
import { getTraders } from '@/lib/mock-data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const minVolume = searchParams.get('minVolume')
      ? parseFloat(searchParams.get('minVolume')!)
      : undefined;
    const search = searchParams.get('search') || undefined;

    const { traders, total } = getTraders({
      limit,
      offset,
      minVolume,
      search,
    });

    return NextResponse.json({
      traders,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching traders:', error);
    return NextResponse.json({ error: 'Failed to fetch traders' }, { status: 500 });
  }
}
