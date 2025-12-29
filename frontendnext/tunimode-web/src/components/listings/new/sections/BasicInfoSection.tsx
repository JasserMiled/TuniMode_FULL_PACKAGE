"use client";

import type { CityOption } from "@/src/services/listingsClient";

type BasicInfoSectionProps = {
  title: string;
  price: string;
  condition: string;
  cityId: number | null;
  cityOptions: CityOption[];
  citiesLoading: boolean;
  citiesError: string | null;
  onTitleChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onConditionChange: (value: string) => void;
  onCityChange: (value: number | null) => void;
};

export default function BasicInfoSection({
  title,
  price,
  condition,
  cityId,
  cityOptions,
  citiesLoading,
  citiesError,
  onTitleChange,
  onPriceChange,
  onConditionChange,
  onCityChange,
}: BasicInfoSectionProps) {
  return (
    <>
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Titre</label>
        <input
          className="w-full border border-neutral-200 rounded-lg px-3 py-2"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Titre de votre annonce"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Prix (TND)</label>
        <input
          type="number"
          min={0}
          step="0.01"
          required
          value={price}
          onChange={(e) => onPriceChange(e.target.value)}
          inputMode="decimal"
          className="w-full border border-neutral-200 rounded-lg px-3 py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Condition</label>
        <select
          className="w-full border border-neutral-200 rounded-lg px-3 py-2 bg-white"
          value={condition}
          onChange={(e) => onConditionChange(e.target.value)}
        >
          <option value="neuf">Neuf</option>
          <option value="comme neuf">Comme neuf</option>
          <option value="bon etat">Bon état</option>
          <option value="usage">Usagé</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-700">Ville</label>
        <select
          className="w-full border border-neutral-200 rounded-lg px-3 py-2 bg-white"
          value={cityId ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            onCityChange(value ? Number(value) : null);
          }}
          disabled={citiesLoading}
        >
          <option value="">Sélectionner une ville</option>
          {cityOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        {citiesLoading && (
          <p className="text-xs text-neutral-500">Chargement des villes...</p>
        )}
        {citiesError && <p className="text-xs text-red-600">{citiesError}</p>}
      </div>
    </>
  );
}
