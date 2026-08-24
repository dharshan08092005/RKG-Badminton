"use client";

import React from "react";
import { COURTS } from "@/lib/constants";

interface Props {
  selectedSlots: string[];
  selectedDate: string;
  formData: { name: string; email: string; phone: string };
  isLoggedIn: boolean;
  cartEditMode: boolean;
  setCartEditMode: (v: boolean) => void;
  onRemoveSlot: (compositeKey: string) => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  getCourtPrice: (courtId: string) => number;
  onSignIn: () => void;
}

export default function BookingCart({
  selectedSlots,
  selectedDate,
  formData,
  isLoggedIn,
  cartEditMode,
  setCartEditMode,
  onRemoveSlot,
  onInputChange,
  onSubmit,
  getCourtPrice,
  onSignIn,
}: Props) {
  const slotsByCourt: Record<string, string[]> = {};
  selectedSlots.forEach((item) => {
    const [cId, slotStr] = item.split("|");
    if (!slotsByCourt[cId]) slotsByCourt[cId] = [];
    slotsByCourt[cId].push(slotStr);
  });

  const total = selectedSlots.reduce((acc, item) => {
    const [cId] = item.split("|");
    return acc + getCourtPrice(cId);
  }, 0);

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
          <h2 className="text-base font-bold text-white">Booking Details</h2>
        </div>
        {selectedSlots.length > 0 && (
          <button
            type="button"
            onClick={() => setCartEditMode(!cartEditMode)}
            className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              cartEditMode
                ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                : "text-slate-400 border-white/10 bg-white/5 hover:text-white"
            }`}
          >
            {cartEditMode ? "✓ Done" : "✎ Edit"}
          </button>
        )}
      </div>

      {selectedSlots.length === 0 ? (
        <div className="text-center py-8 text-slate-500 flex flex-col items-center justify-center gap-3">
          <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">Select slots &amp; date to begin booking</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary Info */}
          <div className="bg-slate-950/50 p-4 rounded-xl space-y-3 border border-white/5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Date</span>
              <span className="font-mono text-white font-semibold">{selectedDate}</span>
            </div>
            <div className="h-px bg-white/5 my-1"></div>
            <div className="space-y-2">
              <span className="text-slate-400 block mb-1">Selected Courts &amp; Slots</span>
              {Object.keys(slotsByCourt).map((cId) => {
                const courtName = COURTS.find((c) => c.id === cId)?.name || cId;
                const courtPrice = getCourtPrice(cId);
                return (
                  <div key={cId} className="bg-slate-900/60 p-2.5 rounded-lg border border-white/5 space-y-1.5">
                    <div className="flex justify-between font-bold text-white text-[10px]">
                      <span>{courtName}</span>
                      <span className="text-emerald-400">₹{courtPrice}/hr</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {slotsByCourt[cId].map((slot) => (
                        <span
                          key={slot}
                          className={`inline-flex items-center gap-0.5 text-[9px] font-mono bg-slate-950 px-1.5 py-0.5 rounded text-emerald-400 border ${
                            cartEditMode ? "border-red-500/30 pr-0.5" : "border-emerald-500/10"
                          }`}
                        >
                          {slot}
                          {cartEditMode && (
                            <button
                              type="button"
                              onClick={() => onRemoveSlot(`${cId}|${slot}`)}
                              className="ml-0.5 text-red-400 hover:text-red-300 leading-none font-bold text-[10px] cursor-pointer"
                              title="Remove slot"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="h-px bg-white/5 my-2"></div>
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-white">Total Amount</span>
              <span className="font-extrabold text-emerald-400">₹{total}</span>
            </div>
          </div>

          {/* Booking Form */}
          {isLoggedIn ? (
            <form onSubmit={onSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Your Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={onInputChange}
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="johndoe@example.com"
                  value={formData.email}
                  onChange={onInputChange}
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={onInputChange}
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 py-3 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
              >
                Confirm Booking
              </button>
            </form>
          ) : (
            <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 text-center flex flex-col items-center justify-center gap-3">
              <div className="bg-emerald-500/10 p-3 rounded-full border border-emerald-500/20 text-emerald-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Authentication Required</h4>
                <p className="text-[11px] text-slate-400 mt-1">Please sign in to proceed with booking your court slots.</p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
              >
                Sign In to Book
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
