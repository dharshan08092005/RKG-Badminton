"use client";

interface TimeSlot {
  time: string;
  type: "standard" | "member" | "disabled";
}

interface Props {
  timeSlots: TimeSlot[];
  selectedSlots: string[];
  selectedCourt: string;
  unavailableSlots: Set<string>;
  onSlotToggle: (slot: string) => void;
}

export default function SlotGrid({
  timeSlots,
  selectedSlots,
  selectedCourt,
  unavailableSlots,
  onSlotToggle,
}: Props) {
  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
          <h2 className="text-base font-bold text-white">Select Time Slots (1 Hr Each)</h2>
        </div>
        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-3 rounded bg-slate-950 border border-white/5"></span>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-3 rounded bg-amber-950/30 border border-amber-500/30"></span>
            <span>Member Only</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-3 rounded bg-emerald-500"></span>
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-3 rounded bg-slate-800 border border-red-500/10 relative overflow-hidden">
              <span className="absolute inset-0 bg-red-950/20"></span>
            </span>
            <span>Booked</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {timeSlots.map((slotObj) => {
          const slot = slotObj.time;
          const isBooked = unavailableSlots.has(slot);
          const isSelected = selectedSlots.includes(`${selectedCourt}|${slot}`);
          const isMemberSlot = slotObj.type === "member";

          return (
            <button
              key={slot}
              disabled={isBooked}
              onClick={() => onSlotToggle(slot)}
              className={`h-11 rounded-lg text-xs font-semibold flex flex-col items-center justify-center transition-all duration-300 border relative overflow-hidden cursor-pointer ${
                isBooked
                  ? "bg-slate-800/40 border-white/5 text-slate-600 line-through cursor-not-allowed"
                  : isSelected
                  ? "bg-emerald-500 border-emerald-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/10"
                  : isMemberSlot
                  ? "bg-amber-950/20 border-amber-500/20 text-amber-200 hover:border-amber-500/50"
                  : "bg-slate-950/50 border-white/5 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              <span>{slot}</span>
              {isMemberSlot && !isBooked && !isSelected && (
                <span className="text-[8px] text-amber-400/80 font-bold tracking-wider uppercase mt-0.5">
                  Member
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
