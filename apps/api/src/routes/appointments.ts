import { createAppointmentSchema } from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { bookAppointment } from "../services/booking";

export const appointmentsRouter = Router();

appointmentsRouter.post("/", async (req, res) => {
  const input = validate(createAppointmentSchema, req.body);
  res.status(201).json(await bookAppointment(input, new Date()));
});
