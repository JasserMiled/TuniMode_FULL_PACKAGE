"use client";

import { RegisterValues } from "./domain/register";
import ClientFields from "./fields/ClientFields";
import CommonFields from "./fields/CommonFields";
import SellerFields from "./fields/SellerFields";
import Button from "@/src/components/Button";
type FieldChangeHandler = (name: keyof RegisterValues, value: string) => void;

type RegisterFormProps = {
  values: RegisterValues;
  updateField: FieldChangeHandler;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
};

const RegisterForm = ({ values, updateField, onSubmit, loading }: RegisterFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {values.role === "seller" ? (
        <SellerFields values={values} onChange={updateField} />
      ) : null}

      {values.role === "client" ? (
        <ClientFields values={values} onChange={updateField} />
      ) : null}

      <CommonFields values={values} onChange={updateField} />

      <Button
          size="md"
  variant="primary"
        disabled={loading}
        className="w-full bg-[#660033] text-white py-3 rounded-lg font-semibold"
      >
        {loading ? "Création..." : "Créer un compte"}
      </Button>
    </form>
  );
};

export default RegisterForm;
