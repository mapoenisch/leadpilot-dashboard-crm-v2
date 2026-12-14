import React from 'react';
import { NavLink } from 'react-router-dom';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export interface NavItemProps {
  icon?: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: React.ReactNode;
  onClick?: () => void;
  dataTestId?: string;
  to?: string;
}

const navItemVariants = cva(
  'flex items-center gap-3 p-[9px_12px] rounded-md cursor-pointer font-body text-[13.5px] transition-[background-color,color,box-shadow] duration-150 ease-out select-none no-underline outline-hidden focus-visible:ring-2 focus-visible:ring-primary w-full box-border',
  {
    variants: {
      active: {
        true: 'bg-primary-soft text-primary font-semibold shadow-[inset_3px_0_0_var(--color-primary)]',
        false:
          'bg-transparent text-[var(--color-text-muted)] font-medium hover:bg-[var(--color-surface-raised)]',
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export function NavItem({ icon, label, active, badge, onClick, dataTestId, to }: NavItemProps) {
  const content = (
    <>
      {icon}
      <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{label}</span>
      {badge}
    </>
  );

  if (to) {
    return (
      <NavLink
        to={to}
        data-testid={dataTestId}
        onClick={onClick}
        className={({ isActive }) => {
          const effectiveActive = active !== undefined ? active : isActive;
          return cn(navItemVariants({ active: effectiveActive }));
        }}
      >
        {content}
      </NavLink>
    );
  }

  const isCurrent = Boolean(active);
  return (
    <div
      role="button"
      tabIndex={0}
      data-testid={dataTestId}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={cn(navItemVariants({ active: isCurrent }))}
    >
      {content}
    </div>
  );
}
