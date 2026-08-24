"use client";

interface Props {
  activeTab: "book" | "my-bookings" | "tournaments";
  setActiveTab: (tab: "book" | "my-bookings" | "tournaments") => void;
  isLoggedIn: boolean;
  userProfile: { name: string; email: string } | null;
  bookingsCount: number;
  onLogout: () => void;
  onSignIn: () => void;
}

export default function SiteHeader({
  activeTab,
  setActiveTab,
  isLoggedIn,
  userProfile,
  bookingsCount,
  onLogout,
  onSignIn,
}: Props) {
  return (
    <header className="relative overflow-hidden border-b border-white/10 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Logo + Mobile Profile Row */}
        <div className="flex items-center gap-3 justify-between w-full sm:w-auto">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl font-bold flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                SMASH SPOT
              </h1>
              <p className="text-xs text-emerald-400 font-medium tracking-wider uppercase">Court Booking</p>
            </div>
          </div>

          {/* Mobile Profile Display */}
          <div className="sm:hidden flex items-center gap-2">
            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold uppercase">
                  {userProfile?.name?.charAt(0) || "U"}
                </div>
                <button onClick={onLogout} className="text-rose-400 text-[10px] font-bold hover:underline cursor-pointer">
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={onSignIn}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Nav Tabs + Desktop Profile */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {/* Tab Switcher */}
          <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-white/5 w-full sm:w-auto justify-center">
            <button
              onClick={() => setActiveTab("book")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
                activeTab === "book"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Book Court
            </button>
            <button
              onClick={() => setActiveTab("my-bookings")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg relative transition-all duration-300 ${
                activeTab === "my-bookings"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              My Bookings
              {bookingsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold">
                  {bookingsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("tournaments")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg relative transition-all duration-300 cursor-pointer ${
                activeTab === "tournaments"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Tournaments
            </button>
          </div>

          {/* Desktop Profile Display */}
          <div className="hidden sm:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="flex items-center gap-3 bg-slate-900/60 pl-3 pr-2 py-1.5 rounded-xl border border-white/5">
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-white leading-none">{userProfile?.name}</span>
                  <button
                    onClick={onLogout}
                    className="text-[10px] text-rose-400 hover:text-rose-300 font-medium leading-none mt-1 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold uppercase shadow-md shadow-emerald-500/10">
                  {userProfile?.name?.charAt(0) || "U"}
                </div>
              </div>
            ) : (
              <button
                onClick={onSignIn}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
