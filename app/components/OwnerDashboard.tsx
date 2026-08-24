"use client";

import { COURTS, HOURS_12H } from "@/lib/constants";

type SlotType = "standard" | "member" | "disabled";

interface ConfigSlot {
  time: string;
  type: SlotType;
  court: string;
  date: string;
}

interface Props {
  ownerViewMode: "configure" | "user";
  setOwnerViewMode: (m: "configure" | "user") => void;
  ownerConfigTab: "slots" | "pricing";
  setOwnerConfigTab: (t: "slots" | "pricing") => void;
  applyEveryday: boolean;
  setApplyEveryday: (v: boolean) => void;
  applyAllCourts: boolean;
  setApplyAllCourts: (v: boolean) => void;
  selectedDate: string;
  setSelectedDate: (d: string) => void;
  selectedCourt: string;
  setSelectedCourt: (c: string) => void;
  configureSlots: ConfigSlot[];
  courtPrices: Record<string, number>;
  customPriceInput: string;
  setCustomPriceInput: (v: string) => void;
  newSlotStart: string;
  setNewSlotStart: (v: string) => void;
  newSlotEnd: string;
  setNewSlotEnd: (v: string) => void;
  newSlotType: SlotType;
  setNewSlotType: (v: SlotType) => void;
  onAddOrUpdateSlot: (time: string, type: SlotType) => void;
  onDeleteSlot: (time: string) => void;
  onUpdatePrice: () => void;
  getCourtPrice: (courtId: string) => number;
}

