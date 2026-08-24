"use client";

import { COURTS, Booking } from "@/lib/constants";

interface Props {
  bookings: Booking[];
  onCancel: (id: string) => void;
  onGoBook: () => void;
}

export default function MyBookingsTab({ bookings, onCancel, onGoBook }: Props) {
  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl min-h-[400px] flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
          <h2 className="text-lg font-bold text-white">Your Booked Slots</h2>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-20 text-slate-500 flex flex-col items-center justify-center gap-4">
            <div className="bg-slate-950 p-4 rounded-full border border-white/5">
              <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-bold text-base mb-1">No Bookings Found</h3>
              <p className="text-xs max-w-xs mx-auto">You haven&apos;t booked any courts yet. Pick a time slot and get ready to play!</p>
            </div>
            <button
              onClick={onGoBook}
              className="mt-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-5 py-2 rounded-xl text-xs font-bold border border-emerald-500/20 transition-all cursor-pointer"
            >
              Find a Court Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((booking) => {
              const courtObj = COURTS.find((c) => c.id === booking.court) || COURTS[0];
              return (
                <div key={booking.id} className="bg-slate-950/60 rounded-xl p-5 border border-white/5 relative overflow-hidden flex flex-col justify-between">
                  {/* Court Type Indicator Line */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"></div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white">{courtObj.name}</h4>
                        <p className="text-[10px] text-slate-400">{courtObj.type}</p>
                      </div>
                      <span className="text-[10px] font-mono font-extrabold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10">
                        {booking.id}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs border-y border-white/5 py-3">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Date</span>
                        <span className="font-bold text-slate-200">{booking.date}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5">Total Amount</span>
                        <span className="font-extrabold text-emerald-400">₹{booking.totalPrice}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-slate-500 block mb-1">Time Slots</span>
                      <div className="flex flex-wrap gap-1">
                        {booking.slots.map((s) => (
                          <span key={s} className="text-[10px] font-mono bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-white">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-5 pt-3 border-t border-white/5">
                    <span className="text-[10px] text-slate-500">Booked {booking.createdAt}</span>
                    <button
                      onClick={() => onCancel(booking.id)}
                      className="text-xs text-rose-400 hover:text-rose-300 font-bold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
