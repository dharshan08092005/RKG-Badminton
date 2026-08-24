import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBooking extends Document {
  bookingId: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  court: string;
  slots: string[];
  totalPrice: number;
  createdAt: Date;
}

const BookingSchema: Schema = new Schema({
  bookingId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  date: { type: String, required: true },
  court: { type: String, required: true },
  slots: { type: [String], required: true },
  totalPrice: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

export default Booking;
