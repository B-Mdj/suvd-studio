import { paymentCallbackQuerySchema } from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { handlePaymentCallback } from "../services/payments";

export const paymentCallbackRouter = Router();

/** Called by QPay once an invoice is paid. Its body is undocumented, so it is never read. */
paymentCallbackRouter.post("/payments/callback", async (req, res) => {
  const { reference, token } = validate(paymentCallbackQuerySchema, req.query);
  await handlePaymentCallback(reference, token);
  res.type("text/plain").send("SUCCESS");
});
