"use client";

import React, { useState, useMemo } from "react";
import { COURTS } from "@/lib/constants";
import TournamentCard from "./TournamentCard";
import TournamentForm from "./TournamentForm";
import TournamentPass from "./TournamentPass";
import TournamentApplicants from "./TournamentApplicants";
import TournamentRegisterModal from "./TournamentRegisterModal";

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
  tournaments: Tournament[];
  isOwner: boolean;
  userEmail: string;
  // Form state
  editingTournament: Tournament | null;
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
  onApply: (id: string) => void;
  onCancelEdit: () => void;
  onStartEdit: (t: Tournament) => void;
}

export default function TournamentsTab({
  tournaments,
  isOwner,
  userEmail,
  editingTournament,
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
  onApply,
  onCancelEdit,
  onStartEdit,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "ongoing" | "completed" | "my">("all");
  const [isCreatingInline, setIsCreatingInline] = useState(false);
  const [selectedTournamentForPass, setSelectedTournamentForPass] = useState<Tournament | null>(null);
  const [selectedTournamentForApplicants, setSelectedTournamentForApplicants] = useState<Tournament | null>(null);
  const [registeringTournament, setRegisteringTournament] = useState<Tournament | null>(null);

  const todayStr = new Date().toISOString().split("T")[0];

  // KPI Metrics
  const totalTournaments = tournaments.length;
  const activeTournaments = tournaments.filter(
    (t) => t.status === "upcoming" && (!t.registrationEndDate || t.registrationEndDate >= todayStr)
  ).length;
  const totalRegistrations = tournaments.reduce((acc, t) => acc + (t.registrations?.length || 0), 0);
  const myRegistrationsCount = tournaments.filter((t) =>
    t.registrations?.some((r) => r.email?.toLowerCase() === userEmail?.toLowerCase())
  ).length;

  // Filtered List
  const filteredTournaments = useMemo(() => {
    return tournaments.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.courts?.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (statusFilter === "all") return true;
      if (statusFilter === "open") {
        return t.status === "upcoming" && (!t.registrationEndDate || t.registrationEndDate >= todayStr);
      }
      if (statusFilter === "ongoing") return t.status === "ongoing";
      if (statusFilter === "completed") return t.status === "completed";
      if (statusFilter === "my") {
        return t.registrations?.some((r) => r.email?.toLowerCase() === userEmail?.toLowerCase());
      }
      return true;
    });
  }, [tournaments, searchQuery, statusFilter, userEmail, todayStr]);

  const showForm = isOwner && (isCreatingInline || editingTournament !== null);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* ── 1. Hero Header & Quick Stats Bar ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-emerald-950/40 border border-emerald-500/20 p-6 sm:p-8 shadow-2xl backdrop-blur-md">

        {/* KPI Stats Row */}
        <div className="grid grid-cols-3 sm:grid-cols-3 gap-3 mb-6 pb-6 border-b border-white/10">
          <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Events</div>
            <div className="text-center text-lg sm:text-xl font-extrabold text-white mt-0.5">{totalTournaments}</div>
          </div>
          <div className="col-span-2 bg-slate-950/40 border border-emerald-500/20 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Open Registration's Available</div>
            <div className="text-center text-lg sm:text-xl font-extrabold text-emerald-300 mt-0.5">{activeTournaments}</div>
          </div>
        </div>

        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          {/* Owner Action or Player Callout */}
          {isOwner ? (
            <button
              onClick={() => {
                if (showForm) {
                  onCancelEdit();
                  setIsCreatingInline(false);
                } else {
                  onCancelEdit();
                  setIsCreatingInline(true);
                }
              }}
              className="inline-flex items-center gap-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={showForm ? "M6 18L18 6M6 6l12 12" : "M12 4v16m8-8H4"} />
              </svg>
              {showForm ? "Close Form" : "Create New Tournament"}
            </button>
          ) : (
            userEmail && (
              <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4 flex items-center gap-3 self-stretch md:self-auto">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-extrabold text-base">
                  {myRegistrationsCount}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Your Registered Events</div>
                  <div className="text-[10px] text-slate-400">
                    {myRegistrationsCount > 0 ? "You have active tournament entries" : "No registrations yet"}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── 2. Inline Tournament Creator / Editor Component ── */}
      {showForm && (
        <TournamentForm
          isEditing={editingTournament !== null}
          tournTitle={tournTitle}
          setTournTitle={setTournTitle}
          tournDesc={tournDesc}
          setTournDesc={setTournDesc}
          tournStartDate={tournStartDate}
          setTournStartDate={setTournStartDate}
          tournEndDate={tournEndDate}
          setTournEndDate={setTournEndDate}
          tournCourts={tournCourts}
          setTournCourts={setTournCourts}
          tournSlots={tournSlots}
          setTournSlots={setTournSlots}
          tournFee={tournFee}
          setTournFee={setTournFee}
          tournImage={tournImage}
          setTournImage={setTournImage}
          tournRegEndDate={tournRegEndDate}
          setTournRegEndDate={setTournRegEndDate}
          tournStatus={tournStatus}
          setTournStatus={setTournStatus}
          onPublish={(e) => {
            onPublish(e);
            setIsCreatingInline(false);
          }}
          onCancel={() => {
            onCancelEdit();
            setIsCreatingInline(false);
          }}
        />
      )}

      {/* ── 3. Search, Status Filter & Controls ── */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-slate-900/60 backdrop-blur-md p-3.5 rounded-2xl border border-white/5 shadow-md">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tournaments by name, description, or court..."
            className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {[
            { id: "all", label: "All", count: totalTournaments },
            { id: "open", label: "Open Reg", count: activeTournaments },
            { id: "ongoing", label: "Ongoing", count: tournaments.filter((t) => t.status === "ongoing").length },
            { id: "completed", label: "Completed", count: tournaments.filter((t) => t.status === "completed").length },
            ...(userEmail
              ? [{ id: "my", label: "My Events", count: myRegistrationsCount }]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                  : "bg-slate-950/70 border border-white/5 text-slate-400 hover:text-white hover:border-white/10"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  statusFilter === tab.id ? "bg-slate-950/30 text-slate-950 font-extrabold" : "bg-white/5 text-slate-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── 4. Tournaments Grid ── */}
      {filteredTournaments.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-white/5 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-slate-950 border border-white/10 flex items-center justify-center text-slate-600">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="text-white font-bold text-base">No Tournaments Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || statusFilter !== "all"
                ? "No tournaments matched your current search or filter criteria. Try resetting filters."
                : "No tournaments are currently published. Check back soon for upcoming events!"}
            </p>
          </div>
          {(searchQuery || statusFilter !== "all") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTournaments.map((tournament) => (
            <TournamentCard
              key={tournament._id}
              tournament={tournament}
              isOwner={isOwner}
              userEmail={userEmail}
              onApply={(t) => setRegisteringTournament(t)}
              onViewPass={(t) => setSelectedTournamentForPass(t)}
              onViewApplicants={(t) => setSelectedTournamentForApplicants(t)}
              onEdit={(t) => {
                onStartEdit(t);
                setIsCreatingInline(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ))}
        </div>
      )}

      {/* ── 5. Auxiliary Overlays (Pass, Applicants, Register) ── */}
      {selectedTournamentForPass && (
        <TournamentPass
          tournament={selectedTournamentForPass}
          userEmail={userEmail}
          onClose={() => setSelectedTournamentForPass(null)}
        />
      )}

      {selectedTournamentForApplicants && (
        <TournamentApplicants
          tournament={selectedTournamentForApplicants}
          onClose={() => setSelectedTournamentForApplicants(null)}
        />
      )}

      {registeringTournament && (
        <TournamentRegisterModal
          tournament={registeringTournament}
          userEmail={userEmail}
          onConfirm={(tournamentId) => {
            onApply(tournamentId);
            setRegisteringTournament(null);
          }}
          onClose={() => setRegisteringTournament(null)}
        />
      )}
    </div>
  );
}
