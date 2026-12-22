import type { PaymentMode, PaymentStatus } from "@suvd/shared";
import type { QPayConfig } from "../config";
import { createLiveQPay } from "./qpay-live";

export interface InvoiceRequest {
  reference: string;
  amount: number;
  description: string;
}

export interface Invoice {
  invoiceId: string;
  qrText: string;
}

export interface QPay {
  mode: PaymentMode;
  createInvoice(request: InvoiceRequest): Promise<Invoice>;
  checkInvoice(invoiceId: string, amount: number): Promise<PaymentStatus>;
}

const MOCK_PAID_AFTER_MS = 6_000;

/** Stateless: the invoice id carries its creation time, and "pays" itself 6 s later. */
const mockQPay: QPay = {
  mode: "MOCK",
  createInvoice: ({ reference, amount }) =>
    Promise.resolve({
      invoiceId: `demo_${Date.now()}_${reference}`,
      qrText: `SUVD-STUDIO-DEMO|${reference}|${amount}|MNT`,
    }),
  checkInvoice: (invoiceId) => {
    const createdAt = Number(/^demo_(\d+)_/.exec(invoiceId)?.[1]);
    // NaN (not a mock invoice) compares false, so it stays PENDING.
    const paid = Date.now() - createdAt >= MOCK_PAID_AFTER_MS;
    return Promise.resolve(paid ? "PAID" : "PENDING");
  },
};

export function createQPay(config: QPayConfig): QPay {
  return config.mode === "LIVE" ? createLiveQPay(config) : mockQPay;
}
