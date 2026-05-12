import { Router, type IRouter } from "express";
import { db, businessesTable, servicesTable, availabilityTable, bookingsTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import * as z from "zod";
import {
  sendBookingConfirmationToCustomer,
  sendNewBookingNotificationToBusiness,
} from "../lib/email";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// ─── Validation schemas ───────────────────────────────────────────────────────

const CreatePublicBookingSchema = z.object({
  businessId: z.number().int().positive(),
  serviceId: z.number().int().positive(),
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Must be a valid email address"),
  customerPhone: z.string().max(30).optional(),
  notes: z.string().max(500).optional(),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/public/businesses/:slug", async (req: any, res) => {
  try {
    const [business] = await db
      .select()
      .from(businessesTable)
      .where(eq(businessesTable.slug, req.params.slug))
      .limit(1);
    if (!business) return res.status(404).json({ error: "Business not found" });
    return res.json({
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
  } catch (err) {
    req.log.error({ err }, "Error fetching public business");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/public/businesses/:slug/services", async (req: any, res) => {
  try {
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

    return res.json(
      services.map((s) => ({
        ...s,
        price: s.price?.toString() ?? "0",
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Error fetching public services");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/public/businesses/:slug/slots", async (req: any, res) => {
  try {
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
      .where(
        and(
          eq(servicesTable.id, parseInt(serviceId, 10)),
          eq(servicesTable.businessId, business.id),
          eq(servicesTable.isActive, true),
        ),
      )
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

    // Return empty array when closed — client distinguishes "closed" (empty) vs "all booked" (all available:false)
    if (!availability) return res.json([] as { startTime: string; endTime: string; available: boolean }[]);

    // Fetch all non-cancelled bookings for this date
    const existingBookings = await db
      .select({ startTime: bookingsTable.startTime })
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.businessId, business.id),
          eq(bookingsTable.bookingDate, date),
          inArray(bookingsTable.status, ["pending", "confirmed"]),
        ),
      );

    const bookedTimes = new Set(existingBookings.map((b) => b.startTime));

    // Compute slots from availability window and service duration
    const [startH, startM] = availability.startTime.split(":").map(Number);
    const [endH, endM] = availability.endTime.split(":").map(Number);
    const duration = service.durationMinutes;

    const slots: { startTime: string; endTime: string; available: boolean }[] = [];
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

    return res.json(slots);
  } catch (err) {
    req.log.error({ err }, "Error fetching available slots");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/public/bookings", async (req: any, res) => {
  try {
    // Validate request body
    const parsed = CreatePublicBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Invalid booking data",
        fields: parsed.error.flatten().fieldErrors,
      });
    }

    const { businessId, serviceId, customerName, customerEmail, customerPhone, notes, bookingDate, startTime } =
      parsed.data;

    // Verify the service belongs to this business and is active
    const [service] = await db
      .select()
      .from(servicesTable)
      .where(
        and(
          eq(servicesTable.id, serviceId),
          eq(servicesTable.businessId, businessId),
          eq(servicesTable.isActive, true),
        ),
      )
      .limit(1);
    if (!service) return res.status(404).json({ error: "Service not found" });

    // Verify the date falls within available hours
    const dateObj = new Date(bookingDate + "T00:00:00");
    const dayOfWeek = dateObj.getDay();

    const [availability] = await db
      .select()
      .from(availabilityTable)
      .where(
        and(
          eq(availabilityTable.businessId, businessId),
          eq(availabilityTable.dayOfWeek, dayOfWeek),
          eq(availabilityTable.isActive, true),
        ),
      )
      .limit(1);

    if (!availability) {
      return res.status(409).json({
        error: "CLOSED",
        message: "The business is not available on this day.",
      });
    }

    // Verify the requested start time is within the availability window
    const [slotH, slotM] = startTime.split(":").map(Number);
    const [avStartH, avStartM] = availability.startTime.split(":").map(Number);
    const [avEndH, avEndM] = availability.endTime.split(":").map(Number);
    const slotMinutes = slotH * 60 + slotM;
    const avStart = avStartH * 60 + avStartM;
    const avEnd = avEndH * 60 + avEndM;

    if (slotMinutes < avStart || slotMinutes + service.durationMinutes > avEnd) {
      return res.status(409).json({
        error: "OUTSIDE_HOURS",
        message: "The requested time is outside business hours.",
      });
    }

    // Double-booking prevention: check if slot is already taken
    const [existing] = await db
      .select({ id: bookingsTable.id })
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.businessId, businessId),
          eq(bookingsTable.bookingDate, bookingDate),
          eq(bookingsTable.startTime, startTime),
          inArray(bookingsTable.status, ["pending", "confirmed"]),
        ),
      )
      .limit(1);

    if (existing) {
      return res.status(409).json({
        error: "SLOT_TAKEN",
        message: "This time slot has just been booked by someone else. Please choose another time.",
      });
    }

    // Compute end time from service duration
    const endMin = slotMinutes + service.durationMinutes;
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
        status: "confirmed",
      })
      .returning();

    // Respond immediately — emails are fire-and-forget and must not block the response
    const responsePayload = {
      ...booking,
      serviceName: service.name,
      createdAt: booking.createdAt.toISOString(),
      updatedAt: booking.updatedAt.toISOString(),
    };

    // Dispatch emails after the response is sent
    const bookingSnapshot = {
      id: booking.id,
      businessId,
      serviceName: service.name,
      customerName,
      customerEmail,
      bookingDate,
      startTime,
      endTime,
      notes: notes ?? null,
    };

    setImmediate(() => {
      db.select({ name: businessesTable.name, email: businessesTable.email, address: businessesTable.address })
        .from(businessesTable)
        .where(eq(businessesTable.id, businessId))
        .limit(1)
        .then(([biz]) => {
          const emailData = {
            customerName: bookingSnapshot.customerName,
            customerEmail: bookingSnapshot.customerEmail,
            serviceName: bookingSnapshot.serviceName,
            bookingDate: bookingSnapshot.bookingDate,
            startTime: bookingSnapshot.startTime,
            endTime: bookingSnapshot.endTime,
            businessName: biz?.name ?? "the business",
            businessEmail: biz?.email ?? null,
            businessAddress: biz?.address ?? null,
            notes: bookingSnapshot.notes,
            bookingId: bookingSnapshot.id,
          };
          void Promise.all([
            sendBookingConfirmationToCustomer(emailData),
            biz?.email
              ? sendNewBookingNotificationToBusiness(emailData, biz.email)
              : Promise.resolve(),
          ]);
        })
        .catch((err: unknown) => {
          logger.error({ err }, "Failed to fetch business for email dispatch");
        });
    });

    return res.status(201).json(responsePayload);
  } catch (err) {
    req.log.error({ err }, "Error creating public booking");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
