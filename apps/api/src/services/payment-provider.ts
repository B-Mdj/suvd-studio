import { config } from "../config";
import { createQPay } from "../lib/qpay";
import type { QPay } from "../lib/qpay";

export const qpay: QPay = createQPay(config.qpay);
