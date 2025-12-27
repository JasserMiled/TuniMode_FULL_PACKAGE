"use client";


import { listingsClient, type CityOption, type ColorOption } from "@/src/services/listingsClient";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import SizeMultiSelect from "@/src/components/SizeMultiSelect";
import Button from "@/src/components/Button";
import CategoryTreePicker from "@/src/components/CategoryTreePicker";

import { useEffect,useState } from "react";
export type QuickFiltersSelection = {
  cityId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  categoryId?: number | null;
  sizes: string[];
  colors: string[];
  deliveryAvailable?: boolean | null;
};

type QuickFiltersDialogProps = {
  open: boolean;
  onClose: () => void;

  initialSelection: QuickFiltersSelection;

  onApply: (selection: QuickFiltersSelection) => void;
  onReset: () => void;
};

export default function QuickFiltersDialog({
  open,
  onClose,
  initialSelection,
  onApply,
  onReset,
}: QuickFiltersDialogProps) {
  const [cityId, setCityId] = useState<number | null>(initialSelection.cityId ?? null);
  const [minPrice, setMinPrice] = useState<string>(
    initialSelection.minPrice?.toString() ?? ""
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialSelection.maxPrice?.toString() ?? ""
  );

  const [sizes, setSizes] = useState<string[]>(initialSelection.sizes ?? []);
  const [colors, setColors] = useState<string[]>(initialSelection.colors ?? []);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [delivery, setDelivery] = useState<boolean | null>(
    initialSelection.deliveryAvailable ?? null
  );

  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);


  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [sizesLoading, setSizesLoading] = useState(false);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [colorsLoading, setColorsLoading] = useState(false);
  const [colorsError, setColorsError] = useState<string | null>(null);

