import React, { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetPublicBusiness, useGetPublicServices, useGetAvailableSlots, useCreatePublicBooking, getGetAvailableSlotsQueryKey } from "@workspace/api-client-react";
import { MapPin, Phone, Mail, Clock, ChevronLeft, ChevronRight, Calendar } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function pad(n: number) { return String(n).padStart(2, "0"); }

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function CalendarPicker({ value, onChange, minDate }: { value: string; onChange: (d: string) => void; minDate: string }) {
  const today = new Date();
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const days = getDaysInMonth(view.year, view.month);
  const firstDay = getFirstDayOfMonth(view.year, view.month);
  // Adjust so Monday = 0
  const offset = (firstDay + 6) % 7;

  const prevMonth = () => setView(v => {
    if (v.month === 0) return { year: v.year - 1, month: 11 };
    return { ...v, month: v.month - 1 };
  });
  const nextMonth = () => setView(v => {
    if (v.month === 11) return { year: v.year + 1, month: 0 };
    return { ...v, month: v.month + 1 };
  });

  const monthName = new Date(view.year, view.month, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 w-full max-w-xs">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><ChevronLeft className="h-4 w-4" /></button>
        <span className="text-sm font-semibold">{monthName}</span>
        <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: offset }).map((_, i) => <div key={`e-${i}`} />)}
        {Array.from({ length: days }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${view.year}-${pad(view.month + 1)}-${pad(day)}`;
          const isToday = dateStr === new Date().toISOString().split("T")[0];
          const isPast = dateStr < minDate;
          const isSelected = dateStr === value;
          return (
            <button
              key={day}
              disabled={isPast}
              onClick={() => onChange(dateStr)}
              className={`text-xs py-1.5 rounded-lg transition-colors font-medium ${
                isSelected ? "bg-primary text-primary-foreground"
                : isPast ? "text-gray-300 cursor-not-allowed"
                : isToday ? "bg-primary/10 text-primary hover:bg-primary/20"
                : "hover:bg-gray-100 text-foreground"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function PublicBookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();

  const [step, setStep] = useState<"service" | "datetime" | "details">("service");
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null);
  const [form, setForm] = useState({ customerName: "", customerEmail: "", customerPhone: "", notes: "" });

  const today = new Date().toISOString().split("T")[0];

  const { data: business, isLoading: bizLoading, error: bizError } = useGetPublicBusiness(slug!);
  const { data: services, isLoading: svcLoading } = useGetPublicServices(slug!);
  const { data: slots, isLoading: slotsLoading } = useGetAvailableSlots(
    slug!,
    { serviceId: selectedService ?? 0, date: selectedDate },
    { query: { enabled: !!selectedDate && !!selectedService, queryKey: getGetAvailableSlotsQueryKey(slug!, { serviceId: selectedService ?? 0, date: selectedDate }) } }
  );
  const createBooking = useCreatePublicBooking();

  if (bizLoading) return <div className="min-h-[100dvh] flex items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (bizError || !business) return (
    <div className="min-h-[100dvh] flex items-center justify-center text-center p-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Business not found</h1>
        <p className="text-muted-foreground">This booking page doesn't exist or has been removed.</p>
      </div>
    </div>
  );

  const selectedServiceData = services?.find(s => s.id === selectedService);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedSlot || !business) return;
    const booking = await createBooking.mutateAsync({
      data: {
        businessId: business.id,
        serviceId: selectedService,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone || undefined,
        notes: form.notes || undefined,
        bookingDate: selectedDate,
        startTime: selectedSlot.startTime,
      },
    });
    setLocation(`${basePath}/book/${slug}/confirm`, {
      state: { booking, business, service: selectedServiceData },
    });
  }

  const stepNum = step === "service" ? 1 : step === "datetime" ? 2 : 3;

  return (
    <div className="min-h-[100dvh] bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Business info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-foreground">{business.name}</h1>
          {business.industry && <p className="text-sm text-muted-foreground mt-0.5">{business.industry}</p>}
          {business.description && <p className="text-sm text-foreground/80 mt-3 leading-relaxed">{business.description}</p>}
          <div className="flex flex-wrap gap-4 mt-4">
            {business.address && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" />{business.address}</span>}
            {business.phone && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="h-3.5 w-3.5 shrink-0" />{business.phone}</span>}
            {business.email && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="h-3.5 w-3.5 shrink-0" />{business.email}</span>}
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {["Service", "Date & Time", "Your details"].map((label, i) => (
            <React.Fragment key={label}>
              <div className={`flex items-center gap-1.5 text-xs font-medium ${i + 1 <= stepNum ? "text-primary" : "text-muted-foreground"}`}>
                <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${i + 1 < stepNum ? "bg-primary text-primary-foreground" : i + 1 === stepNum ? "bg-primary text-primary-foreground" : "bg-gray-200 text-gray-500"}`}>{i + 1}</span>
                <span className="hidden sm:inline">{label}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-px ${i + 1 < stepNum ? "bg-primary" : "bg-gray-200"}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Service */}
        {step === "service" && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Choose a service</h2>
            {svcLoading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}</div>
            ) : (services ?? []).length === 0 ? (
              <p className="text-muted-foreground text-sm">No services available at this time.</p>
            ) : (
              <div className="space-y-3">
                {(services ?? []).map(s => (
                  <button
                    key={s.id}
                    onClick={() => { setSelectedService(s.id); setStep("datetime"); }}
                    className="w-full text-left bg-white border border-gray-200 hover:border-primary rounded-xl p-5 transition-all shadow-sm hover:shadow-md group"
                    data-testid={`service-${s.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{s.name}</h3>
                        {s.description && <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{s.description}</p>}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{s.durationMinutes} min</span>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-primary shrink-0">£{parseFloat(s.price).toFixed(2)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === "datetime" && selectedServiceData && (
          <div>
            <button onClick={() => setStep("service")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ChevronLeft className="h-4 w-4" /> Back to services
            </button>
            <div className="bg-white border border-gray-100 rounded-xl p-4 mb-5 shadow-sm">
              <p className="text-xs text-muted-foreground font-medium">Selected service</p>
              <p className="font-semibold text-foreground mt-0.5">{selectedServiceData.name}</p>
              <p className="text-xs text-muted-foreground">{selectedServiceData.durationMinutes} min · £{parseFloat(selectedServiceData.price).toFixed(2)}</p>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Pick a date</h2>
            <div className="flex flex-col sm:flex-row gap-6">
              <CalendarPicker value={selectedDate} onChange={(d) => { setSelectedDate(d); setSelectedSlot(null); }} minDate={today} />
              <div className="flex-1">
                {selectedDate ? (
                  <>
                    <h3 className="text-sm font-semibold text-foreground mb-3">{formatDate(selectedDate)}</h3>
                    {slotsLoading ? (
                      <div className="grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map(i => <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />)}</div>
                    ) : (slots ?? []).length === 0 ? (
                      <p className="text-sm text-muted-foreground">No available slots on this date.</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {(slots ?? []).map(slot => (
                          <button
                            key={slot.startTime}
                            disabled={!slot.available}
                            onClick={() => { setSelectedSlot(slot); setStep("details"); }}
                            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              slot.available
                                ? selectedSlot?.startTime === slot.startTime
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-white border border-gray-200 text-foreground hover:border-primary"
                                : "bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100 line-through"
                            }`}
                            data-testid={`slot-${slot.startTime}`}
                          >
                            {slot.startTime}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground pt-2">Select a date to see available times.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Customer details */}
        {step === "details" && selectedServiceData && selectedSlot && (
          <div>
            <button onClick={() => setStep("datetime")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 mb-5">
              <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">Booking summary</p>
              <p className="font-semibold text-foreground">{selectedServiceData.name}</p>
              <p className="text-sm text-muted-foreground">{formatDate(selectedDate)} · {selectedSlot.startTime} – {selectedSlot.endTime}</p>
              <p className="text-sm font-semibold text-primary mt-1">£{parseFloat(selectedServiceData.price).toFixed(2)}</p>
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Your details</h2>
            <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5">Full name *</label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                    placeholder="Jane Smith"
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    data-testid="customer-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Email address *</label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={e => setForm(f => ({ ...f, customerEmail: e.target.value }))}
                    placeholder="jane@example.com"
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    data-testid="customer-email-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Phone number</label>
                  <input
                    type="tel"
                    value={form.customerPhone}
                    onChange={e => setForm(f => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="07700 900123"
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-1.5">Notes <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Any special requests or information we should know..."
                    className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={createBooking.isPending}
                className="w-full bg-primary text-primary-foreground rounded-lg py-3 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
                data-testid="confirm-booking-btn"
              >
                {createBooking.isPending ? "Confirming..." : "Confirm booking"}
              </button>
              <p className="text-xs text-center text-muted-foreground">
                By booking, you agree to {business.name}'s cancellation policy.
              </p>
            </form>
          </div>
        )}
      </div>

      <footer className="text-center py-8 text-xs text-muted-foreground">
        Powered by <a href="/" className="text-primary hover:underline font-medium">BooklyAI</a>
      </footer>
    </div>
  );
}
