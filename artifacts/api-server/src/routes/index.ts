import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import plansRouter from "./plans.js";
import authRouter from "./auth.js";
import storesRouter from "./stores.js";
import productsRouter from "./products.js";
import ordersRouter from "./orders.js";
import notificationsRouter from "./notifications.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/plans", plansRouter);
router.use("/auth", authRouter);
router.use("/stores", storesRouter);
router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/notifications", notificationsRouter);

export default router;
