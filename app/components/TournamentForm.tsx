"use client";

import React from "react";
import { COURTS, HOURS_12H } from "@/lib/constants";

interface Props {
  isEditing: boolean;
  tournTitle: string;
  setTournTitle: (v: string) => void;
  tournDesc: string;
  setTournDesc: (v: string) => void;
  tournStartDate: string;
  setTournStartDate: (v: string) => void;
  tournEndDate: string;
  setTournEndDate: (v: string) => void;
  tournCourts: string[];
  setTournCourts: (v: string[]) => void;
  tournSlots: string[];
  setTournSlots: (v: string[]) => void;
  tournFee: string;
  setTournFee: (v: string) => void;
  tournImage: string;
  setTournImage: (v: string) => void;
  tournRegEndDate: string;
  setTournRegEndDate: (v: string) => void;
  tournStatus: "upcoming" | "ongoing" | "completed";
  setTournStatus: (v: "upcoming" | "ongoing" | "completed") => void;
  onPublish: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export default function TournamentForm({
  isEditing,
  tournTitle,
  setTournTitle,
  tournDesc,
  setTournDesc,
  tournStartDate,
  setTournStartDate,
  tournEndDate,
  setTournEndDate,
  tournCourts,
  setTournCourts,
  tournSlots,
  setTournSlots,
  tournFee,
  setTournFee,
  tournImage,
  setTournImage,
  tournRegEndDate,
  setTournRegEndDate,
  tournStatus,
  setTournStatus,
  onPublish,
  onCancel,
}: Props) {
  const IMAGE_PRESETS = [
    { name: "Championship", url: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop" },
    { name: "Trophy Cup",   url: "https://images.unsplash.com/photo-1578269174936-2709b5a8c0e6?q=80&w=600&auto=format&fit=crop" },
    { name: "Pro Match",    url: "https://images.unsplash.com/photo-1521537634581-0dced2fee2ef?q=80&w=600&auto=format&fit=crop" },
    { name: "Arena Lights", url: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600&auto=format&fit=crop" },
  ];

  const handleSelectAllMorningSlots = () => {
    const morningSlots = [
      "05:00 AM - 06:00 AM",
      "06:00 AM - 07:00 AM",
      "07:00 AM - 08:00 AM",
      "08:00 AM - 09:00 AM",
      "09:00 AM - 10:00 AM",
      "10:00 AM - 11:00 AM",
      "11:00 AM - 12:00 PM",
    ];
    setTournSlots(Array.from(new Set([...tournSlots, ...morningSlots])));
  };

  const handleSelectAllEveningSlots = () => {
    const eveningSlots = [
      "04:00 PM - 05:00 PM",
      "05:00 PM - 06:00 PM",
      "06:00 PM - 07:00 PM",
      "07:00 PM - 08:00 PM",
      "08:00 PM - 09:00 PM",
      "09:00 PM - 10:00 PM",
    ];
    setTournSlots(Array.from(new Set([...tournSlots, ...eveningSlots])));
  };

  return (
    <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-md space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              {isEditing ? "Edit Tournament Details" : "Create New Championship Event"}
            </h3>
            <p className="text-xs text-slate-400">
              Configure tournament dates, dedicated courts, entry fee, and rules.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-slate-400 hover:text-white bg-slate-950 px-3 py-1.5 rounded-xl border border-white/10 cursor-pointer transition-colors"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={onPublish} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
            Tournament Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Summer Smash Spot Badminton Open 2026"
            value={tournTitle}
            onChange={(e) => setTournTitle(e.target.value)}
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
            Description, Categories &amp; Rules
          </label>
          <textarea
            required
            placeholder="Provide categories (Singles, Doubles, Mixed), prize pool, scoring format, and player eligibility..."
            value={tournDesc}
            onChange={(e) => setTournDesc(e.target.value)}
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 h-24 resize-none leading-relaxed transition-colors"
          />
        </div>

        {/* Banner Image Presets */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
            Banner Image
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
            {IMAGE_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setTournImage(preset.url)}
                className={`h-16 rounded-xl border transition-all overflow-hidden relative cursor-pointer group ${
                  tournImage === preset.url
                    ? "border-emerald-400 ring-2 ring-emerald-500/30"
                    : "border-white/10 opacity-60 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                <span className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[9px] font-bold text-center py-0.5 text-white">
                  {preset.name}
                </span>
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Or enter custom image URL..."
            value={tournImage}
            onChange={(e) => setTournImage(e.target.value)}
            className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1 font-bold">
              Start Date
            </label>
            <input
              type="date"
              required
              value={tournStartDate}
              onChange={(e) => setTournStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1 font-bold">
              End Date
            </label>
            <input
              type="date"
              required
              value={tournEndDate}
              onChange={(e) => setTournEndDate(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Courts */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1.5 font-bold">
            Dedicated Courts (Select Multiple)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {COURTS.map((c) => {
              const isSel = tournCourts.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setTournCourts(isSel ? tournCourts.filter((x) => x !== c.id) : [...tournCourts, c.id])
                  }
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSel
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10"
                      : "bg-slate-950 border-white/10 text-slate-400 hover:border-white/20"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Slots */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] uppercase tracking-wider text-slate-300 font-bold">
              Reserved Match Slots ({tournSlots.length} Selected)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAllMorningSlots}
                className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
              >
                + Morning
              </button>
              <button
                type="button"
                onClick={handleSelectAllEveningSlots}
                className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
              >
                + Evening
              </button>
              <button
                type="button"
                onClick={() => setTournSlots([])}
                className="text-[10px] text-rose-400 hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto p-2 rounded-2xl bg-slate-950 border border-white/10 no-scrollbar">
            {HOURS_12H.slice(0, -1).map((startHour, idx) => {
              const endHour = HOURS_12H[idx + 1];
              const slotStr = `${startHour} - ${endHour}`;
              const isSel = tournSlots.includes(slotStr);
              return (
                <button
                  key={slotStr}
                  type="button"
                  onClick={() =>
                    setTournSlots(isSel ? tournSlots.filter((x) => x !== slotStr) : [...tournSlots, slotStr])
                  }
                  className={`py-1.5 px-2 rounded-lg text-[10px] border font-mono transition-all cursor-pointer ${
                    isSel
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold"
                      : "bg-slate-900 border-white/5 text-slate-400 hover:border-white/10"
                  }`}
                >
                  {startHour.split(" ")[0]} - {endHour}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fee, Deadline, Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1 font-bold">
              Entry Fee (₹)
            </label>
            <input
              type="number"
              required
              placeholder="e.g. 200"
              value={tournFee}
              onChange={(e) => setTournFee(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1 font-bold">
              Registration Deadline
            </label>
            <input
              type="date"
              required
              value={tournRegEndDate}
              onChange={(e) => setTournRegEndDate(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-300 mb-1 font-bold">
              Status
            </label>
            <select
              value={tournStatus}
              onChange={(e) => setTournStatus(e.target.value as any)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center gap-3 pt-3 border-t border-white/10">
          <button
            type="submit"
            className={`flex-1 py-3 rounded-2xl font-extrabold text-xs tracking-wider transition-all cursor-pointer shadow-lg ${
              isEditing
                ? "bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/10"
                : "bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-emerald-500/20"
            }`}
          >
            {isEditing ? "Update Tournament" : "Publish Tournament"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer border border-white/10 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
