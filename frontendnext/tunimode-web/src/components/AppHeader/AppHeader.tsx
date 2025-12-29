"use client";

import { Suspense } from "react";

import AppHeaderContainer from "@/src/components/AppHeader/AppHeaderContainer";

export default function AppHeader() {
  return (
    <Suspense fallback={null}>
      <AppHeaderContainer />
    </Suspense>
  );
}
