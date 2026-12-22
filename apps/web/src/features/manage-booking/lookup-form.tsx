import { lookupAppointmentSchema } from "@suvd/shared";
import type { LookupAppointment } from "@suvd/shared";
import { useState } from "react";
import type { SubmitEvent } from "react";
import { flushSync } from "react-dom";
import type { ManageText } from "@/content/types";
import { lightButton } from "@/features/booking/panel-styles";
import { TextField } from "@/features/booking/steps/text-field";

interface LookupFormProps {
  isBusy: boolean;
  onSubmit: (customer: LookupAppointment) => void;
  text: ManageText;
}

export function LookupForm({ isBusy, onSubmit, text }: LookupFormProps) {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const parsed = lookupAppointmentSchema.safeParse({ reference, phone });
  const isInvalid = (field: keyof LookupAppointment): boolean =>
    showErrors && !lookupAppointmentSchema.shape[field].safeParse({ reference, phone }[field]).success;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isBusy) return;
    if (parsed.success) {
      onSubmit(parsed.data);
      return;
    }
    const form = event.currentTarget;
    // Flushed first, so the invalid field is marked by the time it is focused.
    flushSync(() => setShowErrors(true));
    form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <TextField
        id="manage-reference"
        label={text.reference}
        value={reference}
        error={isInvalid("reference") ? text.errors.reference : undefined}
        onChange={setReference}
        autoComplete="off"
        maxLength={20}
        placeholder={text.referencePlaceholder}
      />
      <TextField
        id="manage-phone"
        label={text.phone}
        value={phone}
        error={isInvalid("phone") ? text.errors.phone : undefined}
        onChange={(value) => setPhone(value.replace(/[^\d\s+-]/g, ""))}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={16}
        placeholder={text.phonePlaceholder}
      />
      <button type="submit" aria-disabled={isBusy} className={`${lightButton} mt-1 w-full`}>
        {isBusy ? text.finding : text.find}
      </button>
    </form>
  );
}
