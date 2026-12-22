import { availabilityQuerySchema } from "@suvd/shared";
import { Router } from "express";
import { validate } from "../lib/validate";
import { getAvailability } from "../services/availability";

export const availabilityRouter = Router();

availabilityRouter.get("/", async (req, res) => {
  const query = validate(availabilityQuerySchema, req.query);
  res.json(await getAvailability(query, new Date()));
});
