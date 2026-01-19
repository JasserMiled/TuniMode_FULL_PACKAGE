"use client";

import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import { Input, inputBaseClassName } from "../ui/Input";
import { Button } from "../ui/Button";

interface SecurityTabProps {
  email: string;
  phone: string;
  newPassword: string;
  confirmNewPassword: string;
  isSaving: boolean;
  hasSecurityChanges: boolean;
  hasValidPasswordChange: boolean;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmNewPasswordChange: (value: string) => void;
  onOpenPasswordPrompt: (action: "security" | "password" | "delete") => void;
}

export default function SecurityTab({
  email,
  phone,
  newPassword,
  confirmNewPassword,
  isSaving,
  hasSecurityChanges,
  hasValidPasswordChange,
  onEmailChange,
  onPhoneChange,
  onNewPasswordChange,
  onConfirmNewPasswordChange,
  onOpenPasswordPrompt,
}: SecurityTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-semibold">Email</label>
        <Input value={email} onChange={(event) => onEmailChange(event.target.value)} />
      </div>

      <div>
        <label className="text-sm font-semibold">Téléphone</label>
        <PhoneInput
          defaultCountry="TN"
          international
          flags={flags}
          placeholder="Numéro de téléphone"
          value={phone}
          onChange={(value) => onPhoneChange(value || "")}
          className={inputBaseClassName}
          numberInputProps={{
            className:
              "bg-transparent text-sm text-neutral-600 placeholder:text-neutral-400 focus:outline-none",
          }}
          countrySelectProps={{
            className: "bg-transparent text-sm text-neutral-600 focus:outline-none",
          }}
        />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            disabled={!hasSecurityChanges || isSaving}
            onClick={() => onOpenPasswordPrompt("security")}
          >
            {isSaving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold">Nouveau mot de passe</label>
        <Input
          type="password"
          name="new-password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => onNewPasswordChange(event.target.value)}
        />
      </div>

      <div>
        <label className="text-sm font-semibold">
          Confirmer le nouveau mot de passe
        </label>
        <Input
          type="password"
          name="confirm-new-password"
          autoComplete="new-password"
          value={confirmNewPassword}
          onChange={(event) => onConfirmNewPasswordChange(event.target.value)}
          disabled={isSaving}
        />
        {confirmNewPassword && newPassword !== confirmNewPassword && (
          <p className="mt-1 text-sm text-red-600">
            Les mots de passe ne correspondent pas
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          disabled={!hasValidPasswordChange || isSaving}
          onClick={() => onOpenPasswordPrompt("password")}
        >
          Changer le mot de passe
        </Button>
      </div>

      <div className="flex items-start justify-between rounded-xl bg-red-50 p-4">
        <Button
          type="button"
          variant="danger"
          onClick={() => onOpenPasswordPrompt("delete")}
        >
          Supprimer mon compte
        </Button>

        <div className="text-right">
          <h2 className="text-lg font-semibold text-red-700">
            Supprimer le compte
          </h2>
          <p className="text-sm text-red-700">Cette action est irréversible.</p>
        </div>
      </div>
    </div>
  );
}
