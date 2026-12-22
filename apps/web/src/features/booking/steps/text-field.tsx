import type { ComponentProps } from "react";

interface TextFieldProps extends Pick<
  ComponentProps<"input">,
  "type" | "inputMode" | "autoComplete" | "maxLength" | "placeholder"
> {
  id: string;
  label: string;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
}

export function TextField({ id, label, error, onChange, ...input }: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      <input
        {...input}
        id={id}
        required
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full rounded-[2px] border border-transparent bg-paper px-3.5 text-base text-ink tabular-nums placeholder:text-muted aria-invalid:border-2 aria-invalid:border-alert"
      />
      {error && (
        <p id={errorId} role="alert" className="text-[13px] leading-[1.5] text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
