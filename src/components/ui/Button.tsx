import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// Kein style-Prop: Overrides laufen über className (tailwind-merge), siehe Issue #7.
export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'style'> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap shrink-0 font-body font-semibold rounded-full transition-[background-color,border-color,color,transform] duration-150 ease-out motion-reduce:transition-[background-color,border-color,color]',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-[var(--color-text-inverse)] border-[1.5px] border-solid border-transparent hover:bg-primary-hover',
        secondary:
          'bg-transparent text-primary border-[1.5px] border-solid border-primary hover:bg-primary-soft',
        accent:
          'bg-accent text-[var(--color-text-inverse)] border-[1.5px] border-solid border-transparent hover:bg-accent-hover',
        // Auftrag 088 / Codex PR #74: Fläche bleibt Korallenrot; das aufgehellte --color-error gilt nur für Text.
        danger:
          'bg-[var(--coral-red)] text-white border-[1.5px] border-solid border-transparent hover:bg-[var(--color-danger-hover)]',
      },
      size: {
        sm: 'px-[16px] py-[8px] text-body-sm gap-[6px]',
        md: 'px-[22px] py-[12px] text-sm gap-[8px]',
        lg: 'px-[28px] py-[16px] text-body gap-[8px]',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
      inactive: {
        true: 'cursor-not-allowed pointer-events-none opacity-50',
        false: 'cursor-pointer active:scale-[0.97] motion-reduce:active:scale-100',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
      inactive: false,
    },
  },
);

const buttonSpinnerVariants = cva('shrink-0 animate-[spin_1s_linear_infinite]', {
  variants: {
    size: {
      sm: 'w-[13px] h-[13px]',
      md: 'w-[15px] h-[15px]',
      lg: 'w-[15px] h-[15px]',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  iconLeft,
  iconRight,
  children,
  onClick,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const isInactive = disabled || loading;

  return (
    <button
      type={type}
      disabled={isInactive}
      aria-busy={loading ? 'true' : undefined}
      onClick={onClick}
      // G39 Welle 2 (Auftrag 055, Block A): className aus rest
      // destrukturiert und gemerged — Aufrufer ergänzt (tailwind-merge:
      // letzter gewinnt bei Konflikten), statt cva zu überschreiben.
      className={cn(buttonVariants({ variant, size, fullWidth, inactive: isInactive }), className)}
      {...rest}
    >
      {loading ? (
        <svg
          role="status"
          aria-label="Laden..."
          className={cn(buttonSpinnerVariants({ size }))}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
          <path d="M12 2a10 10 0 0 1 10 10" />
        </svg>
      ) : (
        iconLeft
      )}
      {children}
      {!loading && iconRight}
    </button>
  );
}
