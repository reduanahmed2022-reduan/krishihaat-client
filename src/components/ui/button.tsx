import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'border border-[#67E8F9] bg-[#E0F7FA] text-brand-deep hover:bg-[#BFF3FB]',
  secondary: 'border border-[#BFEAF0] bg-white text-brand-deep hover:bg-[#F2FCFD]',
  accent: 'border border-[#D9B96A] bg-[#FFF8E8] text-[#7A5A16] hover:bg-[#FBEFCD]',
  danger: 'border border-[#F2CACA] bg-[#FDECEC] text-[#A63A3A] hover:bg-[#FADDDD]',
  ghost: 'text-brand-deep hover:bg-[#EAF8FA]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/25 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:border-[#D8DEE0] disabled:bg-[#F1F4F5] disabled:text-[#7A868A] disabled:hover:bg-[#F1F4F5]',
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleOptions;

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}
