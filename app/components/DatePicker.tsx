"use client";

interface DateEntry {
  dayName: string;
  dayNum: string;
  fullDate: string;
}

interface Props {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  setSelectedSlots: (slots: string[]) => void;
  datesList: DateEntry[];
  calendarViewDate: { year: number; month: number };
  setCalendarViewDate: (v: { year: number; month: number }) => void;
}

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};

export default function DatePicker({
  selectedDate,
  setSelectedDate,
  setSelectedSlots,
  datesList,
  calendarViewDate,
  setCalendarViewDate,
}: Props) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 3);

  const { year, month } = calendarViewDate;
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const todayMonth = { year: today.getFullYear(), month: today.getMonth() };
  const maxMonth = { year: maxDate.getFullYear(), month: maxDate.getMonth() };
  const canGoPrev =
    year > todayMonth.year || (year === todayMonth.year && month > todayMonth.month);
  const canGoNext =
    year < maxMonth.year || (year === maxMonth.year && month < maxMonth.month);

  const cells: (number | null)[] = [
    ...Array(startDow).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthLabel = new Date(year, month).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handleSelect = (fullDate: string) => {
    setSelectedDate(fullDate);
    setSelectedSlots([]);
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
          <h2 className="text-base font-bold text-white">Select Date</h2>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {selectedDate
            ? new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : ""}
        </span>
      </div>

      {/* ── Mobile Calendar View ── */}
      <div className="block lg:hidden select-none">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => {
              const d = new Date(year, month - 1);
              setCalendarViewDate({ year: d.getFullYear(), month: d.getMonth() });
            }}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              canGoPrev
                ? "bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                : "bg-slate-900 text-slate-600 cursor-not-allowed"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-bold text-white">{monthLabel}</span>
          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => {
              const d = new Date(year, month + 1);
              setCalendarViewDate({ year: d.getFullYear(), month: d.getMonth() });
            }}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              canGoNext
                ? "bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                : "bg-slate-900 text-slate-600 cursor-not-allowed"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Day-of-week headers */}
        <div className="grid grid-cols-7 mb-1">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div key={d} className="text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;

            const cellDate = new Date(year, month, day);
            cellDate.setHours(0, 0, 0, 0);
            const fullDate = formatDate(cellDate);
            const isToday = cellDate.getTime() === today.getTime();
            const isSelected = selectedDate === fullDate;
            const isEnabled = cellDate >= today && cellDate <= maxDate;

            return (
              <button
                key={fullDate}
                type="button"
                disabled={!isEnabled}
                onClick={() => isEnabled && handleSelect(fullDate)}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? "bg-emerald-500 text-slate-950 font-extrabold shadow-lg shadow-emerald-500/30 scale-105"
                    : isEnabled
                    ? "bg-slate-800/60 text-white hover:bg-slate-700 cursor-pointer border border-emerald-500/20 hover:border-emerald-500/50"
                    : "bg-transparent text-slate-700 cursor-not-allowed"
                }`}
              >
                <span>{day}</span>
                {isToday && !isSelected && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-500"></span>
                )}
                {isSelected && isToday && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-slate-950/60"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-3 text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-md bg-slate-800/60 border border-emerald-500/20"></span>
            <span>Bookable</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-md bg-emerald-500"></span>
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-md bg-transparent border border-slate-700/30"></span>
            <span>Unavailable</span>
          </div>
        </div>
      </div>

      {/* ── Desktop Horizontal Strip ── */}
      <div className="hidden lg:flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
        {datesList.map((d) => {
          const isSelected = selectedDate === d.fullDate;
          return (
            <button
              key={d.fullDate}
              onClick={() => handleSelect(d.fullDate)}
              className={`flex flex-col items-center justify-center min-w-[64px] h-20 rounded-xl transition-all duration-300 border cursor-pointer ${
                isSelected
                  ? "bg-emerald-500 border-emerald-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 scale-105"
                  : "bg-slate-950/40 border-white/5 text-slate-300 hover:border-slate-700"
              }`}
            >
              <span className={`text-[10px] uppercase tracking-wider mb-1 ${isSelected ? "text-slate-900" : "text-slate-500"}`}>
                {d.dayName}
              </span>
              <span className="text-lg font-extrabold">{d.dayNum}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
