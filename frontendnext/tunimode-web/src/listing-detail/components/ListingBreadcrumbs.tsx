import Link from "next/link";
import type { CategoryCrumb } from "@/src/listing-detail/domain/categoryTrail";

type ListingBreadcrumbsProps = {
  trail: CategoryCrumb[];
};

export default function ListingBreadcrumbs({ trail }: ListingBreadcrumbsProps) {
  if (trail.length === 0) return null;

  return (
    <nav
      aria-label="Fil d'Ariane"
      className="relative top-16 mb-4 text-sm text-neutral-500 flex flex-wrap gap-1"
    >
      {trail.map((segment, index) => (
        <span key={`${segment.name}-${index}`} className="flex items-center gap-1">
          {segment.id !== null ? (
            <Link
              href={`/search/results?category_id=${segment.id}`}
              className="hover:text-neutral-700 hover:underline"
            >
              {segment.name}
            </Link>
          ) : (
            <span>{segment.name}</span>
          )}
          {index < trail.length - 1 && (
            <span className="text-neutral-400">{"->"}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
