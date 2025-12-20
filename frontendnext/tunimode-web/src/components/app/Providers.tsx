"use client";

import { AuthProvider } from "@/src/context/AuthContext";
import { SearchProvider } from "@/src/context/SearchContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <SearchProvider>{children}</SearchProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}
