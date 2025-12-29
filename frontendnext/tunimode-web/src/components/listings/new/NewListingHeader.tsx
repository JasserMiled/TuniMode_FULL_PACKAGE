"use client";

type NewListingHeaderProps = {
  isEditMode: boolean;
};

export default function NewListingHeader({ isEditMode }: NewListingHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {isEditMode ? "Mettre à jour l'annonce" : "Ajouter une annonce"}
        </h1>
      </div>
    </div>
  );
}
