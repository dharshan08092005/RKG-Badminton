"use client";

import React from "react";
import { COURTS } from "@/lib/constants";

interface Tournament {
  _id: string;
  title: string;
  startDate: string;
  endDate: string;
  courts: string[];
  slots: string[];
  entryFee: number;
}

interface Props {
  tournament: Tournament;
  userEmail: string;
  onClose: () => void;
}

export default function TournamentPass({ tournament, userEmail, onClose }: Props) {
  const formatHumanDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const courtNames = tournament.courts
    ?.map((cid) => COURTS.find((c) => c.id === cid)?.name.split(" ")[1] || cid)
    .join(", ");

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-emerald-500/30 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative space-y-4 animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* Top bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500"></div>

        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Official Player Pass
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="text-center space-y-1 pt-1">
          <h3 className="text-base font-extrabold text-white">{tournament.title}</h3>
          <p className="text-[11px] text-slate-400">Smash Spot Badminton Tournament</p>
        </div>

        {/* Pass Info Box */}
        <div className="bg-slate-950 border border-white/10 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Player</span>
            <span className="font-bold text-white font-mono">{userEmail}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Dates</span>
            <span className="font-mono text-slate-200">
              {formatHumanDate(tournament.startDate)} - {formatHumanDate(tournament.endDate)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Courts</span>
            <span className="font-bold text-emerald-400">{courtNames}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Entry Status</span>
            <span className="text-emerald-400 font-bold">Confirmed / Active</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl border border-white/10 cursor-pointer transition-colors"
        >
          Close Pass
        </button>
      </div>
    </div>
  );
}
