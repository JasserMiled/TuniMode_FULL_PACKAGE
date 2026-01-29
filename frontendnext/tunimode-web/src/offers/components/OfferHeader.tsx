import Link from "next/link";

type OfferHeaderProps = {
  title?: string;
  statusLabel?: string;
  statusColorClass?: string;
};

const OfferHeader = ({
  title,
  statusLabel,
  statusColorClass,
}: OfferHeaderProps) => {
  if (!title && !statusLabel) {
    return (
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link
            href="/orders?tab=offers"
            className="text-sm text-blue-600 underline"
          >
            Retour aux offres
          </Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-2">
            Détail de l’offre
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between">
      <h3 className="text-base font-semibold text-gray-900 truncate">
        {title}
      </h3>
      {statusLabel ? (
        <span
          className={`ml-3 text-xs font-medium rounded-full px-2 py-1 ${statusColorClass ?? ""}`}
        >
          {statusLabel}
        </span>
      ) : null}
    </div>
  );
};

export default OfferHeader;
