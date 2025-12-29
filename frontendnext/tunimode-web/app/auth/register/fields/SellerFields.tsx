"use client";

import { RegisterValues } from "../domain/register";

type FieldChangeHandler = (name: keyof RegisterValues, value: string) => void;

type SellerFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const SellerFields = ({ values, onChange }: SellerFieldsProps) => {
  return (
    <input
      className="w-full border-b border-gray-300 focus:outline-none py-2"
      placeholder="Nom de la boutique"
      value={values.businessName}
      onChange={(event) => onChange("businessName", event.target.value)}
    />
  );
};

export default SellerFields;
