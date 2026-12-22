import { formatMNT } from "@suvd/shared";
import type { CreateAppointmentResponse } from "@suvd/shared";
import type { BookingText } from "@/content/types";
import { QrCode } from "./qr-code";

interface QpayWaitingProps {
  appointment: CreateAppointmentResponse;
  text: BookingText["qpay"];
}

export function QpayWaiting({ appointment, text }: QpayWaitingProps) {
  return (
    <div className="flex flex-col">
      <p className="mt-1.5 text-[13px] text-muted">{text.subtitle}</p>
      <p className="mt-0.5 mb-[18px] font-display text-[34px] text-wine lining-nums tabular-nums">
        {formatMNT(appointment.deposit)}
      </p>
      <div className="self-center rounded-[2px] border border-blush bg-white p-3.5">
        <QrCode value={appointment.qrText} label={text.qrLabel} />
      </div>
      <p className="mt-4 text-center text-[13px] leading-[1.6] text-muted">{text.scan}</p>
      {appointment.mode === "MOCK" && (
        <p className="mt-4 rounded-[2px] bg-blush px-3.5 py-3 text-xs leading-[1.55] text-muted-strong">
          {text.demo}
        </p>
      )}
    </div>
  );
}
