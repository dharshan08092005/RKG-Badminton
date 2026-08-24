"use client";

import React, { useState } from "react";
import { COURTS } from "@/lib/constants";

interface Registration {
  name: string;
  email: string;
  phone: string;
  registeredAt?: string;
}

interface Tournament {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  courts: string[];
  slots: string[];
  entryFee: number;
  image: string;
  registrationEndDate: string;
  status: "upcoming" | "ongoing" | "completed";
  registrations: Registration[];
  createdAt: string;
}

interface Props {
  tournament: Tournament;
  isOwner: boolean;
  userEmail: string;
  onApply: (tournament: Tournament) => void;
  onViewPass: (tournament: Tournament) => void;
  onViewApplicants: (tournament: Tournament) => void;
  onEdit: (tournament: Tournament) => void;
}

export default function TournamentCard({
  tournament: t,
  isOwner,
  userEmail,
  onApply,
  onViewPass,
  onViewApplicants,
  onEdit,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const todayStr = new Date().toISOString().split("T")[0];

  const formatHumanDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const getDaysRemaining = (regEndDate: string) => {
    if (!regEndDate) return null;
    const end = new Date(regEndDate);
    const today = new Date(todayStr);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const courtObjects = (t.courts || []).map(
    (cid) => COURTS.find((c) => c.id === cid) || { id: cid, name: cid, type: "Standard" }
  );
  const isRegistered = t.registrations?.some((r) => r.email?.toLowerCase() === userEmail?.toLowerCase());
  const daysLeft = getDaysRemaining(t.registrationEndDate);
  const isRegOpen = t.status === "upcoming" && (!t.registrationEndDate || t.registrationEndDate >= todayStr);
  const isRegClosed = t.registrationEndDate && todayStr > t.registrationEndDate;

  return (
    <div className="group bg-slate-900/70 hover:bg-slate-900/90 border border-white/10 hover:border-emerald-500/40 rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/5 relative">
      {/* Banner */}
      <div className="h-44 w-full relative overflow-hidden bg-slate-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.image || "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop"}
          alt={t.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-black/40"></div>

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10">
          <span
            className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border backdrop-blur-md flex items-center gap-1.5 ${
              t.status === "completed"
                ? "bg-slate-950/80 text-slate-300 border-slate-700"
                : t.status === "ongoing"
                ? "bg-amber-950/80 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/20"
                : isRegOpen
                ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/20"
                : "bg-rose-950/80 text-rose-300 border-rose-500/50"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                t.status === "ongoing"
                  ? "bg-amber-400 animate-pulse"
                  : isRegOpen
                  ? "bg-emerald-400 animate-pulse"
                  : "bg-slate-400"
              }`}
            ></span>
            {t.status === "ongoing"
              ? "Match In Progress"
              : t.status === "completed"
              ? "Completed"
              : isRegOpen
              ? "Registration Open"
              : "Registration Closed"}
          </span>

          <div className="bg-slate-950/80 backdrop-blur-md border border-emerald-500/30 px-3 py-1 rounded-full text-emerald-300 font-extrabold text-xs shadow-md">
            ₹{t.entryFee} Entry
          </div>
        </div>

        {/* Bottom Banner Info */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between z-10 text-[11px]">
          {isRegOpen && daysLeft !== null && (
            <span className="bg-slate-950/70 backdrop-blur-md border border-white/10 text-amber-300 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {daysLeft === 0 ? "Last day to register!" : `${daysLeft} day${daysLeft > 1 ? "s" : ""} left`}
            </span>
          )}
          {isRegClosed && (
            <span className="bg-slate-950/70 backdrop-blur-md border border-red-500/20 text-red-300 px-2.5 py-0.5 rounded-full font-semibold">
              Reg closed on {formatHumanDate(t.registrationEndDate)}
            </span>
          )}

          <span className="bg-slate-950/70 backdrop-blur-md border border-white/10 text-white px-2.5 py-0.5 rounded-full font-medium ml-auto flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {t.registrations?.length || 0} Registered
          </span>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-emerald-300 transition-colors">
            {t.title}
          </h3>

          <div className="flex flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1 rounded-xl border border-white/5 text-slate-300 font-mono">
              <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{formatHumanDate(t.startDate)} - {formatHumanDate(t.endDate)}</span>
            </div>

            {courtObjects.map((court) => {
              const isSynthetic = court.type?.toLowerCase().includes("synthetic");
              return (
                <span
                  key={court.id}
                  className={`px-2 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${
                    isSynthetic
                      ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/30"
                      : "bg-amber-950/40 text-amber-300 border-amber-500/30"
                  }`}
                >
                  {court.name}
                </span>
              );
            })}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-2">
            {t.description}
          </p>

          {/* Expandable schedule */}
          <div>
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[11px] font-bold text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1 cursor-pointer py-1"
            >
              <span>{isExpanded ? "Hide Full Schedule" : `View Match Schedule (${t.slots?.length || 0} Slots)`}</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180 text-emerald-400" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <div className="mt-2.5 p-3.5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-3 animate-in fade-in duration-200 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                    Details &amp; Rules
                  </span>
                  <p className="text-xs text-slate-300 whitespace-pre-wrap">{t.description}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                    Reserved Match Slots ({t.slots?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1 no-scrollbar">
                    {t.slots?.map((slot) => (
                      <span key={slot} className="text-[9px] font-mono bg-slate-900 border border-white/10 text-emerald-300 px-2 py-0.5 rounded-md">
                        {slot}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Owner actions */}
          {isOwner && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onViewApplicants(t)}
                className="flex-1 sm:flex-initial text-[11px] font-bold text-slate-300 hover:text-white bg-slate-950 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span>Applicants ({t.registrations?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => onEdit(t)}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
            </div>
          )}

          {/* Player action */}
          <div className="flex items-center gap-2 ml-auto w-full sm:w-auto justify-end">
            {isRegistered ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Registered
                </span>
                <button
                  type="button"
                  onClick={() => onViewPass(t)}
                  className="text-xs font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-xl border border-white/10 transition-all cursor-pointer"
                >
                  View Pass
                </button>
              </div>
            ) : t.status === "completed" ? (
              <span className="text-xs font-bold text-slate-500 bg-slate-950 px-3 py-1.5 rounded-xl border border-white/5">
                Tournament Finished
              </span>
            ) : isRegClosed ? (
              <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl">
                Registration Closed
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onApply(t)}
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 text-slate-950 font-extrabold text-xs px-5 py-2 rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Register Now</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
