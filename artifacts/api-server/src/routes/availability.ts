import { Router, type IRouter } from "express";
import { db, businessesTable, availabilityTable } from "@workspace/db";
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

router.get("/availability", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const rows = await db
    .select()
    .from(availabilityTable)
    .where(eq(availabilityTable.businessId, businessId));
  return res.json(rows);
});

router.post("/availability", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const [row] = await db
    .insert(availabilityTable)
    .values({ ...req.body, businessId })
    .returning();
  return res.status(201).json(row);
});

router.patch("/availability/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  const [row] = await db
    .update(availabilityTable)
    .set({ ...req.body, updatedAt: new Date() })
    .where(and(eq(availabilityTable.id, id), eq(availabilityTable.businessId, businessId)))
    .returning();
  if (!row) return res.status(404).json({ error: "Availability not found" });
  return res.json(row);
});

router.delete("/availability/:id", requireAuth, async (req: any, res) => {
  const businessId = await getBusinessId(req.userId);
  if (!businessId) return res.status(404).json({ error: "Business not found" });
  const id = parseInt(req.params.id, 10);
  await db
    .delete(availabilityTable)
    .where(and(eq(availabilityTable.id, id), eq(availabilityTable.businessId, businessId)));
  return res.status(204).send();
});

export default router;
