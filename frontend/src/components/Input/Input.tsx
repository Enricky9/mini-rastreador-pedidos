import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';

interface InputProps extends Omit<TextFieldProps, 'error' | 'label'> {
  label: string;
  error?: FieldError;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ id, label, error, ...props }, ref) {
  const inputId = id ?? props.name?.toString();

  return (
    <TextField
      id={inputId}
      label={label}
      error={Boolean(error)}
      helperText={error?.message ?? ' '}
      fullWidth
      margin="normal"
      inputRef={ref}
      slotProps={error?.message ? { formHelperText: { role: 'alert' } } : undefined}
      {...props}
    />
  );
});
