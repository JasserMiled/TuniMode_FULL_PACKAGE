"use client";


import { listingsClient, type ColorOption } from "@/src/services/listingsClient";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import SizeMultiSelect from "@/src/components/SizeMultiSelect";
import Button from "@/src/components/Button";
import { useEffect, useRef,useState } from "react";
export type QuickFiltersSelection = {
  city?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  categoryId?: number | null;
  sizes: string[];
  colors: string[];
  deliveryAvailable?: boolean | null;
};

type Category = {
  id: number;
  name: string;
  children?: Category[];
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
  const [city, setCity] = useState(initialSelection.city ?? "");
  const [minPrice, setMinPrice] = useState<string>(
    initialSelection.minPrice?.toString() ?? ""
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialSelection.maxPrice?.toString() ?? ""
  );
  const [categoryId, setCategoryId] = useState<number | null>(
    initialSelection.categoryId ?? null
  );
  const [sizes, setSizes] = useState<string[]>(initialSelection.sizes ?? []);
  const [colors, setColors] = useState<string[]>(initialSelection.colors ?? []);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [delivery, setDelivery] = useState<boolean | null>(
    initialSelection.deliveryAvailable ?? null
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);

  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [sizesLoading, setSizesLoading] = useState(false);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [colorsLoading, setColorsLoading] = useState(false);
  const [colorsError, setColorsError] = useState<string | null>(null);
const [categoryOpen, setCategoryOpen] = useState(false);
const [categoryPath, setCategoryPath] = useState<Category[]>([]);
const categoryRef = useRef<HTMLDivElement | null>(null);
  // Charger les catégories au premier open
  useEffect(() => {
    if (!open) return;
    if (categories.length > 0) return;

    setCatLoading(true);
    listingsClient.fetchCategoryTree()
      .then((data: Category[]) => {
        setCategories(data);
        setCatError(null);
      })
      .catch((e: any) => setCatError(e.message ?? "Erreur de chargement"))
      .finally(() => setCatLoading(false));
  }, [open, categories.length]);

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
      setCity(initialSelection.city ?? "");
      setMinPrice(initialSelection.minPrice?.toString() ?? "");
      setMaxPrice(initialSelection.maxPrice?.toString() ?? "");
      setCategoryId(initialSelection.categoryId ?? null);
      setSizes(initialSelection.sizes ?? []);
      setColors(initialSelection.colors ?? []);
      setDelivery(initialSelection.deliveryAvailable ?? null);
    }
  }, [open, initialSelection]);
  
  useEffect(() => {
  if (!categoryOpen) return;

  const handleClickOutside = (event: MouseEvent) => {
    if (
      categoryRef.current &&
      !categoryRef.current.contains(event.target as Node)
    ) {
      setCategoryOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [categoryOpen]);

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
      city: city.trim() || null,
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
    onClose();
  };

  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (colorName: string) => {
    setColors((prev) =>
      prev.includes(colorName)
        ? prev.filter((c) => c !== colorName)
        : [...prev, colorName]
    );
  };

  const findCategoryPath = (
    nodes: Category[],
    targetId: number,
    trail: Category[] = []
  ): Category[] | null => {
    for (const node of nodes) {
      if (node.id === targetId) return [...trail, node];
      if (node.children?.length) {
        const found = findCategoryPath(node.children, targetId, [...trail, node]);
        if (found) return found;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!open) return;
    if (!categoryId) {
      setCategoryPath([]);
      return;
    }
    const path = findCategoryPath(categories, categoryId);
    setCategoryPath(path ?? []);
  }, [open, categories, categoryId]);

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

{/* CATEGORIE */}
<section ref={categoryRef} className="relative">
  {/* Bouton fermer */}
<button
  onClick={onClose}
  aria-label="Fermer"
  className="
    absolute
    -top-1
    -right-1
    text-neutral-400
    hover:text-neutral-700
    text-xl
    leading-none
  "
>
  X
</button>

  <p className="text-sm font-semibold mb-1">Catégorie</p>

  {/* Champ fermé (look select) */}
  <button
    type="button"
    onClick={() => setCategoryOpen((v) => !v)}
    className="w-full border border-neutral-300 rounded-md px-3 py-2 text-sm bg-white flex justify-between items-center"
  >
    <span className="truncate">
      {categoryPath.length === 0
        ? "Toutes les catégories"
        : categoryPath.map((c) => c.name).join(" › ")}
    </span>
    <span className="text-neutral-400">▾</span>
  </button>

  {/* DROPDOWN */}
  {categoryOpen && (
    <div className="absolute z-50 mt-1 w-full bg-white border border-neutral-300 rounded-md shadow-lg max-h-64 overflow-y-auto">

      {/* HEADER DU DROPDOWN */}
      <div className="flex items-center gap-2 px-3 py-2 border-b text-sm font-medium">
        {categoryPath.length > 0 && (
          <button
            onClick={() => {
              const p = categoryPath.slice(0, -1);
              setCategoryPath(p);
              setCategoryId(p.at(-1)?.id ?? null);
            }}
            className="text-[#660033] text-xl font-bold"
          >
            ←
          </button>
        )}
        <span>
          {categoryPath.at(-1)?.name ?? "Catégories"}
        </span>
      </div>

      {/* OPTION TOUS */}
      <button
        className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
        onClick={() => {
          setCategoryId(categoryPath.at(-1)?.id ?? null);
          setCategoryOpen(false);
        }}
      >
        <span>Tous</span>
        <span className="w-4 h-4 rounded-full border border-neutral-400" />
      </button>

      {/* LISTE */}
      {(categoryPath.length === 0
        ? categories
        : categoryPath.at(-1)?.children ?? []
      ).map((cat) => (
        <button
          key={cat.id}
          className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-neutral-100"
          onClick={() => {
            setCategoryId(cat.id);
            if (cat.children && cat.children.length > 0) {
              setCategoryPath((p) => [...p, cat]);
            } else {
              setCategoryPath((p) => [...p, cat]);
              setCategoryOpen(false);
            }
          }}
        >
          <span>{cat.name}</span>
          {cat.children?.length ? (
            <span className="text-neutral-400">›</span>
          ) : (
            <span className="w-4 h-4 rounded-full border border-neutral-400" />
          )}
        </button>
      ))}
    </div>
  )}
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
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                📍
              </span>
              <input
                className="w-full pl-9 pr-3 py-2 rounded-md border border-neutral-300 bg-white text-sm"
                placeholder="Ex : Tunis, Sousse, Bizerte..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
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
