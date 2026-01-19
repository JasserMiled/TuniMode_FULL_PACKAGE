"use client";

import Link from "next/link";
import { RegisterValues } from "./domain/register";
import ClientFields from "./fields/ClientFields";
import CommonFields from "./fields/CommonFields";
import SellerFields from "./fields/SellerFields";
import Button from "@/src/components/Button";
type FieldChangeHandler = <K extends keyof RegisterValues>(
  name: K,
  value: RegisterValues[K]
) => void;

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

      <div className="flex items-start gap-3 text-sm text-gray-700">
        <input
          id="acceptTerms"
          type="checkbox"
          checked={values.acceptTerms}
          onChange={(event) => updateField("acceptTerms", event.target.checked)}
          className="mt-1 h-4 w-4 rounded border-gray-300 text-[#660033] focus:ring-[#660033]"
          required
        />
        <label htmlFor="acceptTerms" className="leading-5">
          J&apos;ai lu et j&apos;accepte les{" "}
          <Link
            href="/terms"
            className="text-[#660033] font-semibold hover:underline"
          >
            conditions générales d&apos;utilisation
          </Link>
          .
        </label>
      </div>

      <Button
        size="md"
        variant="primary"
        disabled={loading || !values.acceptTerms}
        className="w-full bg-[#660033] text-white py-3 rounded-lg font-semibold"
      >
        {loading ? "Création..." : "Créer un compte"}
      </Button>
    </form>
  );
};

export default RegisterForm;
