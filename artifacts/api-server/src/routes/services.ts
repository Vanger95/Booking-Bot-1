import { Router, type IRouter } from "express";
import { db, businessesTable, servicesTable } from "@workspace/db";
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

function serializeService(s: typeof servicesTable.$inferSelect) {
  return {
    ...s,
    price: s.price?.toString() ?? "0",
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

router.get("/services", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const services = await db
    .select()
    .from(servicesTable)
    .where(eq(servicesTable.businessId, businessId));
  return res.json(services.map(serializeService));
});

router.post("/services", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const [service] = await db
    .insert(servicesTable)
    .values({ ...req.body, businessId })
    .returning();
  return res.status(201).json(serializeService(service));
});

router.patch("/services/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  const [service] = await db
    .update(servicesTable)
    .set({ ...req.body, updatedAt: new Date() })
    .where(and(eq(servicesTable.id, id), eq(servicesTable.businessId, businessId)))
    .returning();
  if (!service) return res.status(404).json({ error: "Service not found" });
  return res.json(serializeService(service));
});

router.delete("/services/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  await db
    .delete(servicesTable)
    .where(and(eq(servicesTable.id, id), eq(servicesTable.businessId, businessId)));
  return res.status(204).send();
});

export default router;
