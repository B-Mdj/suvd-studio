import { env } from "cloudflare:workers";
import {
  cancelAppointmentParamsSchema,
  cancelAppointmentSchema,
  createAppointmentSchema,
  lookupAppointmentSchema,
} from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import { bookAppointment } from "../services/booking";
import { cancelAppointment, lookupAppointment } from "../services/manage-booking";

export const appointmentsRouter = Router();

appointmentsRouter.post("/", rateLimit(env.BOOKING_LIMITER), async (req, res) => {
  const input = validate(createAppointmentSchema, req.body);
  res.status(201).json(await bookAppointment(input, new Date()));
});

// POST, because a phone number in the URL would end up in the request logs.
appointmentsRouter.post("/lookup", rateLimit(env.MANAGE_LIMITER), async (req, res) => {
  const customer = validate(lookupAppointmentSchema, req.body);
  res.json(await lookupAppointment(customer, new Date()));
});

appointmentsRouter.post("/:reference/cancel", rateLimit(env.MANAGE_LIMITER), async (req, res) => {
  const { reference } = validate(cancelAppointmentParamsSchema, req.params);
  const { phone } = validate(cancelAppointmentSchema, req.body);
  res.json(await cancelAppointment({ reference, phone }, new Date()));
});
