"use client";

import { RegisterValues } from "../domain/register";
import FloatingInput from "@/src/components/FloatingInput";

type FieldChangeHandler = <K extends keyof RegisterValues>(
  name: K,
  value: RegisterValues[K]
) => void;

type ClientFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const ClientFields = ({ values, onChange }: ClientFieldsProps) => {
  return (
    <>
      {/* Nom de profil */}
      <FloatingInput
        label="Nom de profil"
		required   
        value={values.profileName}
        onChange={(v) => onChange("profileName", v)}
      />

      {/* Date de naissance */}
      <FloatingInput
        label="Date de naissance"
        required
        type="date"
        value={values.dateOfBirth}
        onChange={(v) => onChange("dateOfBirth", v)}
      />
    </>
  );
};

export default ClientFields;
