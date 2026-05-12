import React, { useState } from "react";
import {
  useListBookings,
  useUpdateBookingStatus,
  useListServices,
  getListBookingsQueryKey,
} from "@workspace/api-client-react";
import type { Booking } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, Search, ChevronDown, Filter, X } from "lucide-react";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "pending_payment";
type UpdateableStatus = "pending" | "confirmed" | "cancelled" | "completed";

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Awaiting payment", value: "pending_payment" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed: { label: "Confirmed", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600 border-red-200" },
  completed: { label: "Completed", className: "bg-green-50 text-green-700 border-green-200" },
  pending_payment: { label: "Awaiting payment", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, className: "bg-gray-100 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function ActionMenu({ booking, onUpdate }: { booking: Booking; onUpdate: (status: UpdateableStatus) => void }) {
  const [open, setOpen] = useState(false);
  const allActions: { label: string; value: UpdateableStatus; show: boolean }[] = [
    { label: "Confirm", value: "confirmed", show: booking.status === "pending" },
    { label: "Mark completed", value: "completed", show: booking.status === "confirmed" },
    { label: "Cancel", value: "cancelled", show: booking.status === "pending" || booking.status === "confirmed" || booking.status === "pending_payment" },
  ];
  const actions = allActions.filter((a) => a.show);
  if (actions.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground border border-border rounded-lg px-2.5 py-1.5 hover:bg-muted transition-colors"
        data-testid={`booking-actions-${booking.id}`}
      >
        Actions <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-lg border border-border shadow-lg py-1 z-20">
            {actions.map((a) => (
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
  const [serviceFilter, setServiceFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data: bookings, isLoading } = useListBookings(
    statusFilter ? { status: statusFilter } : undefined,
    { query: { queryKey: getListBookingsQueryKey(statusFilter ? { status: statusFilter } : undefined) } },
  );
  const { data: services } = useListServices();
  const updateStatus = useUpdateBookingStatus();

  async function handleUpdateStatus(booking: Booking, status: UpdateableStatus) {
    await updateStatus.mutateAsync({ id: booking.id, data: { status } });
    qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
    toast({ title: `Booking ${status.replace("_", " ")}` });
  }

  const filtered = (bookings ?? []).filter((b) => {
    if (search) {
      const q = search.toLowerCase();
      const matches =
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        (b.serviceName ?? "").toLowerCase().includes(q);
      if (!matches) return false;
    }
    if (serviceFilter && String(b.serviceId) !== serviceFilter) return false;
    if (dateFrom && b.bookingDate < dateFrom) return false;
    if (dateTo && b.bookingDate > dateTo) return false;
    return true;
  });

  const hasActiveFilters = search || serviceFilter || dateFrom || dateTo;

  function clearFilters() {
    setSearch("");
    setServiceFilter("");
    setDateFrom("");
    setDateTo("");
    setStatusFilter("");
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage all customer appointments.</p>
      </div>

      {/* Status filter pills */}
      <div className="flex items-center gap-1.5 flex-wrap mb-4">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
              statusFilter === f.value
                ? "bg-primary text-primary-foreground"
                : "bg-white border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
            data-testid={`filter-${f.value || "all"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Search + advanced filters */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, service..."
            className="w-full border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            data-testid="booking-search"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg border transition-colors ${
            showFilters || serviceFilter || dateFrom || dateTo
              ? "border-primary text-primary bg-primary/5"
              : "border-border text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Filters</span>
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Advanced filter row */}
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-3 mb-4 p-4 bg-white border border-border rounded-xl">
          <div className="flex-1">
            <label className="block text-xs font-medium text-muted-foreground mb-1">Service</label>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
            >
              <option value="">All services</option>
              {(services ?? []).map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full sm:w-auto border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full sm:w-auto border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>
      )}

      {/* Results count */}
      {!isLoading && (
        <p className="text-xs text-muted-foreground mb-3">
          {filtered.length === (bookings ?? []).length
            ? `${filtered.length} booking${filtered.length !== 1 ? "s" : ""}`
            : `${filtered.length} of ${(bookings ?? []).length} bookings`}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-white border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-border rounded-xl py-16 text-center">
          <CalendarCheck className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-1">No bookings found</h3>
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try adjusting your filters."
              : statusFilter
                ? `No ${STATUS_CONFIG[statusFilter]?.label.toLowerCase() ?? statusFilter} bookings.`
                : "Bookings will appear here once customers start booking."}
          </p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="mt-3 text-sm text-primary hover:underline font-medium">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          {/* Table header — desktop */}
          <div className="hidden sm:grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-5 py-3 bg-muted/40 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <span>Customer</span>
            <span>Service & Time</span>
            <span>Date</span>
            <span>Status</span>
            <span />
          </div>
          <div className="divide-y divide-border">
            {filtered.map((booking) => (
              <div key={booking.id} className="px-5 py-4 hover:bg-muted/20 transition-colors">
                {/* Mobile */}
                <div className="sm:hidden">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm text-foreground">{booking.customerName}</p>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          #{String(booking.id).padStart(5, "0")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{booking.customerEmail}</p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <p className="text-sm text-foreground">{booking.serviceName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(booking.bookingDate ?? "")} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="mt-2.5">
                    <ActionMenu booking={booking} onUpdate={(s) => handleUpdateStatus(booking, s)} />
                  </div>
                </div>
                {/* Desktop */}
                <div className="hidden sm:grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground truncate">{booking.customerName}</p>
                      <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                        #{String(booking.id).padStart(5, "0")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{booking.customerEmail}</p>
                    {booking.customerPhone && (
                      <p className="text-xs text-muted-foreground">{booking.customerPhone}</p>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{booking.serviceName}</p>
                    <p className="text-xs text-muted-foreground">
                      {booking.startTime}–{booking.endTime}
                    </p>
                    {booking.notes && (
                      <p className="text-xs text-muted-foreground italic truncate">{booking.notes}</p>
                    )}
                  </div>
                  <span className="text-sm text-foreground whitespace-nowrap">
                    {formatDate(booking.bookingDate ?? "")}
                  </span>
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
