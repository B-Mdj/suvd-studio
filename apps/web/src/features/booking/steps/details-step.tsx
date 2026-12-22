import { isSlotHeld } from "../booking-state";
import type { DetailField } from "../booking-state";
import { getDetailErrors } from "../detail-errors";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";
import { TextField } from "./text-field";

export function DetailsStep({ state, dispatch, text }: StepProps) {
  const { details } = text;
  const { draft } = state;
  const held = isSlotHeld(state);
  const errors = state.showErrors ? getDetailErrors(draft) : {};
  const edit = (field: DetailField, value: string) =>
    dispatch({ type: "detailEdited", field, value });

  return (
    <>
      <StepHeading>{details.heading}</StepHeading>
      <p className="mt-1.5 mb-[22px] text-[13px] leading-[1.6] text-paper/78">
        {held ? details.held : details.body}
      </p>
      <fieldset disabled={held} className="flex flex-col gap-5 disabled:opacity-70">
        <TextField
          id="booking-name"
          label={details.name}
          value={draft.name}
          error={errors.name && details.errors[errors.name]}
          onChange={(value) => edit("name", value)}
          autoComplete="name"
          maxLength={80}
        />
        <TextField
          id="booking-phone"
          label={details.phone}
          value={draft.phone}
          error={errors.phone && details.errors[errors.phone]}
          onChange={(value) => edit("phone", value.replace(/[^\d\s+-]/g, ""))}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={16}
          placeholder={details.phonePlaceholder}
        />
        <div className="flex flex-col gap-2">
          <label htmlFor="booking-note" className="text-[13px] font-medium">
            {details.note} <span className="font-normal text-paper/75">{details.optional}</span>
          </label>
          <textarea
            id="booking-note"
            rows={3}
            maxLength={500}
            value={draft.note}
            onChange={(event) => edit("note", event.target.value)}
            placeholder={details.notePlaceholder}
            className="w-full resize-y rounded-[2px] bg-paper px-3.5 py-3 text-base leading-[1.5] text-ink placeholder:text-muted"
          />
        </div>
      </fieldset>
    </>
  );
}
