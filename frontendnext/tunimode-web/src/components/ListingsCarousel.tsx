"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useRef, useCallback } from "react";
import clsx from "clsx";

import ListingCard from "./ListingCard";
import type { Listing } from "@/src/models/Listing";

type ListingsCarouselProps = {
  listings: Listing[];
  className?: string;
  onCardClick?: (listing: Listing) => void;
};

export default function ListingsCarousel({
  listings,
  className,
  onCardClick,
}: ListingsCarouselProps) {
  const autoplay = useRef(
    Autoplay({
      delay: 2800,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      containScroll: "trimSnaps",
    },
    [autoplay.current]
  );

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  return (
    <div className={clsx("flex items-center gap-4", className)}>
      {/* Bouton gauche */}
      <button
        onClick={scrollPrev}
        className="
		cursor-pointer
          shrink-0
          bg-white shadow-md rounded-full w-10 h-10
          flex items-center justify-center
          hover:bg-neutral-100 transition
        "
        aria-label="Précédent"
      >
        ‹
      </button>

      {/* Carousel */}
      <div className="overflow-hidden flex-1" ref={emblaRef}>
        <div className="flex py-2 gap-5">
          {listings.map((listing) => (
            <div
              key={listing.id}
  className="shrink-0 px-2"
            >
              <ListingCard listing={listing} compact  onClick={onCardClick} />
            </div>
          ))}
        </div>
      </div>

      {/* Bouton droit */}
      <button
        onClick={scrollNext}
        className="
		cursor-pointer
          shrink-0
          bg-white shadow-md rounded-full w-10 h-10
          flex items-center justify-center
          hover:bg-neutral-100 transition
        "
        aria-label="Suivant"
      >
        ›
      </button>
    </div>
  );
}
