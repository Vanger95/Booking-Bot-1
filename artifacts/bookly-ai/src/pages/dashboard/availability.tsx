import React, { useState, useEffect } from "react";
import {
  useListAvailability,
  useCreateAvailability,
  useUpdateAvailability,
  useDeleteAvailability,
  getListAvailabilityQueryKey,
} from "@workspace/api-client-react";
import type { Availability } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Clock } from "lucide-react";

const DAYS = [
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
  { label: "Sunday", value: 0 },
];

const TIMES: string[] = [];
for (let h = 6; h <= 22; h++) {
  for (const m of [0, 30]) {
    TIMES.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
}

type DayState = {
  isActive: boolean;
  startTime: string;
  endTime: string;
  existingId?: number;
  saving: boolean;
};

export default function DashboardAvailability() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: availability, isLoading } = useListAvailability();
  const createAvailability = useCreateAvailability();
  const updateAvailability = useUpdateAvailability();
  const deleteAvailability = useDeleteAvailability();

  const [days, setDays] = useState<Record<number, DayState>>({});

  useEffect(() => {
    if (!availability) return;
    const map: Record<number, DayState> = {};
    for (const day of DAYS) {
      const existing = availability.find((a) => a.dayOfWeek === day.value);
      map[day.value] = {
        isActive: existing?.isActive ?? false,
        startTime: existing?.startTime ?? "09:00",
        endTime: existing?.endTime ?? "17:00",
        existingId: existing?.id,
        saving: false,
      };
    }
    setDays(map);
  }, [availability]);

  function setDay(dayValue: number, patch: Partial<DayState>) {
    setDays((prev) => ({ ...prev, [dayValue]: { ...prev[dayValue], ...patch } }));
  }

  async function handleToggle(dayValue: number) {
    const day = days[dayValue];
    if (!day) return;
    const newActive = !day.isActive;
    setDay(dayValue, { saving: true });
    try {
      if (!newActive && day.existingId) {
        await deleteAvailability.mutateAsync({ id: day.existingId });
        setDay(dayValue, { isActive: false, existingId: undefined, saving: false });
      } else if (newActive && !day.existingId) {
        const row = await createAvailability.mutateAsync({
          data: { dayOfWeek: dayValue, startTime: day.startTime, endTime: day.endTime, isActive: true },
        });
        setDay(dayValue, { isActive: true, existingId: row.id, saving: false });
      } else if (day.existingId) {
        await updateAvailability.mutateAsync({ id: day.existingId, data: { isActive: newActive } });
        setDay(dayValue, { isActive: newActive, saving: false });
      }
      qc.invalidateQueries({ queryKey: getListAvailabilityQueryKey() });
    } catch {
      toast({ title: "Error", description: "Failed to update availability", variant: "destructive" });
      setDay(dayValue, { saving: false });
    }
  }

  async function handleTimeChange(dayValue: number, field: "startTime" | "endTime", value: string) {
    const day = days[dayValue];
    setDay(dayValue, { [field]: value });
    if (!day?.isActive || !day.existingId) return;
    try {
      await updateAvailability.mutateAsync({ id: day.existingId, data: { [field]: value } });
      qc.invalidateQueries({ queryKey: getListAvailabilityQueryKey() });
    } catch {
      toast({ title: "Error", description: "Failed to save time", variant: "destructive" });
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Availability</h1>
        <p className="text-muted-foreground text-sm mt-1">Set the days and times customers can book appointments.</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">{DAYS.map(d => <div key={d.value} className="h-16 bg-white border border-border rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm divide-y divide-border">
          {DAYS.map((day) => {
            const state = days[day.value];
            if (!state) return null;
            return (
              <div
                key={day.value}
                className={`flex items-center gap-4 px-5 py-4 transition-colors ${state.isActive ? "" : "opacity-60"}`}
              >
                {/* Toggle */}
                <button
                  onClick={() => handleToggle(day.value)}
                  disabled={state.saving}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none ${state.isActive ? "bg-primary" : "bg-gray-200"}`}
                  data-testid={`toggle-day-${day.value}`}
                >
                  <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${state.isActive ? "translate-x-5.5 translate-x-[22px]" : "translate-x-0.5"}`} />
                </button>

                {/* Day name */}
                <span className="w-28 text-sm font-semibold text-foreground shrink-0">{day.label}</span>

                {/* Time range */}
                {state.isActive ? (
                  <div className="flex items-center gap-2 flex-1">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <select
                      value={state.startTime}
                      onChange={(e) => handleTimeChange(day.value, "startTime", e.target.value)}
                      className="border border-border rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                      data-testid={`start-time-${day.value}`}
                    >
                      {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <span className="text-muted-foreground text-sm">to</span>
                    <select
                      value={state.endTime}
                      onChange={(e) => handleTimeChange(day.value, "endTime", e.target.value)}
                      className="border border-border rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                      data-testid={`end-time-${day.value}`}
                    >
                      {TIMES.filter((t) => t > state.startTime).map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-4">
        Changes are saved automatically. Slot availability is calculated based on your service durations.
      </p>
    </div>
  );
}
