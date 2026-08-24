import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITournamentRegistration {
  name: string;
  email: string;
  phone: string;
  registeredAt: Date;
}

export interface ITournament extends Document {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  courts: string[];
  slots: string[];
  entryFee: number;
  image?: string;
  registrationEndDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  registrations: ITournamentRegistration[];
  createdAt: Date;
}

const TournamentRegistrationSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  registeredAt: { type: Date, default: Date.now }
});

const TournamentSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  courts: { type: [String], required: true },
  slots: { type: [String], required: true },
  entryFee: { type: Number, required: true },
  image: { type: String, default: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop' },
  registrationEndDate: { type: String, required: true },
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming' },
  registrations: { type: [TournamentRegistrationSchema], default: [] },
  createdAt: { type: Date, default: Date.now }
});

if (mongoose.models && mongoose.models.Tournament) {
  delete mongoose.models.Tournament;
}

const Tournament: Model<ITournament> = mongoose.model<ITournament>('Tournament', TournamentSchema);

export default Tournament;
