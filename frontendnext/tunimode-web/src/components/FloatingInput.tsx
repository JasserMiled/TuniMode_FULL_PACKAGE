"use client";

type FloatingInputProps = {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (value: string) => void;
};

const FloatingInput = ({
  label,
  required,
  type = "text",
  value,
  onChange,
}: FloatingInputProps) => {
  const hasValue = Boolean(value);

  return (
    <div className="relative mt-4">
      <input
        type={type}
        className={`
          peer w-full
          rounded-md
          border border-gray-300
          px-3 py-3
          bg-transparent
          focus:outline-none
          focus:border-[#8B1E3F]
          ${!hasValue ? "text-transparent" : "text-black"}
          focus:text-black
        `}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      <label
        className={`
          pointer-events-none
          absolute left-3
          transition-all duration-200
          bg-white px-1

          text-[#6E5A54]
          peer-focus:text-[#8B1E3F]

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

export default FloatingInput;
