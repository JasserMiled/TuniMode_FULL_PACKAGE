"use client";

import { useEffect, useState } from "react";

import type { CityNode } from "@/src/services/listingsClient";
import { listingsClient } from "@/src/services/listingsClient";
import { findCityPath } from "@/src/utils/cityTree";

const cityCache: { data: CityNode[] | null; promise: Promise<CityNode[]> | null } = {
  data: null,
  promise: null,
};

const loadCities = async (): Promise<CityNode[]> => {
  if (cityCache.data) return cityCache.data;
  if (cityCache.promise) return cityCache.promise;

  cityCache.promise = listingsClient
    .fetchCities()
    .then((cities) => {
      cityCache.data = cities;
      return cities;
    })
    .catch((error) => {
      cityCache.promise = null;
      throw error;
    });

  return cityCache.promise;
};

export type CityPathLabelState = {
  value: string | null;
  loading: boolean;
  error: string | null;
};

export const useCityPathLabel = (
  cityId?: number | string | null
): CityPathLabelState => {
  const [value, setValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    const normalizedId = Number(cityId);

    if (!Number.isFinite(normalizedId)) {
      setValue(null);
      setError(null);
      setLoading(false);
      return () => {};
    }

    const loadCity = async () => {
      setLoading(true);
      setError(null);

      try {
        const cities = await loadCities();
        if (ignore) return;
        const path = findCityPath(cities, normalizedId);
        if (path?.length) {
          setValue(
            path
              .slice()
              .reverse()
              .map((city) => city.name)
              .join(", ")
          );
        } else {
          setValue(`Ville #${normalizedId}`);
        }
      } catch (e: any) {
        if (ignore) return;
        const message = e?.message ?? "Ville inconnue";
        setError(message);
        setValue(`Ville #${normalizedId}`);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadCity();

    return () => {
      ignore = true;
    };
  }, [cityId]);

  return { value, loading, error };
};
