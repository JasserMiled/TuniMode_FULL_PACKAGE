"use client";

import { RegisterValues } from "../domain/register";

type FieldChangeHandler = (name: keyof RegisterValues, value: string) => void;

type ClientFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const ClientFields = ({ values, onChange }: ClientFieldsProps) => {
  return (
    <>
      <input
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Nom de profil"
        value={values.profileName}
        onChange={(event) => onChange("profileName", event.target.value)}
      />

      <input
        type="date"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        value={values.dateOfBirth}
        onChange={(event) => onChange("dateOfBirth", event.target.value)}
      />
    </>
  );
};

export default ClientFields;
