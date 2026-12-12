"use client";

import React from "react";

export type ButtonVariant = "green" | "blue" | "red" | "white" | "outline";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  green:
    "bg-[rgb(var(--color-owl))] text-white border-b-4 border-[rgb(var(--color-tree-frog))] hover:brightness-105 disabled:bg-[rgb(var(--color-swan))] disabled:text-[rgb(var(--color-hare))] disabled:border-[rgb(var(--color-swan))] disabled:cursor-not-allowed",
  blue: "bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-whale))] hover:brightness-105 disabled:bg-[rgb(var(--color-swan))] disabled:text-[rgb(var(--color-hare))] disabled:border-[rgb(var(--color-swan))]",
  red: "bg-[rgb(var(--color-cardinal))] text-white border-b-4 border-[rgb(var(--color-fire-ant))] hover:brightness-105",
  white:
    "bg-white text-[rgb(var(--color-owl))] border-2 border-[rgb(var(--color-swan))] border-b-4 hover:bg-[rgb(var(--color-polar))]",
  outline:
    "bg-[rgb(var(--color-snow))] text-[rgb(var(--color-wolf))] border-2 border-[rgb(var(--color-swan))] border-b-4 hover:bg-[rgb(var(--color-polar))]",
};

export function Button({
  variant = "green",
  fullWidth = false,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      className={`duo-btn-3d h-[50px] px-6 ${VARIANT_CLASSES[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
