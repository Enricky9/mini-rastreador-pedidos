import CircularProgress from '@mui/material/CircularProgress';
import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';

interface ButtonProps extends Omit<MuiButtonProps, 'color' | 'variant'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  isLoading?: boolean;
}

const variantProps = {
  primary: { color: 'primary', variant: 'contained' },
  secondary: { color: 'inherit', variant: 'outlined' },
  danger: { color: 'error', variant: 'contained' },
  ghost: { color: 'inherit', variant: 'text' },
} as const;

export function Button({
  children,
  variant = 'primary',
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  const muiVariant = variantProps[variant];

  return (
    <MuiButton
      color={muiVariant.color}
      variant={muiVariant.variant}
      disabled={disabled || isLoading}
      startIcon={isLoading ? <CircularProgress color="inherit" size={16} /> : undefined}
      {...props}
    >
      {isLoading ? 'Processando...' : children}
    </MuiButton>
  );
}
