import { Router, type IRouter } from "express";
import { db, bookingsTable, paymentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getStripe, getWebhookSecret } from "../lib/stripe";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/stripe/webhook", async (req: any, res) => {
  const sig = req.headers["stripe-signature"] as string | undefined;

  if (!sig) {
    return res.status(400).json({ error: "Missing stripe-signature header" });
  }

  let event;
  try {
    const stripe = getStripe();
    const secret = getWebhookSecret();
    event = stripe.webhooks.constructEvent(req.body as Buffer, sig, secret);
  } catch (err: any) {
    req.log.warn({ err }, "Stripe webhook signature verification failed");
    return res.status(400).json({ error: `Webhook error: ${err.message as string}` });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = parseInt((session.metadata as Record<string, string>)?.bookingId ?? "", 10);
    const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : null;

    if (!bookingId || isNaN(bookingId)) {
      logger.warn({ sessionId: session.id }, "Webhook: no bookingId in session metadata");
      return res.json({ received: true });
    }

    try {
      await db
        .update(bookingsTable)
        .set({ status: "confirmed", updatedAt: new Date() })
        .where(eq(bookingsTable.id, bookingId));

      await db
        .update(paymentsTable)
        .set({ status: "succeeded", stripePaymentIntentId: paymentIntentId, updatedAt: new Date() })
        .where(eq(paymentsTable.stripeSessionId, session.id));

      logger.info({ bookingId, sessionId: session.id }, "Booking confirmed via Stripe payment");
    } catch (err) {
      logger.error({ err, bookingId, sessionId: session.id }, "Failed to update booking after payment");
      return res.status(500).json({ error: "Failed to process payment event" });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const bookingId = parseInt((session.metadata as Record<string, string>)?.bookingId ?? "", 10);

    if (bookingId && !isNaN(bookingId)) {
      try {
        await db
          .update(bookingsTable)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(eq(bookingsTable.id, bookingId));

        await db
          .update(paymentsTable)
          .set({ status: "failed", updatedAt: new Date() })
          .where(eq(paymentsTable.stripeSessionId, session.id));

        logger.info({ bookingId, sessionId: session.id }, "Booking cancelled — Stripe session expired");
      } catch (err) {
        logger.error({ err, bookingId }, "Failed to cancel booking after session expiry");
      }
    }
  }

  return res.json({ received: true });
});

export default router;
