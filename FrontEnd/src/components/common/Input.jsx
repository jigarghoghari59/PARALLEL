// src/components/common/Input.jsx
import React, { useId } from "react";
import { cn } from "../../utils";

export const Input = React.forwardRef(
  (
    {
      id,
      label,
      error,
      helperText,
      reserveErrorSpace = false,
      endAdornment = null,
      className = "",
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const messageId = `${inputId}-message`;
    const hasMessage = Boolean(error || helperText);

    return (
      <div className="w-full flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-muted">
            {label}
          </label>
        )}
        <div className="relative w-full">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={hasMessage ? messageId : undefined}
            className={cn(
              "w-full bg-surface border border-rule focus:border-accent rounded-[12px] px-3.5 py-2.5 text-base md:text-sm text-ink placeholder-muted/50 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-1 transition-colors",
              endAdornment && "pr-10",
              error && "border-error/60 focus:border-error",
              className
            )}
            {...props}
          />
          {endAdornment && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
              {endAdornment}
            </div>
          )}
        </div>
        {(hasMessage || reserveErrorSpace) && (
          <span
            id={messageId}
            role={error ? "alert" : undefined}
            className={cn(
              "text-xs leading-tight",
              reserveErrorSpace && "min-h-[16px]",
              error ? "text-error font-medium" : "text-muted"
            )}
          >
            {error || helperText || "\u00A0"}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
