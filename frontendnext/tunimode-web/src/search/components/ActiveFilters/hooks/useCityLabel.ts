"use client";

import { useEffect, useState } from "react";

import type { CityOption } from "@/src/services/listingsClient";
import { listingsClient } from "@/src/services/listingsClient";

const cityCache: { data: CityOption[] | null; promise: Promise<CityOption[]> | null } = {
  data: null,
  promise: null,
};

const loadCities = async (): Promise<CityOption[]> => {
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

export type CityLabelState = {
  value: string | null;
  loading: boolean;
  error: string | null;
};

export const useCityLabel = (cityId?: number | null): CityLabelState => {
  const [value, setValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    if (cityId === undefined || cityId === null) {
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
        const found = cities.find((city) => city.id === cityId);
        setValue(found?.name ?? `Ville #${cityId}`);
      } catch (e: any) {
        if (ignore) return;
        const message = e?.message ?? "Ville inconnue";
        setError(message);
        setValue(`Ville #${cityId}`);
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
