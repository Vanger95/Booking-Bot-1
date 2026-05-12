import React from "react";
import { useGetDashboardStats, useGetRecentBookings, useGetUpcomingBookings } from "@workspace/api-client-react";
import { CalendarCheck, Clock, CheckCircle, XCircle, Scissors, TrendingUp, Calendar } from "lucide-react";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

const STATUS_CONFIG: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed: { label: "Confirmed", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600 border-red-200" },
  completed: { label: "Completed", className: "bg-green-50 text-green-700 border-green-200" },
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

export default function DashboardHome() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recent, isLoading: recentLoading } = useGetRecentBookings();
  const { data: upcoming, isLoading: upcomingLoading } = useGetUpcomingBookings();

  const statCards = [
    { label: "Total bookings", value: stats?.totalBookings ?? 0, icon: CalendarCheck, color: "text-primary bg-primary/10" },
    { label: "Pending", value: stats?.pendingBookings ?? 0, icon: Clock, color: "text-yellow-600 bg-yellow-50" },
    { label: "Confirmed", value: stats?.confirmedBookings ?? 0, icon: CheckCircle, color: "text-blue-600 bg-blue-50" },
    { label: "Today", value: stats?.todayBookings ?? 0, icon: Calendar, color: "text-green-600 bg-green-50" },
    { label: "Completed", value: stats?.completedBookings ?? 0, icon: TrendingUp, color: "text-teal-600 bg-teal-50" },
    { label: "Services", value: stats?.totalServices ?? 0, icon: Scissors, color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">An overview of your bookings and business activity.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-border p-4 shadow-sm">
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
              <card.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </div>
            {statsLoading ? (
              <div className="h-7 w-12 bg-muted rounded animate-pulse mb-1" />
            ) : (
              <p className="text-2xl font-bold text-foreground">{card.value}</p>
            )}
            <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming today */}
        <div className="bg-white rounded-xl border border-border shadow-sm">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Today's appointments</h2>
          </div>
          <div className="divide-y divide-border">
            {upcomingLoading ? (
              [1,2].map(i => <div key={i} className="px-5 py-4"><div className="h-4 bg-muted rounded animate-pulse w-3/4 mb-2" /><div className="h-3 bg-muted rounded animate-pulse w-1/2" /></div>)
            ) : (upcoming ?? []).length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Calendar className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No appointments today</p>
              </div>
            ) : (upcoming ?? []).map((b) => (
              <div key={b.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{b.customerName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{b.serviceName} · {b.startTime}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent bookings */}
        <div className="bg-white rounded-xl border border-border shadow-sm">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Recent bookings</h2>
          </div>
          <div className="divide-y divide-border">
            {recentLoading ? (
              [1,2,3].map(i => <div key={i} className="px-5 py-4"><div className="h-4 bg-muted rounded animate-pulse w-3/4 mb-2" /><div className="h-3 bg-muted rounded animate-pulse w-1/2" /></div>)
            ) : (recent ?? []).length === 0 ? (
              <div className="px-5 py-8 text-center">
                <CalendarCheck className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No bookings yet</p>
              </div>
            ) : (recent ?? []).slice(0, 8).map((b) => (
              <div key={b.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{b.customerName}</p>
                    <p className="text-xs text-muted-foreground">{b.serviceName} · {formatDate(b.bookingDate ?? "")} {b.startTime}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
