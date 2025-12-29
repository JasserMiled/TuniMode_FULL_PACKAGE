"use client";

import { RegisterValues } from "../domain/register";

type FieldChangeHandler = (name: keyof RegisterValues, value: string) => void;

type CommonFieldsProps = {
  values: RegisterValues;
  onChange: FieldChangeHandler;
};

const CommonFields = ({ values, onChange }: CommonFieldsProps) => {
  return (
    <>
      <input
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Nom complet"
        value={values.fullName}
        onChange={(event) => onChange("fullName", event.target.value)}
      />

      <input
        type="email"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="E-mail"
        value={values.email}
        onChange={(event) => onChange("email", event.target.value)}
      />

      <input
        type="tel"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Téléphone"
        value={values.phone}
        onChange={(event) => onChange("phone", event.target.value)}
      />

      <input
        type="password"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Mot de passe"
        value={values.password}
        onChange={(event) => onChange("password", event.target.value)}
      />

      <input
        type="password"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Confirmer le mot de passe"
        value={values.confirmPassword}
        onChange={(event) => onChange("confirmPassword", event.target.value)}
      />
    </>
  );
};

export default CommonFields;
