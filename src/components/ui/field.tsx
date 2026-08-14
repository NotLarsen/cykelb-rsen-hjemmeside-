"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, ChevronDownIcon } from "@/components/ui/icons";

const controlBase =
  "w-full rounded-md border border-line-strong bg-surface text-ink placeholder:text-ink-subtle " +
  "transition-colors duration-150 hover:border-ink-subtle focus:border-brand focus:outline-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

export function Label({
  children,
  htmlFor,
  className,
}: {
  children: ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-small font-medium text-ink", className)}
    >
      {children}
    </label>
  );
}

export interface InputProps extends Omit<ComponentProps<"input">, "prefix"> {
  label?: string;
  hint?: string;
  /** Rendered inside the field, before the text. */
  prefix?: ReactNode;
}

export function Input({ label, hint, prefix, className, id, ...props }: InputProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          aria-describedby={hintId}
          className={cn(controlBase, "h-11 px-3.5 text-body", prefix ? "pl-11" : "", className)}
          {...props}
        />
      </div>
      {hint && (
        <p id={hintId} className="text-small text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export interface SelectProps extends ComponentProps<"select"> {
  label?: string;
  /** Visually hide the label but keep it for screen readers. */
  hideLabel?: boolean;
}

export function Select({
  label,
  hideLabel,
  className,
  id,
  children,
  ...props
}: SelectProps) {
  const generated = useId();
  const selectId = id ?? generated;

  return (
    <div className="space-y-1.5">
      {label && (
        <Label htmlFor={selectId} className={hideLabel ? "sr-only" : undefined}>
          {label}
        </Label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            controlBase,
            "h-11 cursor-pointer appearance-none pl-3.5 pr-10 text-body",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDownIcon
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </div>
  );
}

/**
 * Checkbox row used throughout the filter sidebar. The whole row is the hit
 * target, and the count sits right-aligned so the eye can scan it as a column.
 */
export function CheckboxRow({
  checked,
  onChange,
  label,
  count,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  count?: number;
  disabled?: boolean;
}) {
  return (
    <label
      className={cn(
        "group flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 -mx-2",
        "transition-colors duration-100 hover:bg-surface-sunken/70",
        disabled && "cursor-not-allowed opacity-45 hover:bg-transparent",
      )}
    >
      <span className="relative flex size-5 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden
          className={cn(
            "flex size-5 items-center justify-center rounded-xs border transition-colors duration-100",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
            checked
              ? "border-brand bg-brand text-ink-inverse"
              : "border-line-strong bg-surface group-hover:border-ink-subtle",
          )}
        >
          {checked && <CheckIcon size={14} strokeWidth={2.4} />}
        </span>
      </span>
      <span className="flex-1 text-body text-ink">{label}</span>
      {count !== undefined && (
        <span data-numeric className="text-small text-ink-subtle">
          {count}
        </span>
      )}
    </label>
  );
}

/**
 * Large tappable choice used by the bike finder. Reads as a card, behaves as
 * a radio — including arrow-key navigation, which comes free from the native
 * input.
 */
export function ChoiceCard({
  name,
  value,
  checked,
  onSelect,
  title,
  description,
  icon,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <label
      className={cn(
        "group relative flex cursor-pointer items-start gap-3 rounded-lg border p-4 text-left",
        "transition-[border-color,background-color,box-shadow] duration-150",
        checked
          ? "border-brand bg-brand-tint/60 shadow-subtle"
          : "border-line bg-surface hover:border-line-strong hover:bg-surface-sunken/40",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:outline-2",
          "peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
        )}
      />
      {icon && (
        <span
          className={cn(
            "mt-0.5 shrink-0 transition-colors",
            checked ? "text-brand" : "text-ink-subtle group-hover:text-ink-muted",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-h4 text-ink">{title}</span>
        {description && (
          <span className="mt-0.5 block text-small text-ink-muted">{description}</span>
        )}
      </span>
    </label>
  );
}
