import React, { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetPublicBusiness,
  useGetPublicServices,
  useGetAvailableSlots,
  useCreatePublicBooking,
  getGetAvailableSlotsQueryKey,
} from "@workspace/api-client-react";
import type { Service } from "@workspace/api-client-react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronLeft,
  ChevronRight,
  Calendar,
  AlertCircle,
  CalendarX,
  Ban,
  CheckCircle2,
  CreditCard,
} from "lucide-react";
import ChatWidget from "@/components/chat-widget";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─── Zod schema for step 3 ─────────────────────────────────────────────────

const detailsSchema = z.object({
  customerName: z
    .string()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long"),
  customerEmail: z
    .string()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
  customerPhone: z
    .string()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  notes: z
    .string()
    .max(500, "Notes must be under 500 characters")
    .optional()
    .or(z.literal("")),
});

type DetailsForm = z.infer<typeof detailsSchema>;

// ─── Helpers ───────────────────────────────────────────────────────────────

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateShort(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function nowMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

// ─── Calendar ─────────────────────────────────────────────────────────────

function CalendarPicker({
  value,
  onChange,
  minDate,
}: {
  value: string;
  onChange: (d: string) => void;
  minDate: string;
}) {
  const today = new Date();
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const days = new Date(view.year, view.month + 1, 0).getDate();
  const rawFirst = new Date(view.year, view.month, 1).getDay();
  const offset = (rawFirst + 6) % 7;

  const prevMonth = () =>
    setView((v) =>
      v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 },
    );
  const nextMonth = () =>
    setView((v) =>
      v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 },
    );

  const monthLabel = new Date(view.year, view.month, 1).toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 w-full">
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
        <button
          type="button"
          onClick={nextMonth}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: offset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: days }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${view.year}-${pad(view.month + 1)}-${pad(day)}`;
          const isPast = dateStr < minDate;
          const isToday = dateStr === minDate;
          const isSelected = dateStr === value;

          return (
            <button
              key={day}
              type="button"
              disabled={isPast}
              onClick={() => onChange(dateStr)}
              className={[
                "text-xs py-2 rounded-lg transition-colors font-medium",
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : isPast
                    ? "text-gray-300 cursor-not-allowed"
                    : isToday
                      ? "ring-1 ring-primary text-primary hover:bg-primary/10"
                      : "hover:bg-gray-100 text-foreground",
              ]
                .filter(Boolean)
                .join(" ")}
              data-testid={`cal-day-${dateStr}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Empty / error states ──────────────────────────────────────────────────

function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl py-10 px-6 text-center shadow-sm">
      <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-muted mb-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="font-semibold text-foreground mb-1">{title}</p>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function ErrorBanner({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 mb-4">
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
      <p className="text-sm flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="text-red-500 hover:text-red-700 text-xs font-medium">
          Dismiss
        </button>
      )}
    </div>
  );
}

// ─── Step indicator ────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  const steps = ["Service", "Date & Time", "Your details"];
  return (
    <div className="flex items-center gap-1 mb-6">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const active = n === step;
        return (
          <React.Fragment key={label}>
            <div
              className={`flex items-center gap-1.5 text-xs font-medium ${active || done ? "text-primary" : "text-muted-foreground"}`}
            >
              <span
                className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "bg-primary text-primary-foreground"
                      : "bg-gray-200 text-gray-400"
                }`}
              >
                {done ? <CheckCircle2 className="h-3 w-3" /> : n}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-px transition-colors ${done ? "bg-primary" : "bg-gray-200"}`} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Service card ──────────────────────────────────────────────────────────

