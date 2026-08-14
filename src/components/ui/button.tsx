import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "quiet" | "inverse";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

/**
 * Every interactive surface in the app resolves through this function, so
 * focus treatment, minimum touch target and press feedback stay identical
 * whether the element ends up being a `<button>` or an `<a>`.
 */
export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-150",
    "active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45",
    "whitespace-nowrap select-none",
    {
      sm: "h-9 px-3.5 text-small",
      md: "h-11 px-5 text-body",
      lg: "h-13 px-7 text-body-lg",
      // No horizontal padding: the 44px square *is* the touch target.
      icon: "size-11 shrink-0 text-body",
    }[size],
    {
      primary:
        "bg-brand text-ink-inverse shadow-subtle hover:bg-brand-hover active:bg-brand-active",
      secondary:
        "bg-surface text-ink border border-line-strong hover:border-ink-subtle hover:bg-surface-sunken/60",
      ghost: "text-ink hover:bg-surface-sunken",
      quiet: "text-ink-muted hover:text-ink hover:bg-surface-sunken",
      inverse:
        "bg-surface text-ink hover:bg-canvas shadow-subtle",
    }[variant],
    fullWidth && "w-full",
    className,
  );
}

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    />
  );
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, fullWidth, className })} {...props} />;
}

/**
 * Icon-only control. Forces a 44px hit area even when the glyph is small,
 * and requires a label so it can never ship without an accessible name.
 */
export function IconButton({
  label,
  className,
  variant = "ghost",
  children,
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & {
  label: string;
  variant?: ButtonVariant;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(buttonClasses({ variant, size: "icon" }), className)}
      {...props}
    >
      {children}
    </button>
  );
}

/** Text link that reads as an action: "Se alle cykler →". */
export function ArrowLink({
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group/arrow inline-flex items-center gap-1.5 text-body font-medium text-brand",
        "hover:text-brand-hover rounded-xs",
        className,
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden
        className="transition-transform duration-200 group-hover/arrow:translate-x-0.5"
      >
        →
      </span>
    </Link>
  );
}
