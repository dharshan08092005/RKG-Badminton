import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITimeSlot extends Document {
  time: string; // e.g. "08:00 AM - 09:00 AM"
  type: string; // "standard" | "member"
  court: string; // "court-a" | "court-b" | "court-c" | "all"
  date: string; // "YYYY-MM-DD" | "everyday"
  byTournament?: mongoose.Types.ObjectId | string;
}

const TimeSlotSchema: Schema = new Schema({
  time: { type: String, required: true },
  type: { type: String, required: true, enum: ['standard', 'member', 'disabled'], default: 'standard' },
  court: { type: String, required: true, default: 'all' },
  date: { type: String, required: true, default: 'everyday' },
  byTournament: { type: Schema.Types.ObjectId, ref: 'Tournament', default: null }
});

// Compound unique index for uniqueness across combinations
TimeSlotSchema.index({ time: 1, date: 1, court: 1 }, { unique: true });

if (mongoose.models.TimeSlot) {
  delete (mongoose.models as any).TimeSlot;
}

const TimeSlot: Model<ITimeSlot> = mongoose.model<ITimeSlot>('TimeSlot', TimeSlotSchema);

export default TimeSlot;
