import { Router, type IRouter } from "express";
import { db, businessesTable, bookingsTable, servicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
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

router.get("/bookings", requireAuth, async (req: any, res) => {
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
    .where(eq(bookingsTable.businessId, businessId));

  let filtered = rows;
  if (req.query.status) {
    filtered = filtered.filter((r) => r.status === req.query.status);
  }
  if (req.query.date) {
    filtered = filtered.filter((r) => r.bookingDate === req.query.date);
  }

  return res.json(filtered.map(serializeBooking));
});

router.get("/bookings/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  const [row] = await db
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
    .where(and(eq(bookingsTable.id, id), eq(bookingsTable.businessId, businessId)));
  if (!row) return res.status(404).json({ error: "Booking not found" });
  return res.json(serializeBooking(row));
});

router.patch("/bookings/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  const [row] = await db
    .update(bookingsTable)
    .set({ status: req.body.status, updatedAt: new Date() })
    .where(and(eq(bookingsTable.id, id), eq(bookingsTable.businessId, businessId)))
    .returning();
  if (!row) return res.status(404).json({ error: "Booking not found" });
  return res.json(serializeBooking(row));
});

export default router;
