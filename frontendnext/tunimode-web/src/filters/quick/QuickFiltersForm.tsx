"use client";

import type { QuickFiltersFormValues } from "@/src/filters/quick/domain/quickFilters";
import CategorySection from "@/src/filters/quick/sections/CategorySection";
import SizesSection from "@/src/filters/quick/sections/SizesSection";
import ColorsSection from "@/src/filters/quick/sections/ColorsSection";
import DeliverySection from "@/src/filters/quick/sections/DeliverySection";
import BudgetSection from "@/src/filters/quick/sections/BudgetSection";
import CitySection from "@/src/filters/quick/sections/CitySection";
import type { CityNode } from "@/src/services/listingsClient";
import type { Color } from "@/src/models/Color";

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
  return (
    <div className="px-5 py-4 space-y-5 relative">
      {validationError && (
        <p className="text-sm text-red-600">{validationError}</p>
      )}

      <CategorySection
        value={values.categoryId}
        onChange={(value) => onChange("categoryId", value)}
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SizesSection
          categoryId={values.categoryId}
          value={values.sizes}
          options={sizeOptions}
          loading={sizesLoading}
          error={sizesError}
          onChange={(value) => onChange("sizes", value)}
        />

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
      <div className="relative z-10">
        <CitySection
          value={values.cityIds}
          options={cityOptions}
          loading={citiesLoading}
          error={citiesError}
          onChange={(value) => onChange("cityIds", value)}
        />
      </div>


    </div>
  );
}
