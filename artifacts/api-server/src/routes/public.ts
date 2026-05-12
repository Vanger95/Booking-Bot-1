import { Router, type IRouter } from "express";
import { db, businessesTable, servicesTable, availabilityTable, bookingsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/public/businesses/:slug", async (req: any, res) => {
  const [business] = await db
    .select()
    .from(businessesTable)
    .where(eq(businessesTable.slug, req.params.slug))
    .limit(1);
  if (!business) return res.status(404).json({ error: "Business not found" });
  res.json({
    id: business.id,
    name: business.name,
    slug: business.slug,
    industry: business.industry,
    email: business.email,
    phone: business.phone,
    address: business.address,
    timezone: business.timezone,
    description: business.description,
  });
});

router.get("/public/businesses/:slug/services", async (req: any, res) => {
  const [business] = await db
    .select({ id: businessesTable.id })
    .from(businessesTable)
    .where(eq(businessesTable.slug, req.params.slug))
    .limit(1);
  if (!business) return res.status(404).json({ error: "Business not found" });

  const services = await db
    .select()
    .from(servicesTable)
    .where(and(eq(servicesTable.businessId, business.id), eq(servicesTable.isActive, true)));

  res.json(
    services.map((s) => ({
      ...s,
      price: s.price?.toString() ?? "0",
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    })),
  );
});

router.get("/public/businesses/:slug/slots", async (req: any, res) => {
  const { serviceId, date } = req.query as { serviceId: string; date: string };
  if (!serviceId || !date) {
    return res.status(400).json({ error: "serviceId and date are required" });
  }

  const [business] = await db
    .select({ id: businessesTable.id })
    .from(businessesTable)
    .where(eq(businessesTable.slug, req.params.slug))
    .limit(1);
  if (!business) return res.status(404).json({ error: "Business not found" });

  const [service] = await db
    .select()
    .from(servicesTable)
    .where(and(eq(servicesTable.id, parseInt(serviceId, 10)), eq(servicesTable.businessId, business.id)))
    .limit(1);
  if (!service) return res.status(404).json({ error: "Service not found" });

  const dateObj = new Date(date + "T00:00:00");
  const dayOfWeek = dateObj.getDay();

  const [availability] = await db
    .select()
    .from(availabilityTable)
    .where(
      and(
        eq(availabilityTable.businessId, business.id),
        eq(availabilityTable.dayOfWeek, dayOfWeek),
        eq(availabilityTable.isActive, true),
      ),
    )
    .limit(1);

  if (!availability) return res.json([]);

  const existingBookings = await db
    .select({ startTime: bookingsTable.startTime })
    .from(bookingsTable)
    .where(
      and(
        eq(bookingsTable.businessId, business.id),
        eq(bookingsTable.bookingDate, date),
      ),
    );

  const bookedTimes = new Set(existingBookings.map((b) => b.startTime));

  const slots: { startTime: string; endTime: string; available: boolean }[] = [];
  const [startH, startM] = availability.startTime.split(":").map(Number);
  const [endH, endM] = availability.endTime.split(":").map(Number);
  const duration = service.durationMinutes;

  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current + duration <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    const slotStart = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const endMin = current + duration;
    const eh = Math.floor(endMin / 60);
    const em = endMin % 60;
    const slotEnd = `${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`;

    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
      available: !bookedTimes.has(slotStart),
    });
    current += duration;
  }

  res.json(slots);
});

router.post("/public/bookings", async (req: any, res) => {
  const { businessId, serviceId, customerName, customerEmail, customerPhone, notes, bookingDate, startTime } =
    req.body;

  if (!businessId || !serviceId || !customerName || !customerEmail || !bookingDate || !startTime) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const [service] = await db
    .select()
    .from(servicesTable)
    .where(and(eq(servicesTable.id, serviceId), eq(servicesTable.businessId, businessId)))
    .limit(1);
  if (!service) return res.status(404).json({ error: "Service not found" });

  const startParts = startTime.split(":").map(Number);
  const endMin = startParts[0] * 60 + startParts[1] + service.durationMinutes;
  const endTime = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      businessId,
      serviceId,
      customerName,
      customerEmail,
      customerPhone: customerPhone || null,
      notes: notes || null,
      bookingDate,
      startTime,
      endTime,
      status: "pending",
    })
    .returning();

  res.status(201).json({
    ...booking,
    serviceName: service.name,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  });
});

export default router;
