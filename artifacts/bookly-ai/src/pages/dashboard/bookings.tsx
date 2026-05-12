import React, { useState } from "react";
import {
  useListBookings,
  useUpdateBookingStatus,
  getListBookingsQueryKey,
} from "@workspace/api-client-react";
import type { Booking, BookingStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, Search, ChevronDown } from "lucide-react";

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed: { label: "Confirmed", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600 border-red-200" },
  completed: { label: "Completed", className: "bg-green-50 text-green-700 border-green-200" },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, className: "bg-gray-100 text-gray-600 border-gray-200" };
  return <span className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.className}`}>{cfg.label}</span>;
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function ActionMenu({ booking, onUpdate }: { booking: Booking; onUpdate: (status: BookingStatus) => void }) {
  const [open, setOpen] = useState(false);
  const allActions: { label: string; value: BookingStatus; show: boolean }[] = [
    { label: "Confirm", value: "confirmed" as BookingStatus, show: booking.status === "pending" },
    { label: "Mark completed", value: "completed" as BookingStatus, show: booking.status === "confirmed" },
    { label: "Cancel", value: "cancelled" as BookingStatus, show: booking.status === "pending" || booking.status === "confirmed" },
  ];
  const actions = allActions.filter(a => a.show);

  if (actions.length === 0) return null;

  return (
    <div className="relative">
      <button onClick={() => setOpen(v => !v)} className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground border border-border rounded-lg px-2.5 py-1.5 hover:bg-muted transition-colors" data-testid={`booking-actions-${booking.id}`}>
        Actions <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg border border-border shadow-lg py-1 z-20">
            {actions.map(a => (
              <button
                key={a.value}
                onClick={() => { onUpdate(a.value); setOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                data-testid={`${a.value}-booking-${booking.id}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardBookings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const { data: bookings, isLoading } = useListBookings(
    statusFilter ? { status: statusFilter } : undefined,
    { query: { queryKey: getListBookingsQueryKey(statusFilter ? { status: statusFilter } : undefined) } }
  );
  const updateStatus = useUpdateBookingStatus();

  async function handleUpdateStatus(booking: Booking, status: BookingStatus) {
    await updateStatus.mutateAsync({ id: booking.id, data: { status } });
    qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
    toast({ title: `Booking ${status}` });
  }

  const filtered = (bookings ?? []).filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.customerName.toLowerCase().includes(q) ||
      b.customerEmail.toLowerCase().includes(q) ||
      (b.serviceName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage all customer appointments.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email..."
            className="w-full border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            data-testid="booking-search"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${statusFilter === f.value ? "bg-primary text-primary-foreground" : "bg-white border border-border text-muted-foreground hover:text-foreground"}`}
              data-testid={`filter-${f.value || "all"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1,2,3,4].map(i => <div key={i} className="h-20 bg-white border border-border rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-border rounded-xl py-16 text-center">
          <CalendarCheck className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-1">No bookings found</h3>
          <p className="text-sm text-muted-foreground">
            {search ? "Try a different search term." : statusFilter ? `No ${statusFilter} bookings.` : "Bookings will appear here once customers start booking."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden sm:grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-5 py-3 bg-muted/30 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <span>Customer</span>
            <span>Service & Time</span>
            <span>Date</span>
            <span>Status</span>
            <span></span>
          </div>
          <div className="divide-y divide-border">
            {filtered.map(booking => (
              <div key={booking.id} className="px-5 py-4">
                {/* Mobile layout */}
                <div className="sm:hidden">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-sm text-foreground">{booking.customerName}</p>
                      <p className="text-xs text-muted-foreground">{booking.customerEmail}</p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-sm text-foreground">{booking.serviceName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(booking.bookingDate ?? "")} · {booking.startTime} – {booking.endTime}</p>
                  <div className="mt-2">
                    <ActionMenu booking={booking} onUpdate={(s) => handleUpdateStatus(booking, s)} />
                  </div>
                </div>
                {/* Desktop layout */}
                <div className="hidden sm:grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 items-center">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{booking.customerName}</p>
                    <p className="text-xs text-muted-foreground truncate">{booking.customerEmail}</p>
                    {booking.customerPhone && <p className="text-xs text-muted-foreground">{booking.customerPhone}</p>}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{booking.serviceName}</p>
                    <p className="text-xs text-muted-foreground">{booking.startTime} – {booking.endTime}</p>
                    {booking.notes && <p className="text-xs text-muted-foreground italic truncate">{booking.notes}</p>}
                  </div>
                  <span className="text-sm text-foreground whitespace-nowrap">{formatDate(booking.bookingDate ?? "")}</span>
                  <StatusBadge status={booking.status} />
                  <ActionMenu booking={booking} onUpdate={(s) => handleUpdateStatus(booking, s)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
