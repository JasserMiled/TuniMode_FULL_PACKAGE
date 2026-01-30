"use client";

import { useEffect, useState } from "react";

import type { CityNode } from "@/src/services/listingsClient";
import { listingsClient } from "@/src/services/listingsClient";
import { flattenCityTree } from "@/src/utils/cityTree";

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

export type CityLabelState = {
  values: string[];
  loading: boolean;
  error: string | null;
};

export const useCityLabels = (cityIds: number[] = []): CityLabelState => {
  const [values, setValues] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    if (!cityIds.length) {
      setValues([]);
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
        const flattenedCities = flattenCityTree(cities);
        const cityById = new Map(flattenedCities.map((city) => [city.id, city.name]));
        const nextValues = cityIds.map((cityId) => cityById.get(cityId) ?? `Ville #${cityId}`);
        setValues(nextValues);
      } catch (e: any) {
        if (ignore) return;
        const message = e?.message ?? "Ville inconnue";
        setError(message);
        setValues(cityIds.map((cityId) => `Ville #${cityId}`));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadCity();

    return () => {
      ignore = true;
    };
  }, [cityIds]);

  return { values, loading, error };
};
