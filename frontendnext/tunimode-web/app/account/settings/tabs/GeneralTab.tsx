"use client";

import type { RefObject } from "react";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

interface GeneralTabProps {
  name: string;
  address: string;
  description: string;
  avatarFile: File | null;
  avatarUrl: string | null;
  avatarPreview: string | null;
  avatarError: boolean;
  isSaving: boolean;
  isSeller: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  hasGeneralChanges: boolean;
  onNameChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onAvatarSelect: (file: File | null) => void;
  onAvatarError: () => void;
  onSave: () => void;
}

export default function GeneralTab({
  name,
  address,
  description,
  avatarFile,
  avatarUrl,
  avatarPreview,
  avatarError,
  isSaving,
  isSeller,
  fileInputRef,
  hasGeneralChanges,
  onNameChange,
  onAddressChange,
  onDescriptionChange,
  onAvatarSelect,
  onAvatarError,
  onSave,
}: GeneralTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 p-1">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-neutral-200">
          {avatarPreview ? (
            <img
              src={avatarPreview}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : avatarUrl && !avatarError ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-full w-full object-cover"
              onError={onAvatarError}
            />
          ) : (
            <span className="text-4xl text-neutral-500">👤</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => onAvatarSelect(event.target.files?.[0] ?? null)}
          />

          <Button
            type="button"
            variant="secondary"
            className="px-3 py-1 text-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Modifier la photo
          </Button>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold">Nom complet</label>
        <Input value={name} onChange={(event) => onNameChange(event.target.value)} />
      </div>

      <div>
        <label className="text-sm font-semibold">Adresse</label>
        <Input
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
        />
      </div>

      {isSeller && (
        <div>
          <label className="text-sm font-semibold">Description</label>
          <Input
            as="textarea"
            rows={4}
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
          />
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="button"
          disabled={!hasGeneralChanges || isSaving}
          onClick={onSave}
        >
          {isSaving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}
