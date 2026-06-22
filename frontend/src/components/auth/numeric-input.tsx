"use client";

import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from "react";

import { Input } from "@/components/ui/input";

export interface NumericInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  maxLength: number;
  onValueChange: (value: string) => void;
}

/**
 * Input numérico sem máscara visual (CPF / data de nascimento).
 * Filtra qualquer caractere não-dígito no onChange.
 */
export const NumericInput = forwardRef<HTMLInputElement, NumericInputProps>(
  ({ maxLength, onValueChange, ...props }, ref) => {
    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const digitsOnly = event.target.value
        .replace(/\D/g, "")
        .slice(0, maxLength);
      onValueChange(digitsOnly);
    }

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={maxLength}
        onChange={handleChange}
        {...props}
      />
    );
  },
);

NumericInput.displayName = "NumericInput";
