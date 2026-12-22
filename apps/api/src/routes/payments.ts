import { env } from "cloudflare:workers";
import { checkPaymentSchema } from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import { checkPayment } from "../services/payments";

export const paymentsRouter = Router();

paymentsRouter.post("/check", rateLimit(env.PAYMENT_CHECK_LIMITER), async (req, res) => {
  const { invoiceId } = validate(checkPaymentSchema, req.body);
  res.json(await checkPayment(invoiceId));
});
