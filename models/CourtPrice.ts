import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourtPrice extends Document {
  courtId: string; // 'court-a', 'court-b', 'court-c', or 'all'
  price: number;
}

const CourtPriceSchema: Schema = new Schema({
  courtId: { type: String, required: true, unique: true },
  price: { type: Number, required: true }
});

if (mongoose.models.CourtPrice) {
  delete (mongoose.models as any).CourtPrice;
}

const CourtPrice: Model<ICourtPrice> = mongoose.model<ICourtPrice>('CourtPrice', CourtPriceSchema);

export default CourtPrice;
