import { z } from "zod";

const DEV_API_URL = "http://localhost:8787";

// Next only inlines NEXT_PUBLIC_* when it is read by its full literal name.
const configured =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? undefined : DEV_API_URL);

export const API_URL = z
  .url({ error: "NEXT_PUBLIC_API_URL must be set to the API's URL" })
  .parse(configured)
  .replace(/\/$/, "");
