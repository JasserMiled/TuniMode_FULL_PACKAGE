"use client";

type PhoneInputProps = {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

const DEFAULT_CODE = "+216";

const splitPhone = (phone: string) => {
  const match = phone.match(/^(\+\d{1,3})(.*)$/);
  if (match) return { code: match[1], number: match[2] };
  return { code: DEFAULT_CODE, number: phone };
};

const PhoneInput = ({ value, onChange, required }: PhoneInputProps) => {
  const { code, number } = splitPhone(value);

  const update = (newCode: string, newNumber: string) => {
    onChange(`${newCode}${newNumber}`.replace(/\s+/g, ""));
  };

  return (
    <div className="w-full">
      {/* Label */}
      <label className="block text-sm text-gray-700 mb-1">
        Téléphone {required && <span className="text-red-500">*</span>}
      </label>

      {/* Input container */}
      <div className="flex items-center gap-3 border-b border-gray-300 pb-2">
        {/* Country */}
        <select
          value={code}
          onChange={(e) => update(e.target.value, number)}
          className="bg-transparent text-sm text-gray-700 focus:outline-none"
        >
          <option value="+216">TN +216</option>
          <option value="+33">FR +33</option>
          <option value="+49">DE +49</option>
          <option value="+1">US +1</option>
        </select>

        {/* Phone number */}
        <input
          type="tel"
          placeholder="Numéro de téléphone"
          value={number}
          onChange={(e) =>
            update(code, e.target.value.replace(/\D/g, ""))
          }
          className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
        />
      </div>
    </div>
  );
};

export default PhoneInput;
