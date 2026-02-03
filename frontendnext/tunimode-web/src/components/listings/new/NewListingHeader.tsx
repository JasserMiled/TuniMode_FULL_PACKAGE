"use client";

type NewListingHeaderProps = {
  isEditMode: boolean;
  isRepublishMode: boolean;
};

export default function NewListingHeader({
  isEditMode,
  isRepublishMode,
}: NewListingHeaderProps) {
  const title = isEditMode
    ? isRepublishMode
      ? "Republier l'annonce"
      : "Mettre à jour l'annonce"
    : "Ajouter une annonce";

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
      </div>
    </div>
  );
}
