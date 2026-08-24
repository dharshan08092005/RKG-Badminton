import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import CourtPrice from '../../../models/CourtPrice';

export async function GET() {
  try {
    await dbConnect();
    const prices = await CourtPrice.find({});
    
    // Convert to lookup object e.g. { 'court-a': 25, 'all': 20 }
    const lookup: Record<string, number> = {};
    prices.forEach((p) => {
      lookup[p.courtId] = p.price;
    });

    return NextResponse.json({ success: true, data: lookup });
  } catch (error: any) {
    console.error('Error fetching prices:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const { courtId, price } = await request.json();

    if (!courtId || typeof price !== 'number' || price < 0) {
      return NextResponse.json({ success: false, error: 'Invalid parameters' }, { status: 400 });
    }

    // Upsert pricing configuration
    const updated = await CourtPrice.findOneAndUpdate(
      { courtId },
      { price },
      { upsert: true, new: true }
    );

    // Retrieve and return all updated configurations as lookup map
    const prices = await CourtPrice.find({});
    const lookup: Record<string, number> = {};
    prices.forEach((p) => {
      lookup[p.courtId] = p.price;
    });

    return NextResponse.json({ success: true, data: lookup });
  } catch (error: any) {
    console.error('Error saving price:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
