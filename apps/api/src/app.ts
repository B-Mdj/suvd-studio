import cors from "cors";
import express from "express";
import type { Express } from "express";
import { config } from "./config";
import { errorHandler, notFound } from "./middleware/error-handler";
import { appointmentsRouter } from "./routes/appointments";
import { availabilityRouter } from "./routes/availability";
import { paymentsRouter } from "./routes/payments";

export const app: Express = express();

app.disable("x-powered-by");
app.use(cors({ origin: config.webOrigin, methods: ["GET", "POST"] }));
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/availability", availabilityRouter);
app.use("/appointments", appointmentsRouter);
app.use("/payments", paymentsRouter);

app.use(notFound);
app.use(errorHandler);
