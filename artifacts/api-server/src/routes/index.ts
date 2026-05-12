import { Router, type IRouter } from "express";
import healthRouter from "./health";
import businessesRouter from "./businesses";
import servicesRouter from "./services";
import availabilityRouter from "./availability";
import bookingsRouter from "./bookings";
import dashboardRouter from "./dashboard";
import publicRouter from "./public";
import stripeRouter from "./stripe";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(businessesRouter);
router.use(servicesRouter);
router.use(availabilityRouter);
router.use(bookingsRouter);
router.use(dashboardRouter);
router.use(publicRouter);
router.use(stripeRouter);
router.use(chatRouter);

export default router;
