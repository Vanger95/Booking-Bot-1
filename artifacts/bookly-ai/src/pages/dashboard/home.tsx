import React from "react";
import { Link } from "wouter";
import { useGetDashboardStats, useGetRecentBookings, useGetUpcomingBookings } from "@workspace/api-client-react";
import { CalendarCheck, Clock, CheckCircle, TrendingUp, Scissors, PoundSterling, ChevronRight, CreditCard } from "lucide-react";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "pending_payment";

const STATUS_CONFIG: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed: { label: "Confirmed", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600 border-red-200" },
  completed: { label: "Completed", className: "bg-green-50 text-green-700 border-green-200" },
  pending_payment: { label: "Awaiting payment", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status as BookingStatus] ?? { label: status, className: "bg-gray-50 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function formatRevenue(val: string | undefined) {
  if (!val) return "£0.00";
  const n = parseFloat(val);
  return `£${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Skeleton({ className }: { className: string }) {
  return <div className={`bg-muted rounded animate-pulse ${className}`} />;
}

export default function DashboardHome() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recent, isLoading: recentLoading } = useGetRecentBookings();
  const { data: upcoming, isLoading: upcomingLoading } = useGetUpcomingBookings();

  const now = new Date();
  const monthName = now.toLocaleString("en-GB", { month: "long" });

  const statCards = [
    {
      label: "Total bookings",
      value: statsLoading ? null : String(stats?.totalBookings ?? 0),
      icon: CalendarCheck,
      color: "text-primary bg-primary/10",
      sub: "All time",
    },
    {
      label: `${monthName} revenue`,
      value: statsLoading ? null : formatRevenue(stats?.monthlyRevenue),
      icon: PoundSterling,
      color: "text-emerald-600 bg-emerald-50",
      sub: "Confirmed & completed",
    },
    {
      label: "Today",
      value: statsLoading ? null : String(stats?.todayBookings ?? 0),
      icon: Clock,
      color: "text-blue-600 bg-blue-50",
      sub: "Appointments",
    },
    {
      label: "Confirmed",
      value: statsLoading ? null : String(stats?.confirmedBookings ?? 0),
      icon: CheckCircle,
      color: "text-teal-600 bg-teal-50",
      sub: "Active",
    },
    {
      label: "Completed",
      value: statsLoading ? null : String(stats?.completedBookings ?? 0),
      icon: TrendingUp,
      color: "text-purple-600 bg-purple-50",
      sub: "All time",
    },
    {
      label: "Active services",
      value: statsLoading ? null : String(stats?.totalServices ?? 0),
      icon: Scissors,
      color: "text-orange-600 bg-orange-50",
      sub: "Bookable",
    },
  ];

  const hasPendingPayment = (stats?.pendingPaymentBookings ?? 0) > 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Awaiting payment alert */}
      {hasPendingPayment && (
        <Link href="/dashboard/bookings">
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 cursor-pointer hover:bg-amber-100 transition-colors">
            <CreditCard className="h-4 w-4 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800 flex-1">
              <span className="font-semibold">{stats!.pendingPaymentBookings}</span>{" "}
              {stats!.pendingPaymentBookings === 1 ? "booking is" : "bookings are"} awaiting payment
            </p>
            <ChevronRight className="h-4 w-4 text-amber-500 shrink-0" />
          </div>
        </Link>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-border p-4 shadow-sm">
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
              <card.icon className="h-[18px] w-[18px]" />
            </div>
            {card.value === null ? (
              <Skeleton className="h-7 w-16 mb-1" />
            ) : (
              <p className="text-2xl font-bold text-foreground leading-tight">{card.value}</p>
            )}
            <p className="text-xs font-semibold text-foreground mt-0.5">{card.label}</p>
            <p className="text-[11px] text-muted-foreground">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Today's appointments */}
        <div className="bg-white rounded-xl border border-border shadow-sm flex flex-col">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Today's appointments</h2>
            <Link href="/dashboard/bookings">
              <span className="text-xs text-primary hover:underline cursor-pointer font-medium">View all</span>
            </Link>
          </div>
          <div className="divide-y divide-border flex-1">
            {upcomingLoading ? (
              [1, 2].map((i) => (
                <div key={i} className="px-5 py-4 space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            ) : (upcoming ?? []).length === 0 ? (
              <div className="px-5 py-10 text-center">
                <CalendarCheck className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">No appointments today</p>
                <p className="text-xs text-muted-foreground mt-0.5">Enjoy a quiet day</p>
              </div>
            ) : (
              (upcoming ?? []).map((b) => (
                <div key={b.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{b.customerName}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {b.serviceName} · {b.startTime}–{b.endTime}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent bookings */}
        <div className="bg-white rounded-xl border border-border shadow-sm flex flex-col">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Recent bookings</h2>
            <Link href="/dashboard/bookings">
              <span className="text-xs text-primary hover:underline cursor-pointer font-medium">View all</span>
            </Link>
          </div>
          <div className="divide-y divide-border flex-1">
            {recentLoading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="px-5 py-3.5 space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            ) : (recent ?? []).length === 0 ? (
              <div className="px-5 py-10 text-center">
                <CalendarCheck className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">No bookings yet</p>
                <p className="text-xs text-muted-foreground mt-0.5">Share your booking link to get started</p>
              </div>
            ) : (
              (recent ?? []).slice(0, 8).map((b) => (
                <div key={b.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{b.customerName}</p>
                        <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                          #{String(b.id).padStart(5, "0")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {b.serviceName} · {formatDate(b.bookingDate ?? "")} {b.startTime}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
