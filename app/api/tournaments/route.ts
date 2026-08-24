import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Tournament from '../../../models/Tournament';
import Booking from '../../../models/Booking';
import TimeSlot from '../../../models/TimeSlot';

// GET all tournaments
export async function GET() {
  try {
    await dbConnect();
    const tournaments = await Tournament.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: tournaments });
  } catch (error: any) {
    console.error('Error fetching tournaments:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST: Create a tournament or register a player
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { action } = body;

    if (action === 'apply') {
      const { tournamentId, name, email, phone } = body;
      if (!tournamentId || !name || !email || !phone) {
        return NextResponse.json({ success: false, error: 'Tournament ID, name, email, and phone are required for registration' }, { status: 400 });
      }

      // Check if user already registered
      const tournament = await Tournament.findById(tournamentId);
      if (!tournament) {
        return NextResponse.json({ success: false, error: 'Tournament not found' }, { status: 404 });
      }

      // Check if registration has closed
      const todayStr = new Date().toISOString().split('T')[0];
      if (tournament.registrationEndDate && todayStr > tournament.registrationEndDate) {
        return NextResponse.json({ success: false, error: 'Registration has closed for this tournament' }, { status: 400 });
      }

      const alreadyRegistered = tournament.registrations.some((r) => r.email.toLowerCase() === email.toLowerCase());
      if (alreadyRegistered) {
        return NextResponse.json({ success: false, error: 'You are already registered for this tournament' }, { status: 400 });
      }

      // Add registration
      tournament.registrations.push({
        name,
        email,
        phone,
        registeredAt: new Date()
      });

      await tournament.save();
      
      const tournamentsList = await Tournament.find({}).sort({ createdAt: -1 });
      return NextResponse.json({ success: true, data: tournamentsList });
    } else {
      // Create tournament
      const { title, description, startDate, endDate, courts, slots, entryFee, image, registrationEndDate, status } = body;
      if (!title || !description || !startDate || !endDate || !courts || !slots || entryFee === undefined || !registrationEndDate || !status) {
        return NextResponse.json({ success: false, error: 'Title, description, startDate, endDate, courts, slots, entryFee, registrationEndDate, and status are required' }, { status: 400 });
      }

      // Generate date array
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dates = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        dates.push(`${yyyy}-${mm}-${dd}`);
      }

      // 1. Collision Check
      // Look for any existing booking in this range, for these courts, that has overlapping slots
      const bookings = await Booking.find({
        date: { $in: dates },
        court: { $in: courts }
      });

      const conflicts = [];
      for (const booking of bookings) {
        // Check if any slot overlaps
        const overlapping = booking.slots.filter(s => slots.includes(s));
        if (overlapping.length > 0) {
          conflicts.push({
            date: booking.date,
            court: booking.court,
            slots: overlapping,
            name: booking.name
          });
        }
      }

      if (conflicts.length > 0) {
        const conflictDetails = conflicts.map(c => `${c.date} (Court: ${c.court}) slots: ${c.slots.join(', ')} by ${c.name}`).join('; ');
        return NextResponse.json({
          success: false,
          error: `Booking conflict: The following slots are already booked by users: ${conflictDetails}`
        }, { status: 400 });
      }

      // 2. Create the tournament document
      const newTournament = new Tournament({
        title,
        description,
        startDate,
        endDate,
        courts,
        slots,
        entryFee: Number(entryFee),
        image: image || undefined,
        registrationEndDate,
        status,
        registrations: []
      });

      await newTournament.save();

      // 3. Disable selected slots for the date range & courts by upserting overrides with byTournament
      for (const dateStr of dates) {
        for (const courtId of courts) {
          for (const slotStr of slots) {
            await TimeSlot.findOneAndUpdate(
              { time: slotStr, court: courtId, date: dateStr },
              { type: 'disabled', byTournament: newTournament._id },
              { upsert: true, new: true }
            );
          }
        }
      }

      const tournamentsList = await Tournament.find({}).sort({ createdAt: -1 });
      return NextResponse.json({ success: true, data: tournamentsList });
    }
  } catch (error: any) {
    console.error('Error handling tournament POST:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT (edit) tournament
export async function PUT(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { tournamentId, title, description, startDate, endDate, courts, slots, entryFee, image, registrationEndDate, status } = body;

    if (!tournamentId) {
      return NextResponse.json({ success: false, error: 'Tournament ID is required for editing' }, { status: 400 });
    }

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return NextResponse.json({ success: false, error: 'Tournament not found' }, { status: 404 });
    }

    // 1. Delete previous TimeSlot overrides generated by this tournament
    await TimeSlot.deleteMany({ byTournament: tournament._id });

    // 2. Compute date range list
    const start = new Date(startDate || tournament.startDate);
    const end = new Date(endDate || tournament.endDate);
    const dates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      dates.push(`${yyyy}-${mm}-${dd}`);
    }

    // 3. Run Collision Check
    const targetCourts = courts || tournament.courts;
    const targetSlots = slots || tournament.slots;
    
    const bookings = await Booking.find({
      date: { $in: dates },
      court: { $in: targetCourts }
    });

    const conflicts = [];
    for (const booking of bookings) {
      const overlapping = booking.slots.filter(s => targetSlots.includes(s));
      if (overlapping.length > 0) {
        conflicts.push({
          date: booking.date,
          court: booking.court,
          slots: overlapping,
          name: booking.name
        });
      }
    }

    if (conflicts.length > 0) {
      // Re-create the deleted slot overrides before throwing error so database remains consistent
      const oldStart = new Date(tournament.startDate);
      const oldEnd = new Date(tournament.endDate);
      const oldDates = [];
      for (let d = new Date(oldStart); d <= oldEnd; d.setDate(d.getDate() + 1)) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        oldDates.push(`${yyyy}-${mm}-${dd}`);
      }
      for (const dStr of oldDates) {
        for (const cId of tournament.courts) {
          for (const sStr of tournament.slots) {
            await TimeSlot.findOneAndUpdate(
              { time: sStr, court: cId, date: dStr },
              { type: 'disabled', byTournament: tournament._id },
              { upsert: true, new: true }
            );
          }
        }
      }

      const conflictDetails = conflicts.map(c => `${c.date} (Court: ${c.court}) slots: ${c.slots.join(', ')} by ${c.name}`).join('; ');
      return NextResponse.json({
        success: false,
        error: `Booking conflict: The following slots are already booked by users: ${conflictDetails}`
      }, { status: 400 });
    }

    // 4. Update the tournament details
    if (title !== undefined) tournament.title = title;
    if (description !== undefined) tournament.description = description;
    if (startDate !== undefined) tournament.startDate = startDate;
    if (endDate !== undefined) tournament.endDate = endDate;
    if (courts !== undefined) tournament.courts = courts;
    if (slots !== undefined) tournament.slots = slots;
    if (entryFee !== undefined) tournament.entryFee = Number(entryFee);
    if (image !== undefined) tournament.image = image;
    if (registrationEndDate !== undefined) tournament.registrationEndDate = registrationEndDate;
    if (status !== undefined) tournament.status = status;

    await tournament.save();

    // 5. Re-create new TimeSlot overrides
    for (const dateStr of dates) {
      for (const courtId of targetCourts) {
        for (const slotStr of targetSlots) {
          await TimeSlot.findOneAndUpdate(
            { time: slotStr, court: courtId, date: dateStr },
            { type: 'disabled', byTournament: tournament._id },
            { upsert: true, new: true }
          );
        }
      }
    }

    const tournamentsList = await Tournament.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: tournamentsList });
  } catch (error: any) {
    console.error('Error handling tournament PUT:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
