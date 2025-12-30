"use client";

import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";

type FloatingPhoneInputProps = {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
};

const FloatingPhoneInput = ({
  label,
  required,
  value,
  onChange,
}: FloatingPhoneInputProps) => {
  const hasValue = Boolean(value);

  return (
    <div className="relative mt-6">
      <PhoneInput
        defaultCountry="TN"
        international
        flags={flags}
        value={value}
        onChange={(v) => onChange(v || "")}
        className={`
          peer w-full
          rounded-md
          border border-gray-300
          px-3 py-3
          bg-transparent
          focus:outline-none
          focus:border-[#8B1E3F]
        `}
        numberInputProps={{
          className:
            "bg-transparent focus:outline-none w-full text-black",
        }}
        countrySelectProps={{
          className: "bg-transparent focus:outline-none",
        }}
      />

      <label
        className={`
          pointer-events-none
          absolute left-3
          transition-all duration-200
          bg-white px-1
          text-[#6E5A54]

          ${hasValue ? "-top-2 text-xs" : "top-3 text-sm"}
          peer-focus:-top-2
          peer-focus:text-xs
        `}
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    </div>
  );
};

export default FloatingPhoneInput;
