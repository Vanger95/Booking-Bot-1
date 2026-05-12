import React from "react";
import { useParams, useLocation } from "wouter";
import { CheckCircle, Calendar, Clock, MapPin, Mail, Phone, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function BookingConfirmPage() {
  const { slug } = useParams<{ slug: string }>();
  const [location] = useLocation();
  const state = (location as any).state as any;

  // If no state, show generic confirmation
  const booking = state?.booking;
  const business = state?.business;
  const service = state?.service;

  return (
    <div className="min-h-[100dvh] bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-2xl mx-auto">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-primary px-8 py-10 text-center">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/20 mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Booking request received</h1>
            <p className="text-primary-foreground/80 mt-2 text-sm max-w-sm mx-auto">
              {business ? `${business.name} will confirm your appointment shortly.` : "Your booking has been submitted and is awaiting confirmation."}
            </p>
          </div>

          {booking && (
            <div className="p-8">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">Booking details</h2>
              <div className="space-y-4">
                {service && (
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{service.durationMinutes} min · £{parseFloat(service.price).toFixed(2)}</p>
                    </div>
                  </div>
                )}
                {booking.bookingDate && (
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{formatDate(booking.bookingDate)}</p>
                      <p className="text-xs text-muted-foreground">{booking.startTime} – {booking.endTime}</p>
                    </div>
                  </div>
                )}
                {business?.address && (
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{business.address}</p>
                    </div>
                  </div>
                )}
                {booking.customerEmail && (
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground">Confirmation sent to <span className="font-semibold">{booking.customerEmail}</span></p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Booking reference</span>
                  <span className="font-mono font-semibold text-foreground">#{String(booking.id).padStart(6, "0")}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Status</span>
                  <span className="inline-flex items-center gap-1 bg-yellow-50 text-yellow-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-yellow-200">
                    Pending confirmation
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="px-8 pb-8">
            <p className="text-sm text-muted-foreground text-center mb-4">
              Need to make a change? Contact the business directly.
            </p>
            {slug && (
              <Link href={`/book/${slug}`}>
                <span className="flex items-center justify-center gap-2 w-full text-sm font-medium text-primary border border-primary/30 rounded-xl py-3 hover:bg-primary/5 transition-colors cursor-pointer">
                  <ArrowRight className="h-4 w-4" />
                  Book another appointment
                </span>
              </Link>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Powered by <a href="/" className="text-primary hover:underline font-medium">BooklyAI</a>
        </p>
      </div>
    </div>
  );
}