const [categoryId, setCategoryId] = useState<number | null>(
  initialSelection.categoryId ?? null
);


  // Charger les couleurs disponibles
  useEffect(() => {
    if (!open) return;
    if (colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient.fetchColors()
      .then((data: ColorOption[]) => {
        setColorOptions(data);
        setColors((prev) => prev.filter((c) => data.some((color) => color.name === c)));
      })
      .catch(() => setColorsError("Impossible de charger les couleurs disponibles."))
      .finally(() => setColorsLoading(false));
  }, [open, colorOptions.length]);

  useEffect(() => {
    if (!open) return;
    if (cityOptions.length > 0) return;

    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient.fetchCities()
      .then((data) => {
        setCityOptions(data);
      })
      .catch(() => setCitiesError("Impossible de charger les villes."))
      .finally(() => setCitiesLoading(false));
  }, [open, cityOptions.length]);

  // Charger les tailles quand la catégorie change
  useEffect(() => {
    if (!open) return;
    if (!categoryId) {
      setSizeOptions([]);
      setSizes([]);
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    listingsClient.fetchSizesForCategory(categoryId)
      .then((list: string[]) => {
        setSizeOptions(list);
        // garder uniquement les tailles encore valides
        setSizes((prev) => prev.filter((s) => list.includes(s)));
      })
      .catch(() =>
        setSizesError("Impossible de charger les tailles pour cette catégorie.")
      )
      .finally(() => setSizesLoading(false));
  }, [open, categoryId]);

  useEffect(() => {
    if (!open) return;
    if (colorOptions.length === 0) return;

    setColors((prev) => prev.filter((c) => colorOptions.some((color) => color.name === c)));
  }, [open, colorOptions]);
  
  useEffect(() => {
  if (!open) return;
  const prev = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = prev;
  };
}, [open]);

  useEffect(() => {
    if (open) {
      // reset à chaque ouverture selon initialSelection
      setCityId(initialSelection.cityId ?? null);
      setMinPrice(initialSelection.minPrice?.toString() ?? "");
      setMaxPrice(initialSelection.maxPrice?.toString() ?? "");
      setCategoryId(initialSelection.categoryId ?? null);
      setSizes(initialSelection.sizes ?? []);
      setColors(initialSelection.colors ?? []);
      setDelivery(initialSelection.deliveryAvailable ?? null);
    }
  }, [open, initialSelection]);
  

useEffect(() => {
  if (!open) return;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      onClose();
    }
  };

  document.addEventListener("keydown", handleKeyDown);

  return () => {
    document.removeEventListener("keydown", handleKeyDown);
  };
}, [open, onClose]);
  if (!open) return null;

  const handleApply = () => {
    onApply({
      cityId,
      minPrice: minPrice.trim() ? Number(minPrice) : null,
      maxPrice: maxPrice.trim() ? Number(maxPrice) : null,
      categoryId,
      sizes,
      colors,
      deliveryAvailable: delivery,
    });
    onClose();
  };

  const handleReset = () => {
    onReset();
    setCityId(null);
    setMinPrice("");
    setMaxPrice("");
    setCategoryId(null);
    setSizes([]);
    setColors([]);
    setDelivery(null);
  };

  return (
  <div
    className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/40 p-3 md:p-0"
    onClick={onClose}   // 👈 CLICK OUTSIDE = CLOSE
  >
<div
  className="
    w-[90vw] max-w-md md:max-w-lg
    bg-[#F7F7FB] rounded-xl shadow-lg flex flex-col
    max-h-[calc(100dvh-1.5rem)]
    mb-[env(safe-area-inset-bottom)]
  "
  onClick={(e) => e.stopPropagation()} // 👈 empêche la fermeture
>

        {/* Content */}
        <div className="px-5 py-4 overflow-y-auto space-y-5">




{/* CATEGORIE */}
<section className="relative">
  <p className="text-sm font-semibold mb-1">Catégorie</p>

  <CategoryTreePicker
    value={categoryId}
    onChange={setCategoryId}
    placeholder="Toutes les catégories"
  />
</section>




          {/* TAILLES / COULEURS / LIVRAISON */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tailles */}
            {/* Tailles */}
<div>
  <p className="text-sm font-semibold mb-1">Tailles</p>

  {!categoryId ? (
    <p className="text-xs text-neutral-500">
      Sélectionnez une catégorie pour afficher les tailles.
    </p>
  ) : sizesLoading ? (
    <p className="text-xs text-neutral-500">
      Chargement des tailles...
    </p>
  ) : sizesError ? (
    <p className="text-xs text-red-600">{sizesError}</p>
  ) : sizeOptions.length === 0 ? (
    <p className="text-xs text-neutral-500">
      Aucune taille pour cette catégorie.
    </p>
  ) : (
    <SizeMultiSelect
      options={sizeOptions}
      value={sizes}
      onChange={setSizes}
      placeholder="Toutes"
    />
  )}
</div>

          {/* Couleurs */}
<div>
  <p className="text-sm font-semibold mb-1">Couleurs</p>

  {colorsLoading ? (
    <p className="text-xs text-neutral-500">Chargement des couleurs...</p>
  ) : colorsError ? (
    <p className="text-xs text-red-600">{colorsError}</p>
  ) : colorOptions.length === 0 ? (
    <p className="text-xs text-neutral-500">Aucune couleur disponible.</p>
  ) : (
    <ColorMultiSelect
      options={colorOptions}
      value={colors}
      onChange={setColors}
      placeholder="Toutes"
    />
  )}
</div>



            {/* Livraison */}
            <div>
              <p className="text-sm font-semibold mb-1">Livraison</p>
              <select
                className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
                value={
                  delivery === null
                    ? ""
                    : delivery === true
                    ? "true"
                    : "false"
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (!v) setDelivery(null);
                  else setDelivery(v === "true");
                }}
              >
                <option value="">Tous</option>
                <option value="true">Livraison</option>
                <option value="false">Retrait</option>
              </select>
            </div>
          </section>

          {/* Budget */}
          <section>
  <p className="text-sm font-semibold mb-1">Budget</p>

  <div className="grid grid-cols-2 gap-3">
    <input
      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
      placeholder="Min"
      value={minPrice}
      onChange={(e) => setMinPrice(e.target.value)}
      inputMode="decimal"
    />

    <input
      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white"
      placeholder="Max"
      value={maxPrice}
      onChange={(e) => setMaxPrice(e.target.value)}
      inputMode="decimal"
    />
  </div>
</section>

		            {/* VILLE */}
          <section>
            <p className="text-sm font-semibold mb-1">Ville</p>
            <div className="relative">
              <select
                className="w-full pr-3 py-2 rounded-md border border-neutral-300 bg-white text-sm"
                value={cityId ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setCityId(value ? Number(value) : null);
                }}
                disabled={citiesLoading}
              >
                <option value="">Toutes les villes</option>
                {cityOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
            {citiesLoading && (
              <p className="text-xs text-neutral-500">Chargement des villes...</p>
            )}
            {citiesError && (
              <p className="text-xs text-red-600">{citiesError}</p>
            )}
          </section>
        </div>

        {/* Footer */}
     <div className="px-5 pb-4 pt-2 border-t border-neutral-200 flex gap-3">
  <button
    className="w-full bg-[#660033] text-white text-sm font-semibold py-2 rounded-sm hover:bg-[#520026] transition"
    onClick={handleApply}
  >
    Appliquer
  </button>

  <Button
    variant="secondary"
    onClick={handleReset}
    className="
      w-full
      py-2
      text-sm
      font-semibold
      rounded-sm
      border border-orange-400
      text-orange-600
      hover:bg-orange-50
      hover:text-orange-700
      transition
    "
  >
    Réinitialiser
  </Button>
</div>
      </div>
    </div>
  );
}
