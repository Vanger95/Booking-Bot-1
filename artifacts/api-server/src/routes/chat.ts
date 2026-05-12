import { Router, type IRouter } from "express";
import { db, businessesTable, servicesTable, messageLogsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import * as z from "zod";
import { getOpenAI } from "../lib/openai-client";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const ChatSchema = z.object({
  businessId: z.number().int().positive(),
  sessionId: z.string().min(1).max(100),
  message: z.string().min(1).max(1000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .max(20)
    .optional()
    .default([]),
});

const FALLBACK =
  "I'm the booking assistant for this business. I'm currently unavailable, but you can use the booking form on this page to schedule your appointment. If you have any questions, please contact the business directly.";

router.post("/public/chat", async (req: any, res) => {
  const parsed = ChatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "VALIDATION_ERROR", issues: parsed.error.issues });
  }

  const { businessId, sessionId, message, history } = parsed.data;

  try {
    const [business] = await db
      .select()
      .from(businessesTable)
      .where(eq(businessesTable.id, businessId))
      .limit(1);

    if (!business) return res.status(404).json({ error: "Business not found" });

    const services = await db
      .select()
      .from(servicesTable)
      .where(and(eq(servicesTable.businessId, businessId), eq(servicesTable.isActive, true)));

    const openai = getOpenAI();

    let reply: string;

    if (!openai) {
      reply = FALLBACK;
    } else {
      const servicesText =
        services.length > 0
          ? services
              .map(
                (s) =>
                  `- ${s.name}: ${s.durationMinutes} min, £${parseFloat(s.price?.toString() ?? "0").toFixed(2)}${s.description ? ` — ${s.description}` : ""}`,
              )
              .join("\n")
          : "No services listed yet.";

      const systemPrompt = `You are a helpful booking assistant for ${business.name}.
${business.description ? `\nAbout the business: ${business.description}\n` : ""}
Services available:
${servicesText}
${business.address ? `\nAddress: ${business.address}` : ""}${business.phone ? `\nPhone: ${business.phone}` : ""}${business.email ? `\nEmail: ${business.email}` : ""}

Instructions:
- Help customers understand services and choose the right one
- Answer questions about the business, services, prices, and durations
- Keep responses short — 2 to 4 sentences maximum
- Be professional and friendly, using British English
- Never make bookings directly — always guide users to use the booking form on this page
- If asked to book, say something like: "To book, use the form on this page — pick your service, then choose a date and time"
- Do not invent information not provided above`;

      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            ...history
              .slice(-8)
              .map((h) => ({ role: h.role as "user" | "assistant", content: h.content })),
            { role: "user", content: message },
          ],
          max_tokens: 200,
          temperature: 0.7,
        });
        reply = completion.choices[0]?.message?.content ?? FALLBACK;
      } catch (err) {
        logger.error({ err }, "OpenAI API call failed");
        reply = FALLBACK;
      }
    }

    setImmediate(() => {
      void db
        .insert(messageLogsTable)
        .values([
          { businessId, sessionId, role: "user", content: message },
          { businessId, sessionId, role: "assistant", content: reply },
        ])
        .catch((err: unknown) => {
          logger.error({ err }, "Failed to log chat messages");
        });
    });

    return res.json({ message: reply });
  } catch (err) {
    req.log.error({ err }, "Error in chat endpoint");
    return res.json({ message: FALLBACK });
  }
});

export default router;
