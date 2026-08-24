"use client";

import { COURTS } from "@/lib/constants";

interface Props {
  selectedCourt: string;
  setSelectedCourt: (id: string) => void;
  getCourtPrice: (courtId: string) => number;
}

export default function CourtSelector({ selectedCourt, setSelectedCourt, getCourtPrice }: Props) {
  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
        <h2 className="text-base font-bold text-white">Select Court</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {COURTS.map((court) => {
          const isSelected = selectedCourt === court.id;
          const isSynthetic = court.type.toLowerCase().includes("synthetic");
          const bgImage = isSynthetic ? "/synthetic_court.jpg" : "/wooden_court.jpg";

          const borderStyle = isSelected
            ? isSynthetic
              ? "border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-950/20"
              : "border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)] bg-amber-950/20"
            : isSynthetic
            ? "border-emerald-500/20 hover:border-emerald-500/50 bg-slate-900/40"
            : "border-amber-500/20 hover:border-amber-500/50 bg-slate-900/40";

          return (
            <button
              key={court.id}
              onClick={() => setSelectedCourt(court.id)}
              className={`relative overflow-hidden flex flex-col items-start p-4 rounded-xl text-left transition-all duration-300 border cursor-pointer group ${borderStyle}`}
            >
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out scale-100 group-hover:scale-110 pointer-events-none"
                style={{ backgroundImage: `url(${bgImage})` }}
              />

              {/* Dark Overlay */}
              <div
                className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
                  isSelected ? "bg-slate-950/70" : "bg-slate-950/85 group-hover:bg-slate-950/75"
                }`}
              />

              {/* Selection Check */}
              {isSelected && (
                <div
                  className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center rounded-bl-lg pointer-events-none z-20 ${
                    isSynthetic ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              {/* Content */}
              <div className="relative z-10 flex flex-col items-start w-full">
                <span className="font-extrabold text-sm tracking-tight text-white group-hover:text-white transition-colors duration-200">
                  {court.name}
                </span>
                <span
                  className={`text-[10px] mt-1 font-medium tracking-wide uppercase transition-colors duration-200 ${
                    isSynthetic ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  {court.type}
                </span>
                <span
                  className={`text-xs mt-3 font-extrabold transition-colors duration-200 ${
                    isSynthetic ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  ₹{getCourtPrice(court.id)}/hr
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
