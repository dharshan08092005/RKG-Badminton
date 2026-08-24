"use client";

import React, { useState } from "react";

interface Registration {
  name: string;
  email: string;
  phone: string;
  registeredAt?: string;
}

interface Tournament {
  _id: string;
  title: string;
  registrations: Registration[];
}

interface Props {
  tournament: Tournament;
  onClose: () => void;
}

export default function TournamentApplicants({ tournament, onClose }: Props) {
  const [search, setSearch] = useState("");

  const filteredApplicants = (tournament.registrations || []).filter(
    (reg) =>
      reg.name.toLowerCase().includes(search.toLowerCase()) ||
      reg.email.toLowerCase().includes(search.toLowerCase()) ||
      reg.phone.includes(search)
  );

  const handleCopyEmails = () => {
    const emails = tournament.registrations?.map((r) => r.email).join(", ");
    if (emails) {
      navigator.clipboard.writeText(emails);
      alert("Copied applicant email addresses to clipboard!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-emerald-500/30 w-full max-w-xl rounded-3xl p-6 sm:p-7 shadow-2xl relative space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-base font-extrabold text-white">Registered Applicants</h3>
            <p className="text-xs text-slate-400">{tournament.title}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-950 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Search & Copy */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search applicants by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={handleCopyEmails}
            className="bg-slate-950 border border-white/10 hover:border-emerald-500/50 text-slate-300 text-xs font-bold px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap"
            title="Copy all emails"
          >
            Copy Emails
          </button>
        </div>

        {/* List */}
        {filteredApplicants.length === 0 ? (
          <div className="text-center py-10 text-slate-500 bg-slate-950/40 rounded-2xl border border-white/5">
            <p className="text-xs">No registered applicants found.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar pr-1">
            {filteredApplicants.map((reg, idx) => (
              <div
                key={idx}
                className="bg-slate-950/80 p-3 rounded-2xl border border-white/5 flex items-center justify-between text-xs hover:border-white/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xs uppercase">
                    {reg.name?.charAt(0) || "P"}
                  </div>
                  <div>
                    <div className="font-bold text-white">{reg.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{reg.email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-emerald-300 font-semibold">{reg.phone}</span>
                  {reg.registeredAt && (
                    <div className="text-[9px] text-slate-500">
                      {new Date(reg.registeredAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs text-slate-400">
          <span>Total: {tournament.registrations?.length || 0} players</span>
          <button
            onClick={onClose}
            className="bg-slate-950 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl border border-white/10 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
