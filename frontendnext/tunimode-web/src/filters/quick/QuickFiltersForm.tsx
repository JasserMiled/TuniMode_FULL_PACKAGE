"use client";

import { useState } from "react";

import MobileFieldTrigger from "@/src/filters/quick/components/MobileFieldTrigger";
import MobilePopup from "@/src/filters/quick/components/MobilePopup";
import type { QuickFiltersFormValues } from "@/src/filters/quick/domain/quickFilters";
import { useIsMobile } from "@/src/filters/quick/hooks/useIsMobile";
import BudgetSection from "@/src/filters/quick/sections/BudgetSection";
import CategorySection from "@/src/filters/quick/sections/CategorySection";
import CitySection from "@/src/filters/quick/sections/CitySection";
import ColorsSection from "@/src/filters/quick/sections/ColorsSection";
import DeliverySection from "@/src/filters/quick/sections/DeliverySection";
import SizesSection from "@/src/filters/quick/sections/SizesSection";
import type { Color } from "@/src/models/Color";
import type { CityNode } from "@/src/services/listingsClient";

type QuickFiltersFormProps = {
  values: QuickFiltersFormValues;
  onChange: <K extends keyof QuickFiltersFormValues>(
    field: K,
    value: QuickFiltersFormValues[K]
  ) => void;
  cityOptions: CityNode[];
  colorOptions: Color[];
  sizeOptions: string[];
  citiesLoading: boolean;
  colorsLoading: boolean;
  sizesLoading: boolean;
  citiesError: string | null;
  colorsError: string | null;
  sizesError: string | null;
  validationError: string | null;
};

export default function QuickFiltersForm({
  values,
  onChange,
  cityOptions,
  colorOptions,
  sizeOptions,
  citiesLoading,
  colorsLoading,
  sizesLoading,
  citiesError,
  colorsError,
  sizesError,
  validationError,
}: QuickFiltersFormProps) {
  const isMobile = useIsMobile();
  const [activePopup, setActivePopup] = useState<
    "category" | "colors" | "delivery" | "city" | null
  >(null);

  const closePopup = () => setActivePopup(null);

  const formatSelectionCount = (count: number) =>
    `${count} sélectionnée${count > 1 ? "s" : ""}`;

  const categorySummary =
    values.categoryId === null
      ? "Toutes les catégories"
      : "1 sélectionnée";
  const colorsSummary =
    values.colors.length === 0
      ? "Toutes les couleurs"
      : formatSelectionCount(values.colors.length);
  const deliverySummary =
    values.deliveryAvailable === null
      ? "Tous"
      : values.deliveryAvailable
        ? "Livraison"
        : "Retrait";
  const citySummary =
    values.cityIds.length === 0
      ? "Toutes les villes"
      : formatSelectionCount(values.cityIds.length);

  return (
    <div className="px-5 py-4 space-y-5 relative">
      {validationError && (
        <p className="text-sm text-red-600">{validationError}</p>
      )}

      {isMobile ? (
        <>
          <MobileFieldTrigger
            label="Catégorie"
            value={categorySummary}
            onClick={() => setActivePopup("category")}
          />
          <MobilePopup
            title="Catégorie"
            open={activePopup === "category"}
            onClose={closePopup}
            onApply={closePopup}
          >
            <CategorySection
              value={values.categoryId}
              onChange={(value) => onChange("categoryId", value)}
            />
          </MobilePopup>
        </>
      ) : (
        <CategorySection
          value={values.categoryId}
          onChange={(value) => onChange("categoryId", value)}
        />
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SizesSection
          categoryId={values.categoryId}
          value={values.sizes}
          options={sizeOptions}
          loading={sizesLoading}
          error={sizesError}
          onChange={(value) => onChange("sizes", value)}
        />

        {isMobile ? (
          <>
            <MobileFieldTrigger
              label="Couleurs"
              value={colorsSummary}
              onClick={() => setActivePopup("colors")}
            />
            <MobilePopup
              title="Couleurs"
              open={activePopup === "colors"}
              onClose={closePopup}
              onApply={closePopup}
            >
              <ColorsSection
                value={values.colors}
                options={colorOptions}
                loading={colorsLoading}
                error={colorsError}
                onChange={(value) => onChange("colors", value)}
              />
            </MobilePopup>
            <MobileFieldTrigger
              label="Livraison"
              value={deliverySummary}
              onClick={() => setActivePopup("delivery")}
            />
            <MobilePopup
              title="Livraison"
              open={activePopup === "delivery"}
              onClose={closePopup}
              onApply={closePopup}
            >
              <DeliverySection
                value={values.deliveryAvailable}
                onChange={(value) => onChange("deliveryAvailable", value)}
              />
            </MobilePopup>
          </>
        ) : (
          <>
            <ColorsSection
              value={values.colors}
              options={colorOptions}
              loading={colorsLoading}
              error={colorsError}
              onChange={(value) => onChange("colors", value)}
            />

            <DeliverySection
              value={values.deliveryAvailable}
              onChange={(value) =>
                onChange("deliveryAvailable", value)
              }
            />
          </>
        )}
      </section>
	  
      <BudgetSection
        minPrice={values.minPrice}
        maxPrice={values.maxPrice}
        onMinPriceChange={(value) =>
          onChange("minPrice", value)
        }
        onMaxPriceChange={(value) =>
          onChange("maxPrice", value)
        }
      />
	  
      {/* IMPORTANT POUR LE DROPDOWN */}
      {isMobile ? (
        <>
          <MobileFieldTrigger
            label="Ville"
            value={citySummary}
            onClick={() => setActivePopup("city")}
          />
          <MobilePopup
            title="Ville"
            open={activePopup === "city"}
            onClose={closePopup}
            onApply={closePopup}
          >
            <CitySection
              value={values.cityIds}
              options={cityOptions}
              loading={citiesLoading}
              error={citiesError}
              onChange={(value) => onChange("cityIds", value)}
            />
          </MobilePopup>
        </>
      ) : (
        <div className="relative z-10">
          <CitySection
            value={values.cityIds}
            options={cityOptions}
            loading={citiesLoading}
            error={citiesError}
            onChange={(value) => onChange("cityIds", value)}
          />
        </div>
      )}


    </div>
  );
}
