import AppHeader from "@/src/components/AppHeader";

type ListingUnavailableStateProps = {
  onGoFavorites: () => void;
  onExplore: () => void;
};

export default function ListingUnavailableState({
  onGoFavorites,
  onExplore,
}: ListingUnavailableStateProps) {
  return (
    <main className="bg-gray-50 min-h-screen">
      <AppHeader />

      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-3xl font-semibold">Annonce supprimée</h1>
        <p className="text-neutral-700">
          Cette annonce a été supprimée et n&apos;est plus disponible.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onGoFavorites}
            className="px-6 py-3 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-800 transition"
          >
            Retour aux favoris
          </button>
          <button
            onClick={onExplore}
            className="px-6 py-3 rounded-lg border border-neutral-300 text-neutral-800 font-medium hover:bg-neutral-100 transition"
          >
            Explorer les annonces
          </button>
        </div>
      </div>
    </main>
  );
}
