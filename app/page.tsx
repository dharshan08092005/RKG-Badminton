"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { COURTS, Booking } from "@/lib/constants";
import SiteHeader from "./components/SiteHeader";
import DatePicker from "./components/DatePicker";
import CourtSelector from "./components/CourtSelector";
import SlotGrid from "./components/SlotGrid";
import BookingCart from "./components/BookingCart";
import MobileStickyBar from "./components/MobileStickyBar";
import MobileCheckoutSheet from "./components/MobileCheckoutSheet";
import SuccessModal from "./components/SuccessModal";
import MyBookingsTab from "./components/MyBookingsTab";
import TournamentsTab from "./components/TournamentsTab";
import OwnerDashboard from "./components/OwnerDashboard";

export default function Home() {
  const router = useRouter();

  // Navigation tab
  const [activeTab, setActiveTab] = useState<"book" | "my-bookings" | "tournaments">("book");

  // Date selection state
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [datesList, setDatesList] = useState<{ dayName: string; dayNum: string; fullDate: string }[]>([]);
  const [calendarViewDate, setCalendarViewDate] = useState<{ year: number; month: number }>({
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
  });

  // Selected court & slots
  const [selectedCourt, setSelectedCourt] = useState<string>("court-a");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);

  // Dynamic time slots state
  const [timeSlots, setTimeSlots] = useState<{ time: string; type: "standard" | "member" | "disabled" }[]>([]);

  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<{ name: string; email: string } | null>(null);
  const isOwner = isLoggedIn && !!userProfile?.email?.toLowerCase().includes("owner");
  const isMember = isLoggedIn && (!!userProfile?.email?.toLowerCase().includes("member") || isOwner);

  // User form data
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

  // Mobile drawer & cart edit state
  const [showMobileCheckout, setShowMobileCheckout] = useState<boolean>(false);
  const [cartEditMode, setCartEditMode] = useState<boolean>(false);

  // Owner dashboard form states
  const [newSlotStart, setNewSlotStart] = useState("08:00 AM");
  const [newSlotEnd, setNewSlotEnd] = useState("09:00 AM");
  const [newSlotType, setNewSlotType] = useState<"standard" | "member" | "disabled">("standard");

  // Format helper: YYYY-MM-DD
  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const date = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${date}`;
  };

  // Initialize dates and initial data load
  useEffect(() => {
    const list = [];
    const today = new Date();

    setSelectedDate(formatDate(today));
    setCalendarViewDate({ year: today.getFullYear(), month: today.getMonth() });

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
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setBookings(data.data);
          localStorage.setItem("rkg-badminton-bookings", JSON.stringify(data.data));
        }
      })
      .catch((err) => console.error("Error fetching bookings from API:", err));

    // Fetch custom pricing rules
    fetch("/api/prices")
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

      fetch("/api/bookings")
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

  // Poll bookings in background for real-time updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetch("/api/bookings")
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
    fetch("/api/tournaments")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setTournaments(data.data);
        }
      })
      .catch((err) => console.error("Error fetching tournaments:", err));
  }, []);

  // Poll tournaments in background every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetch("/api/tournaments")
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

  // Poll resolved slots for user view every 5 seconds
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

  // Fetch resolved slots for owner dashboard when configuration filters change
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

  // Poll resolved slots for owner dashboard every 5 seconds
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

  // Determine real booked slots for the selected date and court
  const getUnavailableSlots = (dateStr: string, courtId: string): Set<string> => {
    const unavailable = new Set<string>();
    bookings.forEach((b) => {
      if (b.date === dateStr && b.court === courtId) {
        b.slots.forEach((s) => unavailable.add(s));
      }
    });
    return unavailable;
  };

  const unavailableSlots = getUnavailableSlots(selectedDate, selectedCourt);

  const getCourtPrice = (courtId: string): number => {
    if (courtPrices[courtId] !== undefined) {
      return courtPrices[courtId];
    }
    if (courtPrices["all"] !== undefined) {
      return courtPrices["all"];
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
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courtId: targetCourt, price: priceNum }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCourtPrices(data.data);
        setCustomPriceInput("");
        alert(`Successfully updated price for ${applyAllCourts ? "All Courts" : COURTS.find((c) => c.id === selectedCourt)?.name} to ₹${priceNum}`);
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
    if (unavailableSlots.has(slot)) return;

    const slotObj = timeSlots.find((s) => s.time === slot);
    if (slotObj?.type === "member" && !isMember) {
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
    if (updated.length === 0) setShowMobileCheckout(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAddOrUpdateSlot = async (time: string, type: "standard" | "member" | "disabled") => {
    const targetDate = applyEveryday ? "everyday" : selectedDate;
    const targetCourt = applyAllCourts ? "all" : selectedCourt;
    try {
      const res = await fetch("/api/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ time, type, court: targetCourt, date: targetDate }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setConfigureSlots(data.data);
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
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success && data.data) {
        setConfigureSlots(data.data);
        setSelectedSlots((prev) => prev.filter((s) => s !== time));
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
      const url = "/api/tournaments";
      const method = editingTournament ? "PUT" : "POST";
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
        status: tournStatus,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
    const name = userProfile?.name || formData.name;
    const email = userProfile?.email || formData.email;
    const phone = formData.phone;

    if (!name || !email || !phone) {
      alert("Please fill in your Name, Email, and Phone under the Contact Information form to apply.");
      return;
    }

    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "apply",
          tournamentId,
          name,
          email,
          phone,
        }),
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

    const slotsByCourt: Record<string, string[]> = {};
    selectedSlots.forEach((item) => {
      const [cId, slotStr] = item.split("|");
      if (!slotsByCourt[cId]) slotsByCourt[cId] = [];
      slotsByCourt[cId].push(slotStr);
    });

    const items = Object.keys(slotsByCourt).map((cId) => ({
      court: cId,
      slots: slotsByCourt[cId],
      totalPrice: slotsByCourt[cId].length * getCourtPrice(cId),
    }));

    const totalBookingPrice = items.reduce((acc, it) => acc + it.totalPrice, 0);

    const bookingPayload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      date: selectedDate,
      items,
      totalPrice: totalBookingPrice,
      createdAt: new Date().toISOString(),
    };

    fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingPayload),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          fetch("/api/bookings")
            .then((r) => r.json())
            .then((d) => d.success && d.data && setBookings(d.data));

          const savedBooking = resData.data;
          setLastBooking({
            ...savedBooking,
            court: items.map((it) => COURTS.find((c) => c.id === it.court)?.name || it.court).join(", "),
            slots: items.flatMap((it) => it.slots),
            totalPrice: totalBookingPrice,
          });
          setShowSuccessModal(true);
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
        method: "DELETE",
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
      {/* Site Header */}
      <SiteHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isLoggedIn={isLoggedIn}
        userProfile={userProfile}
        bookingsCount={bookings.length}
        onLogout={handleLogout}
        onSignIn={() => router.push("/login?redirect=/")}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-1 flex flex-col gap-6">
        {/* Book Court Tab */}
        {activeTab === "book" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left Columns: Owner Dashboard, Date Picker, Court Selector, Slots */}
            <div className={`${isOwner && ownerViewMode === "configure" ? "lg:col-span-3" : "lg:col-span-2"} space-y-6`}>
              {/* Owner Slot Management Dashboard */}
              {isOwner && (
                <OwnerDashboard
                  ownerViewMode={ownerViewMode}
                  setOwnerViewMode={setOwnerViewMode}
                  ownerConfigTab={ownerConfigTab}
                  setOwnerConfigTab={setOwnerConfigTab}
                  applyEveryday={applyEveryday}
                  setApplyEveryday={setApplyEveryday}
                  applyAllCourts={applyAllCourts}
                  setApplyAllCourts={setApplyAllCourts}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  selectedCourt={selectedCourt}
                  setSelectedCourt={setSelectedCourt}
                  configureSlots={configureSlots}
                  courtPrices={courtPrices}
                  customPriceInput={customPriceInput}
                  setCustomPriceInput={setCustomPriceInput}
                  newSlotStart={newSlotStart}
                  setNewSlotStart={setNewSlotStart}
                  newSlotEnd={newSlotEnd}
                  setNewSlotEnd={setNewSlotEnd}
                  newSlotType={newSlotType}
                  setNewSlotType={setNewSlotType}
                  onAddOrUpdateSlot={handleAddOrUpdateSlot}
                  onDeleteSlot={handleDeleteSlot}
                  onUpdatePrice={handleUpdatePrice}
                  getCourtPrice={getCourtPrice}
                />
              )}

              {/* User View Options: Date, Court, Slot Selection */}
              {(!isOwner || ownerViewMode === "user") && (
                <>
                  <DatePicker
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    setSelectedSlots={setSelectedSlots}
                    datesList={datesList}
                    calendarViewDate={calendarViewDate}
                    setCalendarViewDate={setCalendarViewDate}
                  />

                  <CourtSelector
                    selectedCourt={selectedCourt}
                    setSelectedCourt={setSelectedCourt}
                    getCourtPrice={getCourtPrice}
                  />

                  <SlotGrid
                    timeSlots={timeSlots}
                    selectedSlots={selectedSlots}
                    selectedCourt={selectedCourt}
                    unavailableSlots={unavailableSlots}
                    onSlotToggle={handleSlotToggle}
                  />
                </>
              )}
            </div>

            {/* Right Column: Desktop Booking Cart */}
            {(!isOwner || ownerViewMode === "user") && (
              <div className="hidden lg:block">
                <BookingCart
                  selectedSlots={selectedSlots}
                  selectedDate={selectedDate}
                  formData={formData}
                  isLoggedIn={isLoggedIn}
                  cartEditMode={cartEditMode}
                  setCartEditMode={setCartEditMode}
                  onRemoveSlot={removeSlot}
                  onInputChange={handleInputChange}
                  onSubmit={handleBookingSubmit}
                  getCourtPrice={getCourtPrice}
                  onSignIn={() => router.push("/login?redirect=/")}
                />
              </div>
            )}
          </div>
        )}

        {/* My Bookings Tab */}
        {activeTab === "my-bookings" && (
          <MyBookingsTab
            bookings={bookings}
            onCancel={cancelBooking}
            onGoBook={() => setActiveTab("book")}
          />
        )}

        {/* Tournaments Tab */}
        {activeTab === "tournaments" && (
          <TournamentsTab
            tournaments={tournaments}
            isOwner={isOwner}
            userEmail={userProfile?.email || formData.email}
            editingTournament={editingTournament}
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
            onPublish={handlePublishTournament}
            onApply={handleApplyTournament}
            onCancelEdit={() => {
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
            onStartEdit={(t) => {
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
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </main>

      {/* Mobile Sticky Bottom Bar */}
      {selectedSlots.length > 0 && (!isOwner || ownerViewMode === "user") && activeTab === "book" && (
        <MobileStickyBar
          selectedSlots={selectedSlots}
          getCourtPrice={getCourtPrice}
          onBookNow={() => setShowMobileCheckout(true)}
        />
      )}

      {/* Mobile Swipe-up Booking Sheet */}
      {showMobileCheckout && (
        <MobileCheckoutSheet
          selectedSlots={selectedSlots}
          selectedDate={selectedDate}
          formData={formData}
          isLoggedIn={isLoggedIn}
          getCourtPrice={getCourtPrice}
          onRemoveSlot={removeSlot}
          onInputChange={handleInputChange}
          onSubmit={handleBookingSubmit}
          onClose={() => setShowMobileCheckout(false)}
          onSignIn={() => router.push("/login?redirect=/")}
        />
      )}

      {/* Booking Success Modal */}
      {showSuccessModal && lastBooking && (
        <SuccessModal
          booking={lastBooking}
          onClose={() => {
            setShowSuccessModal(false);
            setActiveTab("my-bookings");
          }}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950/60 py-6 mt-10">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-500 space-y-2">
          <p>© 2026 Smash Spot. All rights reserved.</p>
          <p>Designed for responsive web &amp; mobile experiences.</p>
        </div>
      </footer>
    </div>
  );
}
