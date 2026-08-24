// Shared types and constants used across the app

export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  court: string;
  slots: string[];
  totalPrice: number;
  createdAt: string;
}

export const COURTS = [
  { id: "court-a", name: "Court Alpha", type: "Premium Synthetic", price: 25 },
  { id: "court-b", name: "Court Beta",  type: "Premium Synthetic", price: 25 },
  { id: "court-c", name: "Court Gamma", type: "Wooden Classic",    price: 20 },
] as const;

export const TIME_SLOTS = [
  "05:00 AM - 06:00 AM",
  "06:00 AM - 07:00 AM",
  "07:00 AM - 08:00 AM",
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "07:00 PM - 08:00 PM",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM",
] as const;

export const HOURS_12H = [
  "05:00 AM", "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
  "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
  "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM", "10:00 PM",
  "11:00 PM",
] as const;
