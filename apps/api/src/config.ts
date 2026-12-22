import { env } from "cloudflare:workers";
import { z } from "zod";

const configSchema = z
  .object({
    WEB_ORIGIN: z.url(),
    API_ORIGIN: z.url(),
    PAYMENT_CALLBACK_SECRET: z.string().min(32).optional(),
    QPAY_BASE_URL: z.url().default("https://merchant.qpay.mn/v2"),
    QPAY_USERNAME: z.string().min(1).optional(),
    QPAY_PASSWORD: z.string().min(1).optional(),
    QPAY_INVOICE_CODE: z.string().min(1).optional(),
  })
  .transform((vars, ctx) => {
    const { QPAY_USERNAME, QPAY_PASSWORD, QPAY_INVOICE_CODE } = vars;
    const base = {
      webOrigin: new URL(vars.WEB_ORIGIN).origin,
      apiOrigin: new URL(vars.API_ORIGIN).origin,
      callbackSecret: vars.PAYMENT_CALLBACK_SECRET ?? null,
    };

    if (QPAY_USERNAME && QPAY_PASSWORD && QPAY_INVOICE_CODE) {
      if (!base.callbackSecret) {
        ctx.addIssue({ code: "custom", message: "Live QPay needs PAYMENT_CALLBACK_SECRET" });
        return z.NEVER;
      }
      return {
        ...base,
        qpay: {
          mode: "LIVE" as const,
          baseUrl: vars.QPAY_BASE_URL.replace(/\/$/, ""),
          username: QPAY_USERNAME,
          password: QPAY_PASSWORD,
          invoiceCode: QPAY_INVOICE_CODE,
        },
      };
    }
    // A half-configured deployment must not quietly accept mock payments.
    if (QPAY_USERNAME || QPAY_PASSWORD || QPAY_INVOICE_CODE) {
      ctx.addIssue({
        code: "custom",
        message: "Set all of QPAY_USERNAME, QPAY_PASSWORD and QPAY_INVOICE_CODE, or none",
      });
      return z.NEVER;
    }
    return { ...base, qpay: { mode: "MOCK" as const } };
  });

export type Config = z.infer<typeof configSchema>;
export type QPayConfig = Config["qpay"];

export const config: Config = configSchema.parse(env);
