import Link from "next/link";

const OfferHeader = () => (
  <div className="flex items-center justify-between mb-6">
    <div>
      <Link href="/orders?tab=offers" className="text-sm text-blue-600 underline">
        Retour aux offres
      </Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-2">
        Détail de l’offre
      </h1>
    </div>
  </div>
);

export default OfferHeader;
