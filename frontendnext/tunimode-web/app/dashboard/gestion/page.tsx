"use client";

import AppHeader from "@/src/components/AppHeader";
import { Protected } from "@/src/components/app/Protected";
import SupportPanel from "@/src/dashboard/SupportPanel";

export default function GestionPage() {
  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <SupportPanel />
      </main>
    </Protected>
  );
}
