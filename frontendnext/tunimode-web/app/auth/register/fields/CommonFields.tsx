"use client";

import { RegisterValues } from "../domain/register";
import FloatingInput from "@/src/components/FloatingInput";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
type FieldChangeHandler = <K extends keyof RegisterValues>(
  name: K,
  value: RegisterValues[K]
) => void;

type CommonFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const CommonFields = ({ values, onChange }: CommonFieldsProps) => {
  return (
    <>
      <FloatingInput
        label="Nom complet"
        required
        value={values.fullName}
        onChange={(v) => onChange("fullName", v)}
      />

      <FloatingInput
        label="E-mail"
        required
        type="email"
        value={values.email}
        onChange={(v) => onChange("email", v)}
      />

      {/* ✅ TELEPHONE – CADRE COMME LES AUTRES */}
<div className="w-full mt-4">
  <label className="block text-sm text-[#6E5A54] mb-1">
    Téléphone <span className="text-red-500">*</span>
  </label>

  <div
    className="
      w-full
      rounded-md
      border border-gray-300
      px-3 py-3
      focus-within:border-[#8B1E3F]
      bg-transparent
    "
  >
    <PhoneInput
      defaultCountry="TN"
      international
      flags={flags}
      placeholder="Numéro de téléphone"
      value={values.phone}
      onChange={(value) => onChange('phone', value || '')}
      className="w-full"
      numberInputProps={{
        className:
          'bg-transparent focus:outline-none w-full text-black placeholder:text-[#9A8A84]',
      }}
      countrySelectProps={{
        className: 'bg-transparent focus:outline-none',
      }}
    />
  </div>
</div>


      <FloatingInput
        label="Mot de passe"
        required
        type="password"
        value={values.password}
        onChange={(v) => onChange("password", v)}
      />

      <FloatingInput
        label="Confirmer le mot de passe"
        required
        type="password"
        value={values.confirmPassword}
        onChange={(v) => onChange("confirmPassword", v)}
      />
    </>
  );
};

export default CommonFields;
