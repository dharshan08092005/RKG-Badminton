"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// Types
interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  court: string; // Court A, B, C, D
  slots: string[]; // e.g. ["09:00 - 10:00"]
  totalPrice: number;
  createdAt: string;
}

// Configuration
const COURTS = [
  { id: "court-a", name: "Court Alpha", type: "Premium Synthetic", price: 25 },
  { id: "court-b", name: "Court Beta", type: "Premium Synthetic", price: 25 },
  { id: "court-c", name: "Court Gamma", type: "Wooden Classic", price: 20 },
];

const TIME_SLOTS = [
  "05:00 AM - 06:00 AM",
  "06:00 AM - 07:00 AM",
  "07:00 AM - 08:00 AM",
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "07:00 PM - 08:00 PM",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM",
];

const HOURS_12H = [
  "05:00 AM", "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM",
  "09:00 PM", "10:00 PM", "11:00 PM"
];

export default function Home() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"book" | "my-bookings" | "tournaments">("book");
  
  // Date selection state (default today)
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [datesList, setDatesList] = useState<{ dayName: string; dayNum: string; fullDate: string }[]>([]);
  
  // Selected court & slots
  const [selectedCourt, setSelectedCourt] = useState<string>("court-a");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  
  // Dynamic time slots state
  const [timeSlots, setTimeSlots] = useState<{ time: string; type: "standard" | "member" | "disabled" }[]>([]);
  
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<{ name: string; email: string } | null>(null);
  const isOwner = isLoggedIn && userProfile?.email?.toLowerCase().includes("owner");
  const isMember = isLoggedIn && (userProfile?.email?.toLowerCase().includes("member") || userProfile?.email?.toLowerCase().includes("owner"));

  // User info
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  
  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);

  // Owner dashboard view and configuration filter states
  const [ownerViewMode, setOwnerViewMode] = useState<"configure" | "user">("configure");
  const [ownerConfigTab, setOwnerConfigTab] = useState<"slots" | "pricing">("slots");
  const [applyEveryday, setApplyEveryday] = useState<boolean>(true);
  const [applyAllCourts, setApplyAllCourts] = useState<boolean>(true);
  const [configureSlots, setConfigureSlots] = useState<{ time: string; type: "standard" | "member" | "disabled"; court: string; date: string }[]>([]);
  
  // Custom pricing state
  const [courtPrices, setCourtPrices] = useState<Record<string, number>>({});
  const [customPriceInput, setCustomPriceInput] = useState<string>("");

  // Tournament state
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [tournTitle, setTournTitle] = useState("");
  const [tournDesc, setTournDesc] = useState("");
  const [tournStartDate, setTournStartDate] = useState("");
  const [tournEndDate, setTournEndDate] = useState("");
  const [tournCourts, setTournCourts] = useState<string[]>(["court-a"]);
  const [tournSlots, setTournSlots] = useState<string[]>([]);
  const [tournFee, setTournFee] = useState("");
  const [tournImage, setTournImage] = useState("https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop");
  const [tournRegEndDate, setTournRegEndDate] = useState("");
  const [tournStatus, setTournStatus] = useState<"upcoming" | "ongoing" | "completed">("upcoming");
  const [editingTournament, setEditingTournament] = useState<any | null>(null);
  const [showMobileCheckout, setShowMobileCheckout] = useState<boolean>(false);
  const [cartEditMode, setCartEditMode] = useState<boolean>(false);

  // Owner dashboard form states
  const [newSlotStart, setNewSlotStart] = useState("08:00 AM");
  const [newSlotEnd, setNewSlotEnd] = useState("09:00 AM");
  const [newSlotType, setNewSlotType] = useState<"standard" | "member" | "disabled">("standard");

  // Initialize dates
  useEffect(() => {
    const list = [];
    const today = new Date();
    
    // Format helper: YYYY-MM-DD
    const formatDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    setSelectedDate(formatDate(today));

    for (let i = 0; i < 7; i++) {
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + i);
      
      const dayName = futureDate.toLocaleDateString("en-US", { weekday: "short" });
      const dayNum = String(futureDate.getDate());
      const fullDate = formatDate(futureDate);
      
      list.push({ dayName, dayNum, fullDate });
    }
    setDatesList(list);

    // Load bookings from localStorage (instant cache preview)
    const saved = localStorage.getItem("rkg-badminton-bookings");
    if (saved) {
      try {
        setBookings(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing bookings from localStorage", e);
      }
    }

    // Fetch fresh bookings from MongoDB
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setBookings(data.data);
          localStorage.setItem("rkg-badminton-bookings", JSON.stringify(data.data));
        }
      })
      .catch((err) => console.error("Error fetching bookings from API:", err));

    // Fetch custom pricing rules
    fetch('/api/prices')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setCourtPrices(data.data);
        }
      })
      .catch((err) => console.error("Error fetching custom prices:", err));

    // Check login state
    const loggedIn = localStorage.getItem("rkg-badminton-logged-in") === "true";
    setIsLoggedIn(loggedIn);
    if (loggedIn) {
      const userStr = localStorage.getItem("rkg-badminton-user");
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserProfile(user);
          setFormData((prev) => ({
            ...prev,
            name: user.name || "",
            email: user.email || "",
          }));
        } catch (e) {
          console.error("Error parsing user details", e);
        }
      }
    }
  }, []);

  // Fetch resolved time slots and fresh bookings for booking grid
  useEffect(() => {
    if (selectedDate && selectedCourt) {
      fetch(`/api/slots?date=${selectedDate}&court=${selectedCourt}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setTimeSlots(data.data);
          }
        })
        .catch((err) => console.error("Error fetching resolved slots:", err));

      fetch('/api/bookings')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setBookings(data.data);
            localStorage.setItem("rkg-badminton-bookings", JSON.stringify(data.data));
          }
        })
        .catch((err) => console.error("Error fetching bookings from API:", err));
    }
  }, [selectedDate, selectedCourt]);

  // Poll bookings in the background for real-time updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetch('/api/bookings')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setBookings(data.data);
          }
        })
        .catch((err) => console.error("Error polling bookings:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Fetch tournaments on mount
  useEffect(() => {
    fetch('/api/tournaments')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setTournaments(data.data);
        }
      })
      .catch((err) => console.error("Error fetching tournaments:", err));
  }, []);

  // Poll tournaments in the background every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetch('/api/tournaments')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setTournaments(data.data);
          }
        })
        .catch((err) => console.error("Error polling tournaments:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Poll resolved slots in the background for real-time updates every 5 seconds
  useEffect(() => {
    if (!selectedDate || !selectedCourt) return;

    const interval = setInterval(() => {
      fetch(`/api/slots?date=${selectedDate}&court=${selectedCourt}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setTimeSlots(data.data);
          }
        })
        .catch((err) => console.error("Error polling resolved slots:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedDate, selectedCourt]);

  // Fetch resolved slots (with disabled included) for the owner dashboard when configuration filters change
  useEffect(() => {
    if (isOwner) {
      const targetDate = applyEveryday ? "everyday" : selectedDate;
      const targetCourt = applyAllCourts ? "all" : selectedCourt;
      
      fetch(`/api/slots?date=${targetDate}&court=${targetCourt}&resolveForOwner=true`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setConfigureSlots(data.data);
          }
        })
        .catch((err) => console.error("Error fetching resolved owner slots:", err));
    }
  }, [selectedDate, selectedCourt, applyEveryday, applyAllCourts, isOwner]);

  // Poll resolved slots (with disabled included) for the owner dashboard in the background every 5 seconds
  useEffect(() => {
    if (!isOwner) return;

    const interval = setInterval(() => {
      const targetDate = applyEveryday ? "everyday" : selectedDate;
      const targetCourt = applyAllCourts ? "all" : selectedCourt;
      
      fetch(`/api/slots?date=${targetDate}&court=${targetCourt}&resolveForOwner=true`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setConfigureSlots(data.data);
          }
        })
        .catch((err) => console.error("Error polling resolved owner slots:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedDate, selectedCourt, applyEveryday, applyAllCourts, isOwner]);

  const handleLogout = () => {
    localStorage.removeItem("rkg-badminton-logged-in");
    localStorage.removeItem("rkg-badminton-user");
    setIsLoggedIn(false);
    setUserProfile(null);
    setFormData({ name: "", email: "", phone: "" });
    router.refresh();
  };

  // Determine real booked slots for the selected date and court (fetched in realtime from MongoDB)
  const getUnavailableSlots = (dateStr: string, courtId: string): Set<string> => {
    const unavailable = new Set<string>();

    // Block slots booked by users in reality
    bookings.forEach((b) => {
      if (b.date === dateStr && b.court === courtId) {
        b.slots.forEach((s) => unavailable.add(s));
      }
    });

    return unavailable;
  };

  const currentCourtObj = COURTS.find((c) => c.id === selectedCourt) || COURTS[0];
  const unavailableSlots = getUnavailableSlots(selectedDate, selectedCourt);

  const getCourtPrice = (courtId: string): number => {
    if (courtPrices[courtId] !== undefined) {
      return courtPrices[courtId];
    }
    if (courtPrices['all'] !== undefined) {
      return courtPrices['all'];
    }
    const defaultCourt = COURTS.find((c) => c.id === courtId);
    return defaultCourt ? defaultCourt.price : 20;
  };

  const handleUpdatePrice = async () => {
    const targetCourt = applyAllCourts ? "all" : selectedCourt;
    const priceNum = parseFloat(customPriceInput);
    if (isNaN(priceNum) || priceNum < 0) {
      alert("Please enter a valid positive price.");
      return;
    }

    try {
      const res = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courtId: targetCourt, price: priceNum }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCourtPrices(data.data);
        setCustomPriceInput("");
        alert(`Successfully updated price for ${applyAllCourts ? "All Courts" : COURTS.find(c => c.id === selectedCourt)?.name} to ₹${priceNum}`);
      } else {
        alert(data.error || "Failed to update price");
      }
    } catch (err: any) {
      console.error("Error saving custom price:", err);
      alert("Error saving custom price.");
    }
  };

  const handleSlotToggle = (slot: string) => {
    if (!isLoggedIn) {
      router.push("/login?redirect=/");
      return;
    }
    if (unavailableSlots.has(slot)) return; // Can't select already booked slots

    // Check if slot is member-only
    const slotObj = timeSlots.find((s) => s.time === slot);
    if (slotObj?.type === 'member' && !isMember) {
      alert("This is a Member-Only slot. Only registered members or the court owner can book this slot.");
      return;
    }
    
    const compositeKey = `${selectedCourt}|${slot}`;
    if (selectedSlots.includes(compositeKey)) {
      setSelectedSlots(selectedSlots.filter((s) => s !== compositeKey));
    } else {
      setSelectedSlots([...selectedSlots, compositeKey]);
    }
  };

  const removeSlot = (compositeKey: string) => {
    const updated = selectedSlots.filter((s) => s !== compositeKey);
    setSelectedSlots(updated);
    // Auto-close mobile sheet if cart becomes empty
    if (updated.length === 0) setShowMobileCheckout(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAddOrUpdateSlot = async (time: string, type: 'standard' | 'member' | 'disabled') => {
    const targetDate = applyEveryday ? "everyday" : selectedDate;
    const targetCourt = applyAllCourts ? "all" : selectedCourt;
    try {
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time, type, court: targetCourt, date: targetDate }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setConfigureSlots(data.data);
        // Refresh dynamic user resolved slots list in background
        fetch(`/api/slots?date=${selectedDate}&court=${selectedCourt}`)
          .then((r) => r.json())
          .then((d) => d.success && d.data && setTimeSlots(d.data));
      } else {
        alert(data.error || "Failed to update slot");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating slot");
    }
  };

  const handleDeleteSlot = async (time: string) => {
    if (!confirm(`Are you sure you want to reset this slot override back to default: ${time}?`)) return;
    const targetDate = applyEveryday ? "everyday" : selectedDate;
    const targetCourt = applyAllCourts ? "all" : selectedCourt;
    try {
      const res = await fetch(`/api/slots?time=${encodeURIComponent(time)}&court=${encodeURIComponent(targetCourt)}&date=${encodeURIComponent(targetDate)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success && data.data) {
        setConfigureSlots(data.data);
        setSelectedSlots((prev) => prev.filter((s) => s !== time));
        // Refresh dynamic user resolved slots list in background
        fetch(`/api/slots?date=${selectedDate}&court=${selectedCourt}`)
          .then((r) => r.json())
          .then((d) => d.success && d.data && setTimeSlots(d.data));
      } else {
        alert(data.error || "Failed to delete slot");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting slot");
    }
  };

  const handlePublishTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tournTitle || !tournDesc || !tournStartDate || !tournEndDate || tournCourts.length === 0 || tournSlots.length === 0 || !tournFee || !tournRegEndDate) {
      alert("Please fill in all tournament details, select at least one court, select at least one slot, and set the registration deadline.");
      return;
    }

    try {
      const url = '/api/tournaments';
      const method = editingTournament ? 'PUT' : 'POST';
      const payload = {
        tournamentId: editingTournament?._id,
        title: tournTitle,
        description: tournDesc,
        startDate: tournStartDate,
        endDate: tournEndDate,
        courts: tournCourts,
        slots: tournSlots,
        entryFee: Number(tournFee),
        image: tournImage,
        registrationEndDate: tournRegEndDate,
        status: tournStatus
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTournaments(data.data);
        setTournTitle("");
        setTournDesc("");
        setTournStartDate("");
        setTournEndDate("");
        setTournCourts(["court-a"]);
        setTournSlots([]);
        setTournFee("");
        setTournRegEndDate("");
        setTournStatus("upcoming");
        setEditingTournament(null);
        alert(editingTournament ? "Tournament updated successfully!" : "Tournament published successfully!");
        // Refresh dynamic user slots to show newly disabled ones
        fetch(`/api/slots?date=${selectedDate}&court=${selectedCourt}`)
          .then((r) => r.json())
          .then((d) => d.success && d.data && setTimeSlots(d.data));
      } else {
        alert(data.error || "Failed to save tournament.");
      }
    } catch (err) {
      console.error(err);
      alert("Error publishing tournament.");
    }
  };

  const handleApplyTournament = async (tournamentId: string) => {
    // If not logged in, prompt info
    const name = userProfile?.name || formData.name;
    const email = userProfile?.email || formData.email;
    const phone = formData.phone;

    if (!name || !email || !phone) {
      alert("Please fill in your Name, Email, and Phone under the Contact Information form to apply.");
      return;
    }

    try {
      const res = await fetch('/api/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'apply',
          tournamentId,
          name,
          email,
          phone
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTournaments(data.data);
        alert("Successfully registered for the tournament!");
      } else {
        alert(data.error || "Failed to register.");
      }
    } catch (err) {
      console.error(err);
      alert("Error registering for tournament.");
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push("/login?redirect=/");
      return;
    }
    if (selectedSlots.length === 0) {
      alert("Please select at least one time slot.");
      return;
    }

    // Group slots by court
    const slotsByCourt: Record<string, string[]> = {};
    selectedSlots.forEach((item) => {
      const [cId, slotStr] = item.split('|');
      if (!slotsByCourt[cId]) {
        slotsByCourt[cId] = [];
      }
      slotsByCourt[cId].push(slotStr);
    });

    const items = Object.keys(slotsByCourt).map((cId) => ({
      court: cId,
      slots: slotsByCourt[cId],
      totalPrice: slotsByCourt[cId].length * getCourtPrice(cId)
    }));

    const totalBookingPrice = items.reduce((acc, it) => acc + it.totalPrice, 0);

    const bookingPayload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      date: selectedDate,
      items,
      totalPrice: totalBookingPrice,
      createdAt: new Date().toISOString()
    };

    fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingPayload),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          // Fetch bookings list from the database to keep state synchronized
          fetch('/api/bookings')
            .then((r) => r.json())
            .then((d) => d.success && d.data && setBookings(d.data));

          const savedBooking = resData.data;
          setLastBooking({
            ...savedBooking,
            court: items.map(it => COURTS.find(c => c.id === it.court)?.name || it.court).join(', '),
            slots: items.flatMap(it => it.slots),
            totalPrice: totalBookingPrice
          });
          setShowSuccessModal(true);

          // Reset selection
          setSelectedSlots([]);
        } else {
          alert("Failed to confirm booking: " + (resData.error || "Unknown error"));
        }
      })
      .catch((err) => {
        console.error("Booking error:", err);
        alert("An error occurred while booking. Please try again.");
      });
  };

  const cancelBooking = (id: string) => {
    if (confirm("Are you sure you want to cancel this booking?")) {
      fetch(`/api/bookings?id=${id}`, {
        method: 'DELETE',
      })
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success) {
            const updated = bookings.filter((b) => b.id !== id);
            setBookings(updated);
            localStorage.setItem("rkg-badminton-bookings", JSON.stringify(updated));
          } else {
            alert("Failed to cancel booking: " + (resData.error || "Unknown error"));
          }
        })
        .catch((err) => {
          console.error("Cancellation error:", err);
          alert("An error occurred while cancelling the booking. Please try again.");
        });
    }
  };

  return (
    <div className="flex-1 w-full bg-[#090d16] text-[#f8fafc] flex flex-col min-h-screen">
      {/* Header Banner */}
      <header className="relative overflow-hidden border-b border-white/10 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 justify-between w-full sm:w-auto">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl font-bold flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">SMASH SPOT</h1>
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
                  <button onClick={handleLogout} className="text-rose-400 text-[10px] font-bold hover:underline cursor-pointer">
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => router.push("/login?redirect=/")}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold shadow-md shadow-emerald-500/10 cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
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
                {bookings.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold">
                    {bookings.length}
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
                    <button onClick={handleLogout} className="text-[10px] text-rose-400 hover:text-rose-300 font-medium leading-none mt-1 cursor-pointer">
                      Logout
                    </button>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold uppercase shadow-md shadow-emerald-500/10">
                    {userProfile?.name?.charAt(0) || "U"}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => router.push("/login?redirect=/")}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-1 flex flex-col gap-6">
        {activeTab === "book" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Step Selection - Left 2 Columns */}
            <div className={`${isOwner && ownerViewMode === "configure" ? "lg:col-span-3" : "lg:col-span-2"} space-y-6`}>

              {/* Owner Slot Management Dashboard */}
              {isOwner && (
                <div className="bg-slate-900/80 border-2 border-emerald-500/20 backdrop-blur-md rounded-2xl p-5 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-emerald-400"></div>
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

                    {/* View Switcher Toggle */}
                    <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 self-start z-10">
                      <button
                        type="button"
                        onClick={() => setOwnerViewMode('configure')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          ownerViewMode === 'configure'
                            ? 'bg-emerald-500 text-slate-950 shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Configure Slots
                      </button>
                      <button
                        type="button"
                        onClick={() => setOwnerViewMode('user')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          ownerViewMode === 'user'
                            ? 'bg-emerald-500 text-slate-950 shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        User View Preview
                      </button>
                    </div>
                  </div>                  {ownerViewMode === 'configure' && (
                    <div className="space-y-5">
                      {/* Secondary Tab Switcher */}
                      <div className="flex border-b border-white/5 pb-2.5 mb-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setOwnerConfigTab('slots')}
                          className={`pb-2 px-1 text-xs font-bold transition-all relative cursor-pointer ${
                            ownerConfigTab === 'slots' ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Slots Schedule & Overrides
                          {ownerConfigTab === 'slots' && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOwnerConfigTab('pricing')}
                          className={`pb-2 px-1 text-xs font-bold transition-all relative cursor-pointer ${
                            ownerConfigTab === 'pricing' ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Hourly Court Pricing
                          {ownerConfigTab === 'pricing' && (
                            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></span>
                          )}
                        </button>
                      </div>

                      {ownerConfigTab === 'slots' && (
                        <div className="space-y-5 animate-fade-in">
                          {/* Configuration Controls */}
                          <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-4">
                            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Slots Rule</h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Court Filter Option */}
                              <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Court Rule target</label>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setApplyAllCourts(true)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      applyAllCourts
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    All Courts
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setApplyAllCourts(false)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      !applyAllCourts
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Specific Court
                                  </button>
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
                                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                                            : 'bg-slate-950 border-white/5 text-slate-500'
                                        }`}
                                      >
                                        {c.name.split(' ')[1]}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Date Filter Option */}
                              <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Date Rule target</label>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setApplyEveryday(true)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      applyEveryday
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Everyday
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setApplyEveryday(false)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      !applyEveryday
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Specific Date
                                  </button>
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

                            {/* Add Custom Slot Block */}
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
                                  {HOURS_12H.slice(HOURS_12H.indexOf(newSlotStart) + 1).map((h) => (
                                    <option key={h} value={h}>{h}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Availability</label>
                                <div className="flex gap-1.5 animate-fade-in">
                                  <button
                                    type="button"
                                    onClick={() => setNewSlotType('standard')}
                                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                      newSlotType === 'standard'
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Standard
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setNewSlotType('member')}
                                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                      newSlotType === 'member'
                                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Member
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setNewSlotType('disabled')}
                                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                      newSlotType === 'disabled'
                                        ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Disabled
                                  </button>
                                </div>
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const timeStr = `${newSlotStart} - ${newSlotEnd}`;
                                    handleAddOrUpdateSlot(timeStr, newSlotType);
                                  }}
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
                                Active Schedule for Target {applyEveryday ? "(Everyday)" : `(${selectedDate})`} & {applyAllCourts ? "(All Courts)" : `(${COURTS.find(c => c.id === selectedCourt)?.name})`}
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
                                  // Check if there is an exact custom override rule in the DB for this slot
                                  const isOverride = (s as any).date === targetDate && (s as any).court === targetCourt;
                                  const nextType = s.type === 'standard' ? 'member' : s.type === 'member' ? 'disabled' : 'standard';

                                  return (
                                    <div key={s.time} className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                                      isOverride ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-slate-950/40 border-white/5'
                                    }`}>
                                      <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5">
                                          <span className="font-mono text-white font-bold">{s.time}</span>
                                          {isOverride && (
                                            <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded font-bold uppercase tracking-wider">
                                              Override
                                            </span>
                                          )}
                                        </div>
                                        <span className={`text-[9px] font-bold tracking-wide uppercase mt-0.5 ${
                                          s.type === 'member' ? 'text-amber-400' : s.type === 'disabled' ? 'text-rose-400' : 'text-emerald-400'
                                        }`}>{s.type}</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() => handleAddOrUpdateSlot(s.time, nextType)}
                                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg transition-all cursor-pointer"
                                          title={`Toggle to ${nextType}`}
                                        >
                                          Toggle
                                        </button>
                                        {isOverride ? (
                                          <button
                                            onClick={() => handleDeleteSlot(s.time)}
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

                      {ownerConfigTab === 'pricing' && (
                        <div className="space-y-5 animate-fade-in">
                          {/* Configuration Controls */}
                          <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-4">
                            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Configure Court Pricing</h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Court Rule target */}
                              <div>
                                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">Select Court Target</label>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setApplyAllCourts(true)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      applyAllCourts
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    All Courts
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setApplyAllCourts(false)}
                                    className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                      !applyAllCourts
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/10'
                                    }`}
                                  >
                                    Specific Court
                                  </button>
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
                                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                                            : 'bg-slate-950 border-white/5 text-slate-500'
                                        }`}
                                      >
                                        {c.name.split(' ')[1]}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Price input */}
                              <div className="flex flex-col justify-end">
                                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                                  Price (₹) for {applyAllCourts ? "All Courts" : (COURTS.find(c => c.id === selectedCourt)?.name || selectedCourt)}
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
                                    onClick={handleUpdatePrice}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2 px-5 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer"
                                  >
                                    Save Price
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Current Prices Summary */}
                          <div className="space-y-2">
                            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Active Pricing Rates</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {/* All courts rate */}
                              <div className="p-3 bg-slate-950/40 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-bold text-white block">All Courts (Base)</span>
                                  <span className="text-[9px] text-slate-500 uppercase font-semibold">Fallback Standard Price</span>
                                </div>
                                <span className="font-mono text-emerald-400 font-bold text-sm">
                                  ₹{courtPrices['all'] !== undefined ? courtPrices['all'] : 'Default (25)'}
                                </span>
                              </div>
                              {/* Specific court rates */}
                              {COURTS.map((c) => {
                                const isCustom = courtPrices[c.id] !== undefined;
                                return (
                                  <div key={c.id} className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                                    isCustom ? 'bg-emerald-950/10 border-emerald-500/20' : 'bg-slate-950/40 border-white/5'
                                  }`}>
                                    <div>
                                      <span className="font-bold text-white block">{c.name}</span>
                                      <span className={`text-[9px] uppercase font-semibold ${isCustom ? 'text-emerald-400' : 'text-slate-500'}`}>
                                        {isCustom ? 'Custom Override Rate' : 'Global Rate'}
                                      </span>
                                    </div>
                                    <span className="font-mono text-emerald-400 font-bold text-sm">
                                      ₹{getCourtPrice(c.id)}/hr
                                    </span>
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
              )}

              {/* Booking UI - Only visible if not in owner configure mode */}
              {(!isOwner || ownerViewMode === "user") && (
                <>
                  {/* Date Selector */}
                  <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                        <h2 className="text-base font-bold text-white">Select Date</h2>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
                        {selectedDate ? new Date(selectedDate).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : ""}
                      </span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
                      {datesList.map((d) => {
                        const isSelected = selectedDate === d.fullDate;
                        return (
                          <button
                            key={d.fullDate}
                            onClick={() => {
                              setSelectedDate(d.fullDate);
                              setSelectedSlots([]); // Clear slots on date change
                            }}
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

                  {/* Court Selector */}
                  <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                      <h2 className="text-base font-bold text-white">Select Court</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {COURTS.map((court) => {
                        const isSelected = selectedCourt === court.id;
                        const isSynthetic = court.type.toLowerCase().includes("synthetic");
                        const bgImage = isSynthetic ? '/synthetic_court.jpg' : '/wooden_court.jpg';
                        
                        const borderStyle = isSelected
                          ? isSynthetic
                            ? "border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] bg-emerald-950/20"
                            : "border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)] bg-amber-950/20"
                          : isSynthetic
                          ? "border-emerald-500/20 hover:border-emerald-500/50 bg-slate-900/40"
                          : "border-amber-500/20 hover:border-amber-500/50 bg-slate-900/40";
                        
                        return (
                          <button
                            key={court.id}
                            onClick={() => {
                              setSelectedCourt(court.id);
                            }}
                            className={`relative overflow-hidden flex flex-col items-start p-4 rounded-xl text-left transition-all duration-300 border cursor-pointer group ${borderStyle}`}
                          >
                            {/* Background Image with Zoom and Hover Effects */}
                            <div 
                              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out scale-100 group-hover:scale-110 pointer-events-none"
                              style={{ backgroundImage: `url(${bgImage})` }}
                            />
                            
                            {/* Dark Overlay Tint */}
                            <div className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
                              isSelected
                                ? "bg-slate-950/70"
                                : "bg-slate-950/85 group-hover:bg-slate-950/75"
                            }`} />

                            {/* Selection Highlight Glow Indicator */}
                            {isSelected && (
                              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center rounded-bl-lg pointer-events-none z-20 ${
                                isSynthetic ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                              }`}>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}

                            {/* Content */}
                            <div className="relative z-10 flex flex-col items-start w-full">
                              <span className="font-extrabold text-sm tracking-tight text-white group-hover:text-white transition-colors duration-200">{court.name}</span>
                              <span className={`text-[10px] mt-1 font-medium tracking-wide uppercase transition-colors duration-200 ${
                                isSynthetic 
                                  ? "text-emerald-400" 
                                  : "text-amber-400"
                              }`}>
                                {court.type}
                              </span>
                              <span className={`text-xs mt-3 font-extrabold transition-colors duration-200 ${
                                isSynthetic 
                                  ? "text-emerald-300" 
                                  : "text-amber-300"
                              }`}>
                                ₹{getCourtPrice(court.id)}/hr
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Slots Grid */}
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
                        const isMemberSlot = slotObj.type === 'member';
                        
                        return (
                          <button
                            key={slot}
                            disabled={isBooked}
                            onClick={() => handleSlotToggle(slot)}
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
                              <span className="text-[8px] text-amber-400/80 font-bold tracking-wider uppercase mt-0.5">Member</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

            </div>

            {/* Booking Form & Cart - Right Column (Hidden on mobile, sticky bottom drawer handles mobile) */}
            {(!isOwner || ownerViewMode === "user") && (
              <div className="hidden lg:block space-y-6">
              
              {/* Summary Card */}
              <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-xl sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                    <h2 className="text-base font-bold text-white">Booking Details</h2>
                  </div>
                  {selectedSlots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCartEditMode((v) => !v)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        cartEditMode
                          ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                          : 'text-slate-400 border-white/10 bg-white/5 hover:text-white'
                      }`}
                    >
                      {cartEditMode ? '✓ Done' : '✎ Edit'}
                    </button>
                  )}
                </div>

                {selectedSlots.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 flex flex-col items-center justify-center gap-3">
                    <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm">Select slots & date to begin booking</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Selected Summary Info */}
                    <div className="bg-slate-950/50 p-4 rounded-xl space-y-3 border border-white/5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Date</span>
                        <span className="font-mono text-white font-semibold">{selectedDate}</span>
                      </div>
                      <div className="h-px bg-white/5 my-1"></div>
                      <div className="space-y-2">
                        <span className="text-slate-400 block mb-1">Selected Courts & Slots</span>
                        {(() => {
                          const slotsByCourt: Record<string, string[]> = {};
                          selectedSlots.forEach((item) => {
                            const [cId, slotStr] = item.split('|');
                            if (!slotsByCourt[cId]) slotsByCourt[cId] = [];
                            slotsByCourt[cId].push(slotStr);
                          });

                          return Object.keys(slotsByCourt).map((cId) => {
                            const courtName = COURTS.find(c => c.id === cId)?.name || cId;
                            const courtPrice = getCourtPrice(cId);
                            return (
                              <div key={cId} className="bg-slate-900/60 p-2.5 rounded-lg border border-white/5 space-y-1.5">
                                <div className="flex justify-between font-bold text-white text-[10px]">
                                  <span>{courtName}</span>
                                  <span className="text-emerald-400">₹{courtPrice}/hr</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {slotsByCourt[cId].map((slot) => (
                                    <span
                                      key={slot}
                                      className={`inline-flex items-center gap-0.5 text-[9px] font-mono bg-slate-950 px-1.5 py-0.5 rounded text-emerald-400 border ${
                                        cartEditMode ? 'border-red-500/30 pr-0.5' : 'border-emerald-500/10'
                                      }`}
                                    >
                                      {slot}
                                      {cartEditMode && (
                                        <button
                                          type="button"
                                          onClick={() => removeSlot(`${cId}|${slot}`)}
                                          className="ml-0.5 text-red-400 hover:text-red-300 leading-none font-bold text-[10px] cursor-pointer"
                                          title="Remove slot"
                                        >×</button>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                      <div className="h-px bg-white/5 my-2"></div>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-white">Total Amount</span>
                        <span className="font-extrabold text-emerald-400">
                          ₹{selectedSlots.reduce((acc, item) => { const [cId, _] = item.split('|'); return acc + getCourtPrice(cId); }, 0)}
                        </span>
                      </div>
                    </div>

                    {/* Booking Form */}
                    {isLoggedIn ? (
                      <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Your Name</label>
                          <input
                            type="text"
                            name="name"
                            required
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Email Address</label>
                          <input
                            type="email"
                            name="email"
                            required
                            placeholder="johndoe@example.com"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Phone Number</label>
                          <input
                            type="tel"
                            name="phone"
                            required
                            placeholder="+1 (555) 000-0000"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 py-3 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
                        >
                          Confirm Booking
                        </button>
                      </form>
                    ) : (
                      <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 text-center flex flex-col items-center justify-center gap-3">
                        <div className="bg-emerald-500/10 p-3 rounded-full border border-emerald-500/20 text-emerald-400">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Authentication Required</h4>
                          <p className="text-[11px] text-slate-400 mt-1">Please sign in to proceed with booking your court slots.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push("/login?redirect=/")}
                          className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
                        >
                          Sign In to Book
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        )}

        {activeTab === "my-bookings" && (
          /* Bookings Tab */
          <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl min-h-[400px] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                <h2 className="text-lg font-bold text-white">Your Booked Slots</h2>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-20 text-slate-500 flex flex-col items-center justify-center gap-4">
                  <div className="bg-slate-950 p-4 rounded-full border border-white/5">
                    <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-base mb-1">No Bookings Found</h3>
                    <p className="text-xs max-w-xs mx-auto">You haven't booked any courts yet. Pick a time slot and get ready to play!</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("book")}
                    className="mt-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-5 py-2 rounded-xl text-xs font-bold border border-emerald-500/20 transition-all cursor-pointer"
                  >
                    Find a Court Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {bookings.map((booking) => {
                    const courtObj = COURTS.find((c) => c.id === booking.court) || COURTS[0];
                    return (
                      <div key={booking.id} className="bg-slate-950/60 rounded-xl p-5 border border-white/5 relative overflow-hidden flex flex-col justify-between">
                        {/* Court Type Indicator Line */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"></div>

                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-sm font-bold text-white">{courtObj.name}</h4>
                              <p className="text-[10px] text-slate-400">{courtObj.type}</p>
                            </div>
                            <span className="text-[10px] font-mono font-extrabold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10">
                              {booking.id}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs border-y border-white/5 py-3">
                            <div>
                              <span className="text-slate-500 block mb-0.5">Date</span>
                              <span className="font-bold text-slate-200">{booking.date}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block mb-0.5">Total Amount</span>
                              <span className="font-extrabold text-emerald-400">₹{booking.totalPrice}</span>
                            </div>
                          </div>

                          <div>
                            <span className="text-xs text-slate-500 block mb-1">Time Slots</span>
                            <div className="flex flex-wrap gap-1">
                              {booking.slots.map((s) => (
                                <span key={s} className="text-[10px] font-mono bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-white">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center mt-5 pt-3 border-t border-white/5">
                          <span className="text-[10px] text-slate-500">Booked {booking.createdAt}</span>
                          <button
                            onClick={() => cancelBooking(booking.id)}
                            className="text-xs text-rose-400 hover:text-rose-300 font-bold transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "tournaments" && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Banner */}
            <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                  <h2 className="text-lg font-bold text-white">Championships & Tournaments</h2>
                </div>
                <p className="text-xs text-slate-400">Join upcoming local tournaments, compete with other players, and claim the championship!</p>
              </div>
            </div>

            {/* Content: Owner publish form / User listing */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Left Form: Only for Owner */}
              {isOwner && (
                <div className="bg-slate-900/80 border border-emerald-500/20 rounded-2xl p-5 shadow-xl space-y-4">
                  <div className="border-b border-white/5 pb-2">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      {editingTournament ? "Edit Tournament" : "Publish Tournament"}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {editingTournament ? "Modify existing tournament details" : "Create a new local tournament"}
                    </p>
                  </div>
                  
                  <form onSubmit={handlePublishTournament} className="space-y-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Tournament Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Summer Smash Cup"
                        value={tournTitle}
                        onChange={(e) => setTournTitle(e.target.value)}
                        className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Description</label>
                      <textarea
                        required
                        placeholder="Details about categories, prizes, rules..."
                        value={tournDesc}
                        onChange={(e) => setTournDesc(e.target.value)}
                        className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 h-20 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Select Banner Image</label>
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        {[
                          { name: 'Default', url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop' },
                          { name: 'Trophy', url: 'https://images.unsplash.com/photo-1578269174936-2709b5a8c0e6?q=80&w=600&auto=format&fit=crop' },
                          { name: 'Match', url: 'https://images.unsplash.com/photo-1521537634581-0dced2fee2ef?q=80&w=600&auto=format&fit=crop' }
                        ].map((preset) => (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => setTournImage(preset.url)}
                            className={`h-12 rounded-lg border transition-all overflow-hidden relative cursor-pointer ${
                              tournImage === preset.url ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-white/5 opacity-60 hover:opacity-100'
                            }`}
                          >
                            <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                            <span className="absolute bottom-0 inset-x-0 bg-slate-950/70 text-[8px] font-bold text-center py-0.5 text-white">{preset.name}</span>
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Or paste custom image URL..."
                        value={tournImage}
                        onChange={(e) => setTournImage(e.target.value)}
                        className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Start Date</label>
                        <input
                          type="date"
                          required
                          value={tournStartDate}
                          onChange={(e) => setTournStartDate(e.target.value)}
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">End Date</label>
                        <input
                          type="date"
                          required
                          value={tournEndDate}
                          onChange={(e) => setTournEndDate(e.target.value)}
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Select Courts (Multiple)</label>
                      <div className="grid grid-cols-3 gap-1.5 animate-fade-in">
                        {COURTS.map((c) => {
                          const isSelected = tournCourts.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                if (isSelected) {
                                  setTournCourts(tournCourts.filter(x => x !== c.id));
                                } else {
                                  setTournCourts([...tournCourts, c.id]);
                                }
                              }}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                  : 'bg-slate-950 border-white/5 text-slate-500 hover:border-white/10'
                              }`}
                            >
                              {c.name.split(' ')[1]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Select Time Slots (Multiple)</label>
                      <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-1 no-scrollbar border border-white/5 p-1.5 rounded-xl bg-slate-950/50">
                        {HOURS_12H.slice(0, -1).map((startHour, idx) => {
                          const endHour = HOURS_12H[idx + 1];
                          const slotStr = `${startHour} - ${endHour}`;
                          const isSelected = tournSlots.includes(slotStr);
                          return (
                            <button
                              key={slotStr}
                              type="button"
                              onClick={() => {
                                if (isSelected) {
                                  setTournSlots(tournSlots.filter(x => x !== slotStr));
                                } else {
                                  setTournSlots([...tournSlots, slotStr]);
                                }
                              }}
                              className={`py-1 rounded text-[8px] border font-mono transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold'
                                  : 'bg-slate-950 border-white/5 text-slate-500 hover:border-white/10'
                              }`}
                            >
                              {startHour.split(' ')[0]} - {endHour}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                     <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Entry Fee (₹)</label>
                      <input
                        type="number"
                        required
                        placeholder="e.g. 100"
                        value={tournFee}
                        onChange={(e) => setTournFee(e.target.value)}
                        className="w-full bg-[#030712] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Reg Deadline</label>
                        <input
                          type="date"
                          required
                          value={tournRegEndDate}
                          onChange={(e) => setTournRegEndDate(e.target.value)}
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">Status</label>
                        <select
                          value={tournStatus}
                          onChange={(e) => setTournStatus(e.target.value as any)}
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-2">
                      <button
                        type="submit"
                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer ${
                          editingTournament
                            ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md shadow-amber-500/10'
                            : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-md shadow-emerald-500/10'
                        }`}
                      >
                        {editingTournament ? "Update Tournament" : "Publish Tournament"}
                      </button>
                      {editingTournament && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTournament(null);
                            setTournTitle("");
                            setTournDesc("");
                            setTournStartDate("");
                            setTournEndDate("");
                            setTournCourts(["court-a"]);
                            setTournSlots([]);
                            setTournFee("");
                            setTournRegEndDate("");
                            setTournStatus("upcoming");
                          }}
                          className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer border border-white/5"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Tournament List Panel */}
              <div className={`${isOwner ? "lg:col-span-2" : "lg:col-span-3"} space-y-4`}>
                {tournaments.length === 0 ? (
                  <div className="text-center py-20 text-slate-500 bg-slate-900/40 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-4">
                    <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <div>
                      <h3 className="text-white font-bold text-sm">No Tournaments Published</h3>
                      <p className="text-[11px] max-w-xs mx-auto mt-1">There are no tournaments currently scheduled. Check back later!</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {tournaments.map((t) => {
                      const courtNames = t.courts?.map((cid: string) => COURTS.find(c => c.id === cid)?.name || cid).join(', ') || 'N/A';
                      const alreadyApplied = t.registrations.some((r: any) => r.email.toLowerCase() === (userProfile?.email || formData.email).toLowerCase());
                      
                      return (
                        <div key={t._id} className="bg-slate-900/60 rounded-xl border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all relative overflow-hidden animate-fade-in">
                          {/* Banner Image */}
                          <div className="h-28 w-full relative overflow-hidden bg-slate-950">
                            <img
                              src={t.image || 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop'}
                              alt={t.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/10 to-transparent"></div>
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                            <div className="space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className="text-sm font-bold text-white">{t.title}</h4>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                    <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                      {courtNames}
                                    </span>
                                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                                      t.status === 'completed'
                                        ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                        : t.status === 'ongoing'
                                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                                        : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                                    }`}>
                                      {t.status || 'upcoming'}
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-1">
                                  <span className="text-xs font-bold text-emerald-400 bg-slate-950 border border-white/5 px-2.5 py-1 rounded-xl">
                                    Entry: ₹{t.entryFee}
                                  </span>
                                  {t.registrationEndDate && (
                                    <span className="text-[8px] text-slate-500 font-mono">
                                      Deadline: {t.registrationEndDate}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{t.description}</p>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] border-y border-white/5 py-2.5 text-slate-300">
                                <div>
                                  <span className="text-slate-500 block mb-0.5 font-semibold">Date Range</span>
                                  <span className="font-bold font-mono text-slate-200">{t.startDate} to {t.endDate}</span>
                                </div>
                                <div>
                                  <span className="text-slate-500 block mb-0.5 font-semibold">Selected Slots ({t.slots?.length || 0})</span>
                                  <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto pr-1">
                                    {t.slots?.map((s: string) => (
                                      <span key={s} className="text-[9px] bg-slate-950 px-1.5 py-0.5 rounded text-slate-300 border border-white/5 font-mono">
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Registered Player details (Only visible to Owner) */}
                              {isOwner && (
                                <div className="pt-3 border-t border-white/5 space-y-2">
                                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                                    Registered Applicants ({t.registrations.length})
                                  </h5>
                                  {t.registrations.length === 0 ? (
                                    <p className="text-[10px] text-slate-500 italic">No registrations yet.</p>
                                  ) : (
                                    <div className="max-h-36 overflow-y-auto space-y-1.5 no-scrollbar pr-1">
                                      {t.registrations.map((reg: any, idx: number) => (
                                        <div key={idx} className="bg-slate-950/60 p-2 rounded-lg border border-white/5 flex items-center justify-between text-[10px]">
                                          <div className="flex flex-col">
                                            <span className="font-bold text-white">{reg.name}</span>
                                            <span className="text-slate-400 font-mono">{reg.email}</span>
                                          </div>
                                          <span className="text-slate-300 font-mono">{reg.phone}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Action Button: Visible for non-owner users */}
                            {!isOwner && (
                              <div className="mt-4 pt-3 border-t border-white/5 flex justify-end items-center">
                                {alreadyApplied ? (
                                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl">
                                    ✓ Registered
                                  </span>
                                ) : t.status === 'completed' ? (
                                  <span className="text-xs font-bold text-slate-500 bg-slate-500/10 border border-white/5 px-3 py-1 rounded-xl">
                                    Tournament Completed
                                  </span>
                                ) : t.registrationEndDate && (new Date().toISOString().split('T')[0] > t.registrationEndDate) ? (
                                  <span className="text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-xl">
                                    Registration Closed
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleApplyTournament(t._id)}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                                  >
                                    Apply/Register
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Owner specific edit card footer action */}
                            {isOwner && (
                              <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                                <span className="text-[10px] text-slate-500">
                                  Created: {new Date(t.createdAt).toLocaleDateString()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingTournament(t);
                                    setTournTitle(t.title);
                                    setTournDesc(t.description);
                                    setTournStartDate(t.startDate);
                                    setTournEndDate(t.endDate);
                                    setTournCourts(t.courts || ["court-a"]);
                                    setTournSlots(t.slots || []);
                                    setTournFee(String(t.entryFee));
                                    setTournImage(t.image || "");
                                    setTournRegEndDate(t.registrationEndDate || "");
                                    setTournStatus(t.status || "upcoming");
                                  }}
                                  className="text-[10px] font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer border border-amber-500/20 px-2 py-1 rounded bg-amber-500/5 hover:bg-amber-500/10"
                                >
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  Edit Tournament
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Bar */}
      {selectedSlots.length > 0 && (!isOwner || ownerViewMode === "user") && activeTab === "book" && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-white/10 px-4 py-3.5 shadow-2xl flex items-center justify-between animate-in slide-in-from-bottom duration-300">
          <div>
            <div className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">
              {(() => {
                const courts = Array.from(new Set(selectedSlots.map(item => item.split('|')[0])));
                return courts.map(cid => COURTS.find(c => c.id === cid)?.name.split(' ')[1] || cid).join(', ');
              })()}
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5">
              {selectedSlots.length} Slot{selectedSlots.length > 1 ? 's' : ''} Selected
            </div>
            <div className="text-xs font-bold text-emerald-400 mt-0.5">
              Total: ₹{selectedSlots.reduce((acc, item) => { const [cId, _] = item.split('|'); return acc + getCourtPrice(cId); }, 0)}
            </div>
          </div>
          <button
            onClick={() => setShowMobileCheckout(true)}
            className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 px-5 py-2.5 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            Book Now
          </button>
        </div>
      )}

      {/* Mobile Swipe-up Booking Sheet */}
      {showMobileCheckout && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-200">
          <div className="w-full bg-slate-900 border-t border-white/10 rounded-t-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl animate-in slide-in-from-bottom-full duration-300 relative">
            <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-2"></div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                <h2 className="text-base font-bold text-white">Review & Confirm</h2>
              </div>
              <div className="flex items-center gap-2">
                {/* Add More — collapses sheet back to sticky bar */}
                <button
                  type="button"
                  onClick={() => setShowMobileCheckout(false)}
                  className="text-[10px] font-bold text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 rounded-lg cursor-pointer hover:bg-emerald-500/20 transition-all flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Add More
                </button>
                <button
                  type="button"
                  onClick={() => setShowMobileCheckout(false)}
                  className="text-slate-400 hover:text-white p-1 bg-white/5 rounded-full"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="bg-slate-950/50 p-4 rounded-xl space-y-2.5 border border-white/5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Date</span>
                <span className="font-mono text-white font-semibold">{selectedDate}</span>
              </div>
              <div className="h-px bg-white/5 my-1"></div>
              <div className="space-y-2">
                <span className="text-slate-400 block mb-0.5">Selected Courts & Slots</span>
                {(() => {
                  const slotsByCourt: Record<string, string[]> = {};
                  selectedSlots.forEach((item) => {
                    const [cId, slotStr] = item.split('|');
                    if (!slotsByCourt[cId]) slotsByCourt[cId] = [];
                    slotsByCourt[cId].push(slotStr);
                  });

                  return Object.keys(slotsByCourt).map((cId) => {
                    const courtName = COURTS.find(c => c.id === cId)?.name || cId;
                    const courtPrice = getCourtPrice(cId);
                    return (
                      <div key={cId} className="bg-slate-900/60 p-2 rounded-lg border border-white/5 space-y-1.5">
                        <div className="flex justify-between font-bold text-white text-[9px]">
                          <span>{courtName}</span>
                          <span className="text-emerald-400">₹{courtPrice}/hr</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {slotsByCourt[cId].map((slot) => (
                            <span
                              key={slot}
                              className="inline-flex items-center gap-1 text-[8px] font-mono bg-slate-950 pl-1.5 pr-0.5 py-0.5 rounded text-emerald-400 border border-emerald-500/10"
                            >
                              {slot.split(' - ')[0]}
                              <button
                                type="button"
                                onClick={() => removeSlot(`${cId}|${slot}`)}
                                className="text-red-400 hover:text-red-300 font-bold text-[10px] leading-none cursor-pointer"
                                title="Remove"
                              >×</button>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
              <div className="h-px bg-white/5 my-1.5"></div>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-white">Total Amount</span>
                <span className="font-extrabold text-emerald-400">
                  ₹{selectedSlots.reduce((acc, item) => { const [cId, _] = item.split('|'); return acc + getCourtPrice(cId); }, 0)}
                </span>
              </div>
            </div>

            {isLoggedIn ? (
              <form
                onSubmit={(e) => {
                  handleBookingSubmit(e);
                  setShowMobileCheckout(false);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="johndoe@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-3 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
                >
                  Confirm Booking
                </button>
              </form>
            ) : (
              <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 text-center flex flex-col items-center justify-center gap-3">
                <div className="bg-emerald-500/10 p-3 rounded-full border border-emerald-500/20 text-emerald-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Authentication Required</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Please sign in to proceed with booking your court slots.</p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/login?redirect=/")}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/10 cursor-pointer mt-2"
                >
                  Sign In to Book
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && lastBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Top graphic bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 to-green-500"></div>

            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">Booking Confirmed!</h3>
                <p className="text-xs text-slate-400 mt-1">Get ready to hit the courts. Details sent to your email.</p>
              </div>

              <div className="bg-slate-950 border border-white/5 w-full rounded-xl p-4 text-left text-xs space-y-2.5 font-sans">
                <div className="flex justify-between">
                  <span className="text-slate-500">Booking ID</span>
                  <span className="font-mono font-bold text-white">{lastBooking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Court</span>
                  <span className="font-bold text-white">{(COURTS.find((c) => c.id === lastBooking.court) || COURTS[0]).name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <span className="font-bold text-white">{lastBooking.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Player</span>
                  <span className="font-bold text-white">{lastBooking.name}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">Slots</span>
                  <span className="font-bold text-white text-right font-mono max-w-[200px] overflow-hidden whitespace-nowrap overflow-ellipsis">
                    {lastBooking.slots.join(", ")}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setActiveTab("my-bookings");
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                View My Bookings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950/60 py-6 mt-10">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-500 space-y-2">
          <p>© 2026 Smash Spot. All rights reserved.</p>
          <p>Designed for responsive web & mobile experiences.</p>
        </div>
      </footer>
    </div>
  );
}
