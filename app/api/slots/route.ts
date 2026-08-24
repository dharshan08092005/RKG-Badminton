import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import TimeSlot from '../../../models/TimeSlot';

const DEFAULT_SLOTS = [
  // 5:00 AM to 8:00 AM (Member)
  { time: '05:00 AM - 06:00 AM', type: 'member', court: 'all', date: 'everyday' },
  { time: '06:00 AM - 07:00 AM', type: 'member', court: 'all', date: 'everyday' },
  { time: '07:00 AM - 08:00 AM', type: 'member', court: 'all', date: 'everyday' },
  // 8:00 AM to 8:00 PM (Standard)
  { time: '08:00 AM - 09:00 AM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '09:00 AM - 10:00 AM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '10:00 AM - 11:00 AM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '11:00 AM - 12:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '12:00 PM - 01:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '01:00 PM - 02:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '02:00 PM - 03:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '03:00 PM - 04:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '04:00 PM - 05:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '05:00 PM - 06:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '06:00 PM - 07:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  { time: '07:00 PM - 08:00 PM', type: 'standard', court: 'all', date: 'everyday' },
  // 8:00 PM to 10:00 PM (Member)
  { time: '08:00 PM - 09:00 PM', type: 'member', court: 'all', date: 'everyday' },
  { time: '09:00 PM - 10:00 PM', type: 'member', court: 'all', date: 'everyday' },
];

const getStartHour = (timeStr: string) => {
  const startPart = timeStr.split('-')[0].trim(); // e.g. "08:00 AM"
  const parts = startPart.split(':');
  if (parts.length > 1) {
    let hr = parseInt(parts[0], 10);
    const isPM = parts[1].toLowerCase().includes('pm');
    const isAM = parts[1].toLowerCase().includes('am');
    if (isPM && hr < 12) hr += 12;
    if (isAM && hr === 12) hr = 0;
    return hr;
  }
  return 0;
};

const sortSlots = (slotsList: any[]) => {
  return [...slotsList].sort((a, b) => getStartHour(a.time) - getStartHour(b.time));
};

async function getResolvedSlots(date: string, court: string, keepDisabled: boolean = false) {
  // First seed defaults if database is completely empty
  const totalCount = await TimeSlot.countDocuments({});
  if (totalCount === 0) {
    await TimeSlot.insertMany(DEFAULT_SLOTS);
  }

  const resolvedSlots = [];

  for (const defaultSlot of DEFAULT_SLOTS) {
    // Priority 1: (date, court)
    let override = await TimeSlot.findOne({ time: defaultSlot.time, date, court });
    
    // Priority 2: ("everyday", court)
    if (!override) {
      override = await TimeSlot.findOne({ time: defaultSlot.time, date: 'everyday', court });
    }
    
    // Priority 3: (date, "all")
    if (!override) {
      override = await TimeSlot.findOne({ time: defaultSlot.time, date, court: 'all' });
    }
    
    // Priority 4: ("everyday", "all")
    if (!override) {
      override = await TimeSlot.findOne({ time: defaultSlot.time, date: 'everyday', court: 'all' });
    }

    if (override) {
      // If disabled and we don't want to keep disabled slots, skip it
      if (override.type === 'disabled' && !keepDisabled) {
        continue;
      }
      resolvedSlots.push({
        time: defaultSlot.time,
        type: override.type,
        court: override.court,
        date: override.date,
        _id: override._id
      });
    } else {
      // Fallback to default
      resolvedSlots.push({
        time: defaultSlot.time,
        type: defaultSlot.type,
        court: 'all',
        date: 'everyday'
      });
    }
  }

  return resolvedSlots;
}

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || 'everyday';
    const court = searchParams.get('court') || 'all';
    
    // Check if the caller specifically wants exact configurations or resolved list for owner configure view
    const exact = searchParams.get('exact') === 'true';
    const resolveForOwner = searchParams.get('resolveForOwner') === 'true';
    let slots = [];
    if (exact) {
      slots = await TimeSlot.find({ date, court });
    } else if (resolveForOwner) {
      slots = await getResolvedSlots(date, court, true);
    } else {
      slots = await getResolvedSlots(date, court, false);
    }
    
    return NextResponse.json({ success: true, data: sortSlots(slots) });
  } catch (error: any) {
    console.error('Error fetching slots from MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { time, type, court, date } = body;
    
    if (!time || !type || !court || !date) {
      return NextResponse.json({ success: false, error: 'Time, type, court, and date are required' }, { status: 400 });
    }
    
    // Upsert combination
    await TimeSlot.findOneAndUpdate(
      { time, court, date },
      { type },
      { upsert: true, new: true }
    );

    // If target is 'all', propagate changes to all specific courts as well
    if (court === 'all') {
      const courtsList = ['court-a', 'court-b', 'court-c'];
      for (const c of courtsList) {
        await TimeSlot.findOneAndUpdate(
          { time, court: c, date },
          { type },
          { upsert: true, new: true }
        );
      }
    }
    
    const results = await getResolvedSlots(date, court, true);
    return NextResponse.json({ success: true, data: sortSlots(results) });
  } catch (error: any) {
    console.error('Error updating slot in MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const time = searchParams.get('time');
    const court = searchParams.get('court');
    const date = searchParams.get('date');
    
    if (!time || !court || !date) {
      return NextResponse.json({ success: false, error: 'Time, court, and date parameters are required' }, { status: 400 });
    }
    
    await TimeSlot.findOneAndDelete({ time, court, date });

    // If target is 'all', also delete configuration for all specific courts
    if (court === 'all') {
      const courtsList = ['court-a', 'court-b', 'court-c'];
      for (const c of courtsList) {
        await TimeSlot.findOneAndDelete({ time, court: c, date });
      }
    }
    
    const results = await getResolvedSlots(date, court, true);
    return NextResponse.json({ success: true, data: sortSlots(results) });
  } catch (error: any) {
    console.error('Error deleting slot from MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
