import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { businessesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId as string | undefined || auth?.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  req.userId = userId;
  next();
}

router.get("/businesses/me", requireAuth, async (req: any, res) => {
  try {
    const [business] = await db
      .select()
      .from(businessesTable)
      .where(eq(businessesTable.clerkUserId, req.userId))
      .limit(1);
    if (!business) return res.status(404).json({ error: "No business found" });
    return res.json({
      ...business,
      createdAt: business.createdAt.toISOString(),
      updatedAt: business.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error getting business");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/me", requireAuth, async (req: any, res) => {
  try {
    const existing = await db
      .select()
      .from(businessesTable)
      .where(eq(businessesTable.clerkUserId, req.userId))
      .limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Business already exists" });
    }
    const [business] = await db
      .insert(businessesTable)
      .values({ ...req.body, clerkUserId: req.userId })
      .returning();
    return res.status(201).json({
      ...business,
      createdAt: business.createdAt.toISOString(),
      updatedAt: business.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating business");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/me", requireAuth, async (req: any, res) => {
  try {
    const [business] = await db
      .update(businessesTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(businessesTable.clerkUserId, req.userId))
      .returning();
    if (!business) return res.status(404).json({ error: "Business not found" });
    return res.json({
      ...business,
      createdAt: business.createdAt.toISOString(),
      updatedAt: business.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error updating business");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
export { requireAuth };
