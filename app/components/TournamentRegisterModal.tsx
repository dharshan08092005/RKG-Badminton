"use client";

import React from "react";

interface Tournament {
  _id: string;
  title: string;
  startDate: string;
  endDate: string;
  entryFee: number;
}

interface Props {
  tournament: Tournament;
  userEmail: string;
  onConfirm: (tournamentId: string) => void;
  onClose: () => void;
}

export default function TournamentRegisterModal({ tournament, userEmail, onConfirm, onClose }: Props) {
  const formatHumanDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-emerald-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl relative space-y-4 animate-in zoom-in-95 duration-200">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-2">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </div>
          <h3 className="text-base font-extrabold text-white">Confirm Tournament Registration</h3>
          <p className="text-xs text-slate-400">Review your event registration details below.</p>
        </div>

        {/* Event Summary Pill */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-white/5 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Tournament</span>
            <span className="font-bold text-white text-right max-w-[200px] truncate">
              {tournament.title}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Dates</span>
            <span className="font-mono text-slate-200">
              {formatHumanDate(tournament.startDate)} - {formatHumanDate(tournament.endDate)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Entry Fee</span>
            <span className="font-extrabold text-emerald-400">₹{tournament.entryFee}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Player Contact</span>
            <span className="font-mono text-white">{userEmail || "From Contact Info"}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onConfirm(tournament._id)}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 text-slate-950 font-extrabold text-xs py-3 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            Confirm &amp; Register
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-2xl bg-slate-950 text-slate-400 hover:text-white font-bold text-xs border border-white/10 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
