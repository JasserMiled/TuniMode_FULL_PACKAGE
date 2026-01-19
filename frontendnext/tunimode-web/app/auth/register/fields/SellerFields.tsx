"use client";

import { RegisterValues } from "../domain/register";
import FloatingInput from "@/src/components/FloatingInput";

type FieldChangeHandler = <K extends keyof RegisterValues>(
  name: K,
  value: RegisterValues[K]
) => void;

type SellerFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const SellerFields = ({ values, onChange }: SellerFieldsProps) => {
  return (
    <FloatingInput
      label="Nom de la boutique"
	  required   
      value={values.businessName}
      onChange={(v) => onChange("businessName", v)}
    />
  );
};

export default SellerFields;