export default function OwnerDashboard({
  ownerViewMode, setOwnerViewMode,
  ownerConfigTab, setOwnerConfigTab,
  applyEveryday, setApplyEveryday,
  applyAllCourts, setApplyAllCourts,
  selectedDate, setSelectedDate,
  selectedCourt, setSelectedCourt,
  configureSlots,
  courtPrices,
  customPriceInput, setCustomPriceInput,
  newSlotStart, setNewSlotStart,
  newSlotEnd, setNewSlotEnd,
  newSlotType, setNewSlotType,
  onAddOrUpdateSlot,
  onDeleteSlot,
  onUpdatePrice,
  getCourtPrice,
}: Props) {
  return (
    <div className="bg-slate-900/80 border-2 border-emerald-500/20 backdrop-blur-md rounded-2xl p-5 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-emerald-400"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-500/10 text-emerald-400 p-1.5 rounded-lg">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 3m0-3a2 2 0 110 3m-9 8h10M3 5h4M3 9h4m9-4h4m-4 4h4m-12 8h2m-2 4h10m12-4h-2m2 4h-10" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold text-white">Court Owner Dashboard</h2>
            <p className="text-[10px] text-slate-400">Configure court slots or view as user</p>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 self-start z-10">
          <button
            type="button"
            onClick={() => setOwnerViewMode("configure")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              ownerViewMode === "configure" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Configure Slots
          </button>
          <button
            type="button"
            onClick={() => setOwnerViewMode("user")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              ownerViewMode === "user" ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            User View Preview
          </button>
        </div>
      </div>

      {ownerViewMode === "configure" && (
        <div className="space-y-5">
          {/* Secondary Tab */}
          <div className="flex border-b border-white/5 pb-2.5 mb-2 gap-4">
            {(["slots", "pricing"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOwnerConfigTab(tab)}
                className={`pb-2 px-1 text-xs font-bold transition-all relative cursor-pointer ${
                  ownerConfigTab === tab ? "text-emerald-400" : "text-slate-400 hover:text-white"
                }`}
              >
                {tab === "slots" ? "Slots Schedule & Overrides" : "Hourly Court Pricing"}
                {ownerConfigTab === tab && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
                )}
              </button>
            ))}
          </div>

          {/* ── Slots Tab ── */}
          {ownerConfigTab === "slots" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Slots Rule</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Court Target */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Court Rule target</label>
                    <div className="flex gap-2">
                      {[{ label: "All Courts", value: true }, { label: "Specific Court", value: false }].map(({ label, value }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setApplyAllCourts(value)}
                          className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            applyAllCourts === value
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-white/5 text-slate-400 hover:border-white/10"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {!applyAllCourts && (
                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {COURTS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedCourt(c.id)}
                            className={`py-1 rounded text-[10px] border transition-all cursor-pointer ${
                              selectedCourt === c.id
                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                                : "bg-slate-950 border-white/5 text-slate-500"
                            }`}
                          >
                            {c.name.split(" ")[1]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Date Target */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Date Rule target</label>
                    <div className="flex gap-2">
                      {[{ label: "Everyday", value: true }, { label: "Specific Date", value: false }].map(({ label, value }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setApplyEveryday(value)}
                          className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            applyEveryday === value
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-white/5 text-slate-400 hover:border-white/10"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {!applyEveryday && (
                      <div className="mt-2">
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Add Slot Block */}
                <div className="border-t border-white/5 pt-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Start Time</label>
                    <select
                      value={newSlotStart}
                      onChange={(e) => setNewSlotStart(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {HOURS_12H.slice(0, -1).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">End Time</label>
                    <select
                      value={newSlotEnd}
                      onChange={(e) => setNewSlotEnd(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {HOURS_12H.slice(HOURS_12H.indexOf(newSlotStart as any) + 1).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Availability</label>
                    <div className="flex gap-1.5">
                      {(["standard", "member", "disabled"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setNewSlotType(t)}
                          className={`flex-1 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                            newSlotType === t
                              ? t === "standard"
                                ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                                : t === "member"
                                ? "bg-amber-500/20 border-amber-500 text-amber-400"
                                : "bg-rose-500/20 border-rose-500 text-rose-400"
                              : "bg-slate-950 border-white/5 text-slate-400 hover:border-white/10"
                          }`}
                        >
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAddOrUpdateSlot(`${newSlotStart} - ${newSlotEnd}`, newSlotType)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer"
                    >
                      Add/Update Rule
                    </button>
                  </div>
                </div>
              </div>

              {/* Configurations List */}
              <div className="space-y-2">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Active Schedule for Target {applyEveryday ? "(Everyday)" : `(${selectedDate})`} &amp;{" "}
                    {applyAllCourts ? "(All Courts)" : `(${COURTS.find((c) => c.id === selectedCourt)?.name})`}
                  </h3>
                  <span className="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                    {configureSlots.length} slots
                  </span>
                </div>
                {configureSlots.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 bg-slate-950/20 rounded-xl border border-white/5 border-dashed">
                    <p className="text-xs">No active slots found. Seed or check connections.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1 no-scrollbar animate-fade-in">
                    {configureSlots.map((s) => {
                      const targetDate = applyEveryday ? "everyday" : selectedDate;
                      const targetCourt = applyAllCourts ? "all" : selectedCourt;
                      const isOverride = (s as any).date === targetDate && (s as any).court === targetCourt;
                      const nextType: SlotType = s.type === "standard" ? "member" : s.type === "member" ? "disabled" : "standard";
                      return (
                        <div
                          key={s.time}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                            isOverride ? "bg-emerald-950/20 border-emerald-500/30" : "bg-slate-950/40 border-white/5"
                          }`}
                        >
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-white font-bold">{s.time}</span>
                              {isOverride && (
                                <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-bold uppercase tracking-wider">
                                  Override
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[9px] font-bold tracking-wide uppercase mt-0.5 ${
                                s.type === "member" ? "text-amber-400" : s.type === "disabled" ? "text-rose-400" : "text-emerald-400"
                              }`}
                            >
                              {s.type}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onAddOrUpdateSlot(s.time, nextType)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg transition-all cursor-pointer"
                              title={`Toggle to ${nextType}`}
                            >
                              Toggle
                            </button>
                            {isOverride ? (
                              <button
                                onClick={() => onDeleteSlot(s.time)}
                                className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-lg border border-rose-500/20 transition-all cursor-pointer"
                                title="Reset to global default"
                              >
                                Reset
                              </button>
                            ) : (
                              <button
                                disabled
                                className="px-2.5 py-1 bg-slate-950 text-slate-700 font-bold rounded-lg border border-white/5 cursor-not-allowed opacity-50"
                                title="Default rule (cannot reset)"
                              >
                                Default
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Pricing Tab ── */}
          {ownerConfigTab === "pricing" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Court Pricing</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Court Target */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Court Target</label>
                    <div className="flex gap-2">
                      {[{ label: "All Courts", value: true }, { label: "Specific Court", value: false }].map(({ label, value }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setApplyAllCourts(value)}
                          className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            applyAllCourts === value
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                              : "bg-slate-950 border-white/5 text-slate-400 hover:border-white/10"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {!applyAllCourts && (
                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {COURTS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedCourt(c.id)}
                            className={`py-1 rounded text-[10px] border transition-all cursor-pointer ${
                              selectedCourt === c.id
                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                                : "bg-slate-950 border-white/5 text-slate-500"
                            }`}
                          >
                            {c.name.split(" ")[1]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Price Input */}
                  <div className="flex flex-col justify-end">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      Price (₹) for {applyAllCourts ? "All Courts" : (COURTS.find((c) => c.id === selectedCourt)?.name || selectedCourt)}
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₹</span>
                        <input
                          type="number"
                          placeholder="e.g. 500"
                          value={customPriceInput}
                          onChange={(e) => setCustomPriceInput(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl pl-8 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={onUpdatePrice}
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2 px-5 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer"
                      >
                        Save Price
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Pricing Summary */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Active Pricing Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white block">All Courts (Base)</span>
                      <span className="text-[9px] text-slate-500 uppercase font-semibold">Fallback Standard Price</span>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold text-sm">
                      ₹{courtPrices["all"] !== undefined ? courtPrices["all"] : "Default (25)"}
                    </span>
                  </div>
                  {COURTS.map((c) => {
                    const isCustom = courtPrices[c.id] !== undefined;
                    return (
                      <div
                        key={c.id}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                          isCustom ? "bg-emerald-950/10 border-emerald-500/20" : "bg-slate-950/40 border-white/5"
                        }`}
                      >
                        <div>
                          <span className="font-bold text-white block">{c.name}</span>
                          <span className={`text-[9px] uppercase font-semibold ${isCustom ? "text-emerald-400" : "text-slate-500"}`}>
                            {isCustom ? "Custom Override Rate" : "Global Rate"}
                          </span>
                        </div>
                        <span className="font-mono text-emerald-400 font-bold text-sm">₹{getCourtPrice(c.id)}/hr</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
