import { forwardRef, type InputHTMLAttributes } from 'react';
import type { FieldError } from 'react-hook-form';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ id, label, error, ...props }, ref) {
  const inputId = id ?? props.name;

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <input id={inputId} aria-invalid={Boolean(error)} aria-describedby={`${inputId}-error`} ref={ref} {...props} />
      {error?.message ? (
        <span className="field-error" id={`${inputId}-error`} role="alert">
          {error.message}
        </span>
      ) : null}
    </div>
  );
});
