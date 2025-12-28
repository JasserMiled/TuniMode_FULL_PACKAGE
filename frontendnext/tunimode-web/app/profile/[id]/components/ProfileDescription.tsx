"use client";

import { sanitizeText } from "@/src/utils/sanitize";

interface ProfileDescriptionProps {
  description: string | null | undefined;
}

export function ProfileDescription({ description }: ProfileDescriptionProps) {
  if (!description) return null;

  const safeDescription = sanitizeText(description);

  return (
    <div className="p-2 -mt-3 ml-4">
      <h2 className="text-lg font-semibold mb-2 text-neutral-800">
        À propos de la boutique
      </h2>
      <p className="text-neutral-700 whitespace-pre-line">
        {"«"}
        {safeDescription}
        {"»"}
      </p>
    </div>
  );
}
