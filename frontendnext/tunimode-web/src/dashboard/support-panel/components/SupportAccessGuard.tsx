import type { ReactNode } from "react";

type SupportAccessGuardProps = {
  canAccess: boolean;
  children: ReactNode;
};

export default function SupportAccessGuard({
  canAccess,
  children,
}: SupportAccessGuardProps) {
  if (!canAccess) {
    return (
      <section className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-2xl font-semibold text-neutral-900">Gestion</h1>
        <p className="mt-3 text-neutral-600">
          Vous n’avez pas accès à ce panneau.
        </p>
      </section>
    );
  }

  return <>{children}</>;
}
