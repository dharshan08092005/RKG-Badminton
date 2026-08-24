"use client";

import { COURTS } from "@/lib/constants";

interface Props {
  selectedSlots: string[];
  getCourtPrice: (courtId: string) => number;
  onBookNow: () => void;
}

export default function MobileStickyBar({ selectedSlots, getCourtPrice, onBookNow }: Props) {
  const total = selectedSlots.reduce((acc, item) => {
    const [cId] = item.split("|");
    return acc + getCourtPrice(cId);
  }, 0);

  const courtNames = Array.from(new Set(selectedSlots.map((item) => item.split("|")[0])))
    .map((cid) => COURTS.find((c) => c.id === cid)?.name.split(" ")[1] || cid)
    .join(", ");

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-white/10 px-4 py-3.5 shadow-2xl flex items-center justify-between animate-in slide-in-from-bottom duration-300">
      <div>
        <div className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">
          {courtNames}
        </div>
        <div className="text-sm font-extrabold text-white mt-0.5">
          {selectedSlots.length} Slot{selectedSlots.length > 1 ? "s" : ""} Selected
        </div>
        <div className="text-xs font-bold text-emerald-400 mt-0.5">
          Total: ₹{total}
        </div>
      </div>
      <button
        onClick={onBookNow}
        className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
      >
        Book Now
      </button>
    </div>
  );
}
