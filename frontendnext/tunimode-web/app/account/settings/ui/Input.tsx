"use client";

import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export const inputBaseClassName =
  "font-sans w-full rounded-md bg-[#FBF5F7] px-3 py-2 mt-1 text-sm text-neutral-600 border border-[#E6D3D8] focus:outline-none focus:ring-0 focus:border-[#8B1E3F]";

type InputProps = InputHTMLAttributes<HTMLInputElement> & { as?: "input" };
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  as: "textarea";
};

type Props = InputProps | TextareaProps;

export function Input(props: Props) {
  if (props.as === "textarea") {
    const { className, as: _as, ...rest } = props;
    return (
      <textarea
        className={`${inputBaseClassName} ${className ?? ""}`}
        {...rest}
      />
    );
  }

  const { className, as: _as, ...rest } = props;
  return (
    <input className={`${inputBaseClassName} ${className ?? ""}`} {...rest} />
  );
}
