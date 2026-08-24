"use client";

import React from "react";
import { COURTS } from "@/lib/constants";

interface Props {
  selectedSlots: string[];
  selectedDate: string;
  formData: { name: string; email: string; phone: string };
  isLoggedIn: boolean;
  getCourtPrice: (courtId: string) => number;
  onRemoveSlot: (compositeKey: string) => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  onSignIn: () => void;
}

export default function MobileCheckoutSheet({
  selectedSlots,
  selectedDate,
  formData,
  isLoggedIn,
  getCourtPrice,
  onRemoveSlot,
  onInputChange,
  onSubmit,
  onClose,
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
    <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-200">
      <div className="w-full bg-slate-900 border-t border-white/10 rounded-t-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl animate-in slide-in-from-bottom-full duration-300 relative">
        <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-2"></div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
            <h2 className="text-base font-bold text-white">Review &amp; Confirm</h2>
          </div>
          <div className="flex items-center gap-2">
            {/* Add More — collapses sheet */}
            <button
              type="button"
              onClick={onClose}
              className="text-[10px] font-bold text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 rounded-lg cursor-pointer hover:bg-emerald-500/20 transition-all flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add More
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 bg-white/5 rounded-full"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Slot Summary */}
        <div className="bg-slate-950/50 p-4 rounded-xl space-y-2.5 border border-white/5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Date</span>
            <span className="font-mono text-white font-semibold">{selectedDate}</span>
          </div>
          <div className="h-px bg-white/5 my-1"></div>
          <div className="space-y-2">
            <span className="text-slate-400 block mb-0.5">Selected Courts &amp; Slots</span>
            {Object.keys(slotsByCourt).map((cId) => {
              const courtName = COURTS.find((c) => c.id === cId)?.name || cId;
              const courtPrice = getCourtPrice(cId);
              return (
                <div key={cId} className="bg-slate-900/60 p-2 rounded-lg border border-white/5 space-y-1.5">
                  <div className="flex justify-between font-bold text-white text-[9px]">
                    <span>{courtName}</span>
                    <span className="text-emerald-400">₹{courtPrice}/hr</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {slotsByCourt[cId].map((slot) => (
                      <span
                        key={slot}
                        className="inline-flex items-center gap-1 text-[8px] font-mono bg-slate-950 pl-1.5 pr-0.5 py-0.5 rounded text-emerald-400 border border-emerald-500/10"
                      >
                        {slot.split(" - ")[0]}
                        <button
                          type="button"
                          onClick={() => onRemoveSlot(`${cId}|${slot}`)}
                          className="text-red-400 hover:text-red-300 font-bold text-[10px] leading-none cursor-pointer"
                          title="Remove"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="h-px bg-white/5 my-1.5"></div>
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-white">Total Amount</span>
            <span className="font-extrabold text-emerald-400">₹{total}</span>
          </div>
        </div>

        {/* Form or Sign-In Prompt */}
        {isLoggedIn ? (
          <form
            onSubmit={(e) => {
              onSubmit(e);
              onClose();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Your Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="John Doe"
                value={formData.name}
                onChange={onInputChange}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Email Address</label>
              <input
                type="email"
                name="email"
                required
                placeholder="johndoe@example.com"
                value={formData.email}
                onChange={onInputChange}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Phone Number</label>
              <input
                type="tel"
                name="phone"
                required
                placeholder="+91 XXXXX XXXXX"
                value={formData.phone}
                onChange={onInputChange}
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-3 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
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
    </div>
  );
}
