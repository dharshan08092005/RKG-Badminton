import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Booking from '../../../models/Booking';

export async function GET() {
  try {
    await dbConnect();
    const bookings = await Booking.find({}).sort({ createdAt: -1 });
    
    // Map database structures back to match client's booking interface expectancies
    const formattedBookings = bookings.map(b => ({
      id: b.bookingId,
      name: b.name,
      email: b.email,
      phone: b.phone,
      date: b.date,
      court: b.court,
      slots: b.slots,
      totalPrice: b.totalPrice,
      createdAt: b.createdAt.toLocaleString(),
    }));
    
    return NextResponse.json({ success: true, data: formattedBookings });
  } catch (error: any) {
    console.error('Error fetching bookings from MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // Check if the body contains multiple booking items
    if (body.items && Array.isArray(body.items)) {
      const createdBookings = [];
      const timestamp = new Date();
      for (const item of body.items) {
        // Generate a unique booking ID for each court's booking
        const uniqueId = `BK-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newB = await Booking.create({
          bookingId: uniqueId,
          name: body.name,
          email: body.email,
          phone: body.phone,
          date: body.date,
          court: item.court,
          slots: item.slots,
          totalPrice: item.totalPrice,
          createdAt: timestamp
        });
        createdBookings.push({
          id: newB.bookingId,
          name: newB.name,
          email: newB.email,
          phone: newB.phone,
          date: newB.date,
          court: newB.court,
          slots: newB.slots,
          totalPrice: newB.totalPrice,
          createdAt: newB.createdAt.toLocaleString(),
        });
      }
      return NextResponse.json({ success: true, data: createdBookings[0], all: createdBookings }, { status: 201 });
    } else {
      // Legacy single booking support
      const newBooking = await Booking.create({
        bookingId: body.id || `BK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: body.name,
        email: body.email,
        phone: body.phone,
        date: body.date,
        court: body.court,
        slots: body.slots,
        totalPrice: body.totalPrice,
        createdAt: body.createdAt ? new Date(body.createdAt) : new Date(),
      });
      
      const formatted = {
        id: newBooking.bookingId,
        name: newBooking.name,
        email: newBooking.email,
        phone: newBooking.phone,
        date: newBooking.date,
        court: newBooking.court,
        slots: newBooking.slots,
        totalPrice: newBooking.totalPrice,
        createdAt: newBooking.createdAt.toLocaleString(),
      };
      
      return NextResponse.json({ success: true, data: formatted }, { status: 201 });
    }
  } catch (error: any) {
    console.error('Error saving booking to MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('id');
    
    if (!bookingId) {
      return NextResponse.json({ success: false, error: 'Booking ID is required' }, { status: 400 });
    }
    
    const deleted = await Booking.findOneAndDelete({ bookingId });
    
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: deleted.bookingId });
  } catch (error: any) {
    console.error('Error deleting booking from MongoDB:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
