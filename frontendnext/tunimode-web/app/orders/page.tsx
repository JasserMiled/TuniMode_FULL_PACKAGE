"use client";

import { Suspense } from "react";
import OrdersPageContent from "./OrdersPageContent";

export default function OrdersPage() {
  return (
    <Suspense fallback={<div>Chargement…</div>}>
      <OrdersPageContent />
    </Suspense>
  );
}
