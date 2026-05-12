import { Router, type IRouter } from "express";
import { db, businessesTable, bookingsTable, servicesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "./businesses";

const router: IRouter = Router();

async function getBusinessId(userId: string): Promise<number | null> {
  const [b] = await db
    .select({ id: businessesTable.id })
    .from(businessesTable)
    .where(eq(businessesTable.clerkUserId, userId))
    .limit(1);
  return b?.id ?? null;
}

function serializeBooking(b: any) {
  return {
    ...b,
    createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
    updatedAt: b.updatedAt instanceof Date ? b.updatedAt.toISOString() : b.updatedAt,
  };
}

router.get("/dashboard/stats", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });

  const allBookings = await db
    .select({
      status: bookingsTable.status,
      bookingDate: bookingsTable.bookingDate,
      price: servicesTable.price,
    })
    .from(bookingsTable)
    .leftJoin(servicesTable, eq(bookingsTable.serviceId, servicesTable.id))
    .where(eq(bookingsTable.businessId, businessId));

  const [{ total: totalServices }] = await db
    .select({ total: count() })
    .from(servicesTable)
    .where(eq(servicesTable.businessId, businessId));

  const today = new Date().toISOString().split("T")[0];
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekStartStr = weekStart.toISOString().split("T")[0];
  const monthStart = new Date();
  monthStart.setDate(1);
  const monthStartStr = monthStart.toISOString().split("T")[0];

  const monthlyRevenue = allBookings
    .filter(
      (b) =>
        (b.status === "confirmed" || b.status === "completed") &&
        b.bookingDate >= monthStartStr &&
        b.bookingDate <= today,
    )
    .reduce((sum, b) => sum + parseFloat(b.price?.toString() ?? "0"), 0);

  const stats = {
    totalBookings: allBookings.length,
    pendingBookings: allBookings.filter((b) => b.status === "pending").length,
    confirmedBookings: allBookings.filter((b) => b.status === "confirmed").length,
    completedBookings: allBookings.filter((b) => b.status === "completed").length,
    cancelledBookings: allBookings.filter((b) => b.status === "cancelled").length,
    pendingPaymentBookings: allBookings.filter((b) => b.status === "pending_payment").length,
    totalServices: Number(totalServices),
    todayBookings: allBookings.filter((b) => b.bookingDate === today).length,
    thisWeekBookings: allBookings.filter(
      (b) => b.bookingDate >= weekStartStr && b.bookingDate <= today,
    ).length,
    monthlyRevenue: monthlyRevenue.toFixed(2),
  };

  return res.json(stats);
});

router.get("/dashboard/recent-bookings", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });

  const rows = await db
    .select({
      id: bookingsTable.id,
      businessId: bookingsTable.businessId,
      serviceId: bookingsTable.serviceId,
      serviceName: servicesTable.name,
      customerName: bookingsTable.customerName,
      customerEmail: bookingsTable.customerEmail,
      customerPhone: bookingsTable.customerPhone,
      notes: bookingsTable.notes,
      bookingDate: bookingsTable.bookingDate,
      startTime: bookingsTable.startTime,
      endTime: bookingsTable.endTime,
      status: bookingsTable.status,
      createdAt: bookingsTable.createdAt,
      updatedAt: bookingsTable.updatedAt,
    })
    .from(bookingsTable)
    .leftJoin(servicesTable, eq(bookingsTable.serviceId, servicesTable.id))
    .where(eq(bookingsTable.businessId, businessId))
    .limit(10);

  return res.json(rows.map(serializeBooking));
});

router.get("/dashboard/upcoming-bookings", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 2);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const rows = await db
    .select({
      id: bookingsTable.id,
      businessId: bookingsTable.businessId,
      serviceId: bookingsTable.serviceId,
      serviceName: servicesTable.name,
      customerName: bookingsTable.customerName,
      customerEmail: bookingsTable.customerEmail,
      customerPhone: bookingsTable.customerPhone,
      notes: bookingsTable.notes,
      bookingDate: bookingsTable.bookingDate,
      startTime: bookingsTable.startTime,
      endTime: bookingsTable.endTime,
      status: bookingsTable.status,
      createdAt: bookingsTable.createdAt,
      updatedAt: bookingsTable.updatedAt,
    })
    .from(bookingsTable)
    .leftJoin(servicesTable, eq(bookingsTable.serviceId, servicesTable.id))
    .where(eq(bookingsTable.businessId, businessId));

  const upcoming = rows.filter(
    (r) => r.bookingDate >= today && r.bookingDate < tomorrowStr,
  );

  return res.json(upcoming.map(serializeBooking));
});

export default router;
