"use client";

import { COURTS, Booking } from "@/lib/constants";

interface Props {
  booking: Booking;
  onClose: () => void;
}

export default function SuccessModal({ booking, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top graphic bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 to-green-500"></div>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Booking Confirmed!</h3>
            <p className="text-xs text-slate-400 mt-1">Get ready to hit the courts. Details sent to your email.</p>
          </div>

          <div className="bg-slate-950 border border-white/5 w-full rounded-xl p-4 text-left text-xs space-y-2.5 font-sans">
            <div className="flex justify-between">
              <span className="text-slate-500">Booking ID</span>
              <span className="font-mono font-bold text-white">{booking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Court</span>
              <span className="font-bold text-white">
                {(COURTS.find((c) => c.id === booking.court) || COURTS[0]).name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date</span>
              <span className="font-bold text-white">{booking.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Player</span>
              <span className="font-bold text-white">{booking.name}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-slate-500">Slots</span>
              <span className="font-bold text-white text-right font-mono max-w-[200px] overflow-hidden whitespace-nowrap overflow-ellipsis">
                {booking.slots.join(", ")}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
          >
            View My Bookings
          </button>
        </div>
      </div>
    </div>
  );
}
