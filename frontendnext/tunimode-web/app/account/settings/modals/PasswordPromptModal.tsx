"use client";

import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

interface PasswordPromptModalProps {
  open: boolean;
  value: string;
  error: string | null;
  onChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export default function PasswordPromptModal({
  open,
  value,
  error,
  onChange,
  onClose,
  onConfirm,
}: PasswordPromptModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">
              Confirmer le mot de passe
            </h2>
            <p className="text-sm text-neutral-600">
              Saisissez votre mot de passe actuel pour continuer.
            </p>
          </div>
          <button
            type="button"
            className="text-neutral-500 hover:text-neutral-700"
            onClick={onClose}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <label className="text-sm font-semibold text-neutral-700">
            Mot de passe actuel
          </label>
          <Input
            type="password"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="button" onClick={onConfirm}>
            Confirmer
          </Button>
        </div>
      </div>
    </div>
  );
}
