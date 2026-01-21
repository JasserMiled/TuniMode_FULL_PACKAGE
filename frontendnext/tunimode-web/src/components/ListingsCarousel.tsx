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
    <div className={clsx("relative w-full flex items-center gap-4", className)}>
      {/* Bouton gauche */}
      <button
        onClick={scrollPrev}
        className="shrink-0 bg-white shadow-md rounded-full w-10 h-10 flex items-center justify-center hover:bg-neutral-100 transition"
        aria-label="Précédent"
      >
        ‹
      </button>

      {/* Viewport */}
      <div className="relative flex-1 overflow-hidden" ref={emblaRef}>
        {/* Track */}
        <div className="flex gap-6 py-4 overflow-visible">
          {listings.map((listing) => (
<div
              key={listing.id}
              className="
                embla__slide
                flex-shrink-0
                w-[200px]
                sm:w-[200px]
                md:w-[200px]
                lg:w-[220px]
				px-3
              "
            >
              <ListingCard listing={listing} compact />
            </div>
          ))}
        </div>
      </div>

      {/* Bouton droit */}
      <button
        onClick={scrollNext}
        className="shrink-0 bg-white shadow-md rounded-full w-10 h-10 flex items-center justify-center hover:bg-neutral-100 transition"
        aria-label="Suivant"
      >
        ›
      </button>
    </div>
  );
}
