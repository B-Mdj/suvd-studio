import type { PaymentMode } from "@suvd/shared";
import type { QPayConfig } from "../config";
import { scheduleMockCallback } from "./mock-callback";
import { createLiveQPay } from "./qpay-live";

export interface InvoiceRequest {
  reference: string;
  amount: number;
  description: string;
  /** Null only in mock mode, when no callback secret is set. */
  callbackUrl: string | null;
}

export interface Invoice {
  invoiceId: string;
  qrText: string;
}

/** `paymentId` is null if QPay reports the payment without one, which rules out a refund. */
export type InvoicePayment = { paid: false } | { paid: true; paymentId: string | null };

export interface QPay {
  mode: PaymentMode;
  createInvoice(request: InvoiceRequest): Promise<Invoice>;
  checkInvoice(invoiceId: string, amount: number): Promise<InvoicePayment>;
  /** Throws if QPay refuses. */
  refund(paymentId: string): Promise<void>;
}

const MOCK_PAID_AFTER_MS = 6_000;
// Slightly later, so the invoice already counts as paid when the callback checks it.
const MOCK_CALLBACK_AFTER_MS = MOCK_PAID_AFTER_MS + 200;

/** Stateless: the invoice id carries its creation time, and "pays" itself 6 s later. */
const mockQPay: QPay = {
  mode: "MOCK",
  createInvoice: ({ reference, amount, callbackUrl }) => {
    if (callbackUrl) scheduleMockCallback(callbackUrl, MOCK_CALLBACK_AFTER_MS);
    return Promise.resolve({
      invoiceId: `demo_${Date.now()}_${reference}`,
      qrText: `SUVD-STUDIO-DEMO|${reference}|${amount}|MNT`,
    });
  },
  checkInvoice: (invoiceId) => {
    const createdAt = Number(/^demo_(\d+)_/.exec(invoiceId)?.[1]);
    // NaN (not a mock invoice) compares false, so it stays unpaid.
    const paid = Date.now() - createdAt >= MOCK_PAID_AFTER_MS;
    return Promise.resolve(paid ? { paid, paymentId: `demo_payment_${createdAt}` } : { paid });
  },
  refund: () => Promise.resolve(),
};

export function createQPay(config: QPayConfig): QPay {
  return config.mode === "LIVE" ? createLiveQPay(config) : mockQPay;
}
