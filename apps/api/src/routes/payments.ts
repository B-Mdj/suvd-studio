import { checkPaymentSchema } from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { checkPayment } from "../services/booking";

export const paymentsRouter = Router();

paymentsRouter.post("/check", async (req, res) => {
  const { invoiceId } = validate(checkPaymentSchema, req.body);
  res.json(await checkPayment(invoiceId));
});
