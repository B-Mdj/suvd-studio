import { z } from "zod";
import type { QPayConfig } from "../config";
import { ApiError } from "./api-error";
import type { QPay } from "./qpay";

// QPay Merchant API v2. Never exercised against a real account: verify endpoints,
// fields and token lifetime against https://developer.qpay.mn before going live.

type LiveConfig = Extract<QPayConfig, { mode: "LIVE" }>;

const TIMEOUT_MS = 10_000;
// Deliberately far shorter than QPay's own expiry, so we never parse `expires_in`.
const TOKEN_TTL_MS = 10 * 60 * 1000;

const tokenSchema = z.object({ access_token: z.string().min(1) });
const invoiceSchema = z.object({ invoice_id: z.string().min(1), qr_text: z.string().min(1) });
const checkSchema = z.object({
  paid_amount: z.coerce.number().default(0),
  rows: z
    .array(
      z.object({
        payment_id: z.union([z.string(), z.number()]).transform(String).optional(),
        payment_status: z.string().optional(),
      }),
    )
    .default([]),
});

export function createLiveQPay(config: LiveConfig): QPay {
  let token: { value: string; expiresAt: number } | null = null;

  async function send(
    method: "POST" | "DELETE",
    path: string,
    authorization: string,
    body?: unknown,
  ): Promise<Response> {
    const response = await fetch(`${config.baseUrl}${path}`, {
      method,
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`QPay ${path} responded ${response.status}`);
    return response;
  }

  async function post<T extends z.ZodType>(
    path: string,
    authorization: string,
    schema: T,
    body?: unknown,
  ): Promise<z.output<T>> {
    try {
      const response = await send("POST", path, authorization, body);
      return schema.parse(await response.json());
    } catch (cause) {
      throw new ApiError(502, "PAYMENT_PROVIDER", undefined, { cause });
    }
  }

  async function authorize(): Promise<string> {
    if (!token || token.expiresAt <= Date.now()) {
      const basic = Buffer.from(`${config.username}:${config.password}`).toString("base64");
      const { access_token } = await post("/auth/token", `Basic ${basic}`, tokenSchema);
      token = { value: access_token, expiresAt: Date.now() + TOKEN_TTL_MS };
    }
    return `Bearer ${token.value}`;
  }

  return {
    mode: "LIVE",
    async createInvoice({ reference, amount, description, callbackUrl }) {
      const invoice = await post("/invoice", await authorize(), invoiceSchema, {
        invoice_code: config.invoiceCode,
        sender_invoice_no: reference,
        invoice_receiver_code: "terminal",
        invoice_description: description,
        amount,
        callback_url: callbackUrl,
      });
      return { invoiceId: invoice.invoice_id, qrText: invoice.qr_text };
    },
    async checkInvoice(invoiceId, amount) {
      const { paid_amount, rows } = await post("/payment/check", await authorize(), checkSchema, {
        object_type: "INVOICE",
        object_id: invoiceId,
        offset: { page_number: 1, page_limit: 100 },
      });
      if (paid_amount < amount) return { paid: false };
      const payment = rows.find(({ payment_status }) => payment_status === "PAID");
      return { paid: true, paymentId: payment?.payment_id ?? null };
    },
    async refund(paymentId) {
      const path = `/payment/refund/${encodeURIComponent(paymentId)}`;
      try {
        await send("DELETE", path, await authorize(), { note: "Booking cancelled" });
      } catch (cause) {
        throw new ApiError(502, "PAYMENT_PROVIDER", undefined, { cause });
      }
    },
  };
}
