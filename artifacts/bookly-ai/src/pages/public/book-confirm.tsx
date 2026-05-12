import React from "react";
import { useParams, useLocation, Link } from "wouter";
import { CheckCircle, Calendar, Clock, MapPin, Mail, ArrowRight, User } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function BookingConfirmPage() {
  const { slug } = useParams<{ slug: string }>();
  const [location] = useLocation();
  const state = (location as any).state as any;

  const booking = state?.booking;
  const business = state?.business;
  const service = state?.service;

  // Fallback if navigated to directly without state
  if (!booking) {
    return (
      <div className="min-h-[100dvh] bg-gray-50 font-sans flex flex-col">
        <header className="bg-white border-b border-gray-100 py-4 px-4">
          <div className="max-w-2xl mx-auto">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Booking confirmed</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Your appointment has been confirmed. Check your email for details.
            </p>
            {slug && (
              <Link href={`/book/${slug}`}>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline cursor-pointer">
                  <ArrowRight className="h-4 w-4" />
                  Book another appointment
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-2xl mx-auto">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* Hero */}
          <div className="bg-primary px-8 py-10 text-center">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/20 mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Booking confirmed!</h1>
            <p className="text-primary-foreground/80 mt-2 text-sm max-w-sm mx-auto">
              {business?.name
                ? `You're all set at ${business.name}. We look forward to seeing you.`
                : "Your appointment has been confirmed."}
            </p>
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-5">
              Appointment details
            </h2>

            <div className="space-y-4">
              {/* Service */}
              {service && (
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{service.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {service.durationMinutes} min
                      {service.price && ` · £${parseFloat(service.price).toFixed(2)}`}
                    </p>
                  </div>
                </div>
              )}

              {/* Date & time */}
              {booking.bookingDate && (
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{formatDate(booking.bookingDate)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {booking.startTime} – {booking.endTime}
                    </p>
                  </div>
                </div>
              )}

              {/* Location */}
              {business?.address && (
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{business.address}</p>
                  </div>
                </div>
              )}

              {/* Customer name */}
              {booking.customerName && (
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{booking.customerName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{booking.customerEmail}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Reference & status */}
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Reference</span>
                <span className="font-mono text-sm font-semibold text-foreground">
                  #{String(booking.id).padStart(6, "0")}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-green-200">
                  <CheckCircle className="h-3 w-3" />
                  Confirmed
                </span>
              </div>
            </div>

            {/* Notes callout */}
            {booking.notes && (
              <div className="mt-5 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                <p className="text-xs font-semibold text-muted-foreground mb-1">Your notes</p>
                <p className="text-sm text-foreground leading-relaxed">{booking.notes}</p>
              </div>
            )}
          </div>

          {/* Footer actions */}
          <div className="px-6 sm:px-8 pb-8">
            <p className="text-sm text-muted-foreground text-center mb-4">
              Need to cancel or reschedule? Contact {business?.name ?? "the business"} directly.
            </p>
            {slug && (
              <Link href={`/book/${slug}`}>
                <span className="flex items-center justify-center gap-2 w-full text-sm font-semibold text-primary border border-primary/30 rounded-xl py-3 hover:bg-primary/5 transition-colors cursor-pointer" data-testid="book-another-btn">
                  <ArrowRight className="h-4 w-4" />
                  Book another appointment
                </span>
              </Link>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Powered by{" "}
          <a href="/" className="text-primary hover:underline font-medium">
            BooklyAI
          </a>
        </p>
      </div>
    </div>
  );
}