function ServiceCard({
  service,
  depositRequired,
  depositAmount,
  onSelect,
}: {
  service: Service;
  depositRequired?: boolean;
  depositAmount?: string | null;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full text-left bg-white border border-gray-200 hover:border-primary hover:shadow-md rounded-xl p-5 transition-all group"
      data-testid={`service-${service.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
            {service.name}
          </h3>
          {service.description && (
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{service.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {service.durationMinutes} min
            </span>
            {depositRequired && depositAmount && parseFloat(depositAmount) > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                <CreditCard className="h-3 w-3" />
                £{parseFloat(depositAmount).toFixed(2)} deposit
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <span className="text-xl font-bold text-primary">
            £{parseFloat(service.price).toFixed(2)}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── Field error ───────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1 text-xs text-red-600 mt-1.5">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────

export default function PublicBookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  const { data: business, isLoading: bizLoading, error: bizError } = useGetPublicBusiness(slug!);
  const { data: services, isLoading: svcLoading } = useGetPublicServices(slug!);
  const {
    data: slots,
    isLoading: slotsLoading,
    isFetching: slotsFetching,
  } = useGetAvailableSlots(
    slug!,
    { serviceId: selectedService?.id ?? 0, date: selectedDate },
    {
      query: {
        enabled: !!selectedDate && !!selectedService,
        queryKey: getGetAvailableSlotsQueryKey(slug!, {
          serviceId: selectedService?.id ?? 0,
          date: selectedDate,
        }),
      },
    },
  );

  const createBooking = useCreatePublicBooking();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DetailsForm>({
    resolver: zodResolver(detailsSchema),
  });

  const isToday = selectedDate === today;
  const currentMinutes = nowMinutes();
  const visibleSlots = (slots ?? []).filter(
    (s) => !isToday || toMinutes(s.startTime) > currentMinutes,
  );

  const slotsAvailable = visibleSlots.filter((s) => s.available);
  const isClosed = !!selectedDate && !slotsLoading && !slotsFetching && (slots ?? []).length === 0;
  const isFullyBooked =
    !!selectedDate && !slotsLoading && !slotsFetching && (slots ?? []).length > 0 && slotsAvailable.length === 0;

  async function onSubmit(data: DetailsForm) {
    if (!selectedService || !selectedDate || !selectedSlot || !business) return;
    setSubmitError(null);

    try {
      const result = await createBooking.mutateAsync({
        data: {
          businessId: business.id,
          serviceId: selectedService.id,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone || undefined,
          notes: data.notes || undefined,
          bookingDate: selectedDate,
          startTime: selectedSlot.startTime,
        },
      });

      // If deposit required, redirect to Stripe Checkout
      const checkoutUrl = (result as any).checkoutUrl as string | null | undefined;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }

      setLocation(`${basePath}/book/${slug}/confirm`, {
        state: { booking: result, business, service: selectedService },
      });
    } catch (err: any) {
      const code = err?.response?.data?.error ?? err?.data?.error;
      const msg = err?.response?.data?.message ?? err?.data?.message;

      if (code === "SLOT_TAKEN") {
        setSubmitError(
          msg ?? "This time slot was just taken by someone else. Please go back and choose another time.",
        );
        setSelectedSlot(null);
        setStep(2);
      } else if (code === "VALIDATION_ERROR") {
        setSubmitError("Some details weren't valid. Please check your entries and try again.");
      } else if (code === "PAYMENT_UNAVAILABLE") {
        setSubmitError(
          msg ?? "Unable to start payment checkout. Please try again or contact the business.",
        );
      } else {
        setSubmitError(
          msg ?? "Something went wrong. Please check your connection and try again.",
        );
      }
    }
  }

  // ─── Loading / error screens ──────────────────────────────────────────

  if (bizLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          <p className="text-sm text-muted-foreground">Loading booking page…</p>
        </div>
      </div>
    );
  }

  if (bizError || !business) {
    return (
      <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-100 py-4 px-4">
          <div className="max-w-2xl mx-auto">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center px-4 py-12 text-center">
          <div className="max-w-sm">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-red-100 mb-4">
              <Ban className="h-6 w-6 text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-foreground mb-2">Booking page not found</h1>
            <p className="text-sm text-muted-foreground">
              This link may have expired or the business is no longer taking bookings online.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const depositRequired = (business as any).depositRequired as boolean | undefined;
  const depositAmount = (business as any).depositAmount as string | null | undefined;

  // ─── Page ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-[100dvh] bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-100 py-3 px-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-8">

        {/* Business card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <h1 className="text-xl font-bold text-foreground">{business.name}</h1>
          {business.industry && (
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">{business.industry}</p>
          )}
          {business.description && (
            <p className="text-sm text-foreground/80 mt-2 leading-relaxed">{business.description}</p>
          )}
          <div className="flex flex-wrap gap-3 mt-3">
            {business.address && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                {business.address}
              </span>
            )}
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                {business.phone}
              </a>
            )}
            {business.email && (
              <a
                href={`mailto:${business.email}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                {business.email}
              </a>
            )}
          </div>
        </div>

        {/* Step indicator */}
        <StepIndicator step={step} />

        {/* Global error banner */}
        {submitError && (
          <ErrorBanner message={submitError} onDismiss={() => setSubmitError(null)} />
        )}

        {/* ── Step 1: Service selection ──────────────────────────────────── */}
        {step === 1 && (
          <div data-testid="step-service">
            <h2 className="text-lg font-semibold text-foreground mb-4">Choose a service</h2>

            {svcLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 bg-white border border-gray-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (services ?? []).length === 0 ? (
              <EmptyState
                icon={CalendarX}
                title="No services available"
                body="This business hasn't added any bookable services yet. Please check back later or contact them directly."
              />
            ) : (
              <div className="space-y-3">
                {(services ?? []).map((s) => (
                  <ServiceCard
                    key={s.id}
                    service={s}
                    depositRequired={depositRequired}
                    depositAmount={depositAmount}
                    onSelect={() => {
                      setSelectedService(s);
                      setSelectedDate("");
                      setSelectedSlot(null);
                      setStep(2);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Step 2: Date & time ────────────────────────────────────────── */}
        {step === 2 && selectedService && (
          <div data-testid="step-datetime">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to services
            </button>

            <div className="bg-white border border-gray-100 rounded-xl p-4 mb-5 shadow-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground font-medium">Selected service</p>
                <p className="font-semibold text-foreground truncate mt-0.5">{selectedService.name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedService.durationMinutes} min · £{parseFloat(selectedService.price).toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-medium text-primary hover:underline shrink-0"
              >
                Change
              </button>
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-4">Pick a date and time</h2>

            <div className="grid sm:grid-cols-[auto_1fr] gap-5 items-start">
              <div className="sm:w-[260px]">
                <CalendarPicker
                  value={selectedDate}
                  onChange={(d) => {
                    setSelectedDate(d);
                    setSelectedSlot(null);
                    setSubmitError(null);
                  }}
                  minDate={today}
                />
              </div>

              <div className="min-h-[160px]">
                {!selectedDate ? (
                  <div className="bg-white border border-gray-100 rounded-xl p-6 text-center h-full flex flex-col items-center justify-center">
                    <Calendar className="h-8 w-8 text-muted-foreground/40 mb-2" />
                    <p className="text-sm text-muted-foreground">Select a date to see available times</p>
                  </div>
                ) : slotsLoading || slotsFetching ? (
                  <div>
                    <div className="h-4 w-32 bg-gray-100 rounded animate-pulse mb-3" />
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  </div>
                ) : isClosed ? (
                  <EmptyState
                    icon={CalendarX}
                    title="Closed this day"
                    body="This business is not open on the selected day. Please choose a different date."
                  />
                ) : isFullyBooked ? (
                  <EmptyState
                    icon={CalendarX}
                    title="Fully booked"
                    body="All slots are taken for this date. Please try a different day."
                  />
                ) : visibleSlots.length === 0 && selectedDate === today ? (
                  <EmptyState
                    icon={Clock}
                    title="No more slots today"
                    body="All remaining slots for today have passed. Please choose tomorrow or another date."
                  />
                ) : (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      {formatDateShort(selectedDate)} — {slotsAvailable.length} slot{slotsAvailable.length !== 1 ? "s" : ""} available
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {visibleSlots.map((slot) => {
                        const isSelected =
                          selectedSlot?.startTime === slot.startTime;
                        return (
                          <button
                            key={slot.startTime}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSubmitError(null);
                            }}
                            className={[
                              "text-xs font-semibold py-2.5 rounded-xl transition-all border",
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                : slot.available
                                  ? "bg-white border-gray-200 text-foreground hover:border-primary hover:text-primary"
                                  : "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            data-testid={`slot-${slot.startTime}`}
                          >
                            {slot.startTime}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {selectedSlot && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
                  data-testid="continue-to-details-btn"
                >
                  Continue — {selectedSlot.startTime}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Step 3: Customer details ───────────────────────────────────── */}
        {step === 3 && selectedService && selectedDate && selectedSlot && (
          <div data-testid="step-details">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>

            {/* Booking summary */}
            <div className="bg-white border border-gray-100 rounded-xl p-4 mb-5 shadow-sm space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Your booking
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Service</span>
                <span className="font-semibold text-foreground">{selectedService.name}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Date</span>
                <span className="font-semibold text-foreground">{formatDate(selectedDate)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Time</span>
                <span className="font-semibold text-foreground">{selectedSlot.startTime}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="font-semibold text-primary">
                  £{parseFloat(selectedService.price).toFixed(2)}
                </span>
              </div>
              {depositRequired && depositAmount && parseFloat(depositAmount) > 0 && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 bg-amber-50 rounded-lg p-2.5">
                  <CreditCard className="h-4 w-4 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800">
                    A deposit of <span className="font-semibold">£{parseFloat(depositAmount).toFixed(2)}</span> is required to confirm this booking. You'll be redirected to a secure checkout page.
                  </p>
                </div>
              )}
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-4">Your details</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Full name *
                </label>
                <input
                  type="text"
                  {...register("customerName")}
                  placeholder="Jane Smith"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  data-testid="customer-name-input"
                />
                <FieldError message={errors.customerName?.message} />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Email address *
                </label>
                <input
                  type="email"
                  {...register("customerEmail")}
                  placeholder="jane@example.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  data-testid="customer-email-input"
                />
                <FieldError message={errors.customerEmail?.message} />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Phone number <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <input
                  type="tel"
                  {...register("customerPhone")}
                  placeholder="+44 7700 900000"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  data-testid="customer-phone-input"
                />
                <FieldError message={errors.customerPhone?.message} />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Notes <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <textarea
                  {...register("notes")}
                  rows={3}
                  placeholder="Anything the business should know..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
                  data-testid="customer-notes-input"
                />
                <FieldError message={errors.notes?.message} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 mt-2"
                data-testid="confirm-booking-btn"
              >
                {isSubmitting
                  ? "Processing..."
                  : depositRequired && depositAmount && parseFloat(depositAmount) > 0
                    ? `Pay £${parseFloat(depositAmount).toFixed(2)} deposit`
                    : "Confirm booking"}
              </button>

              <p className="text-center text-xs text-muted-foreground">
                By booking you agree to the cancellation policy. You'll receive a confirmation email.
              </p>
            </form>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground py-6">
        Powered by{" "}
        <a href="/" className="text-primary hover:underline font-medium">
          BooklyAI
        </a>
      </p>

      {/* AI Booking Assistant */}
      <ChatWidget businessId={business.id} businessName={business.name} />
    </div>
  );
}
